// End-to-end test of Editing OS against a running PRODUCTION build (`npm run build && npm start`).
// Uses a throwaway MySQL database, fake Razorpay keys and a fake Razorpay API that this script
// runs on RAZORPAY_API_BASE: orders are seeded into the database, the fake API reports each payment's
// status, and checkout / webhook payloads are correctly signed, so no real payment is made.
//
//   DATABASE_URL=mysql://user:pass@127.0.0.1:3306/eos_test \
//   RAZORPAY_KEY_ID=rzp_test_fake RAZORPAY_KEY_SECRET=test_secret RAZORPAY_WEBHOOK_SECRET=test_hook \
//   ADMIN_PHONES=9000000001 RAZORPAY_API_BASE=http://127.0.0.1:3897 npm run test:e2e -- http://127.0.0.1:3896
//
// The server must run with the same env values. NEVER point DATABASE_URL at the live database:
// the test creates and deletes members.
import { createHmac } from "node:crypto";
import http from "node:http";
import mysql from "mysql2/promise";

const BASE = process.argv[2] || "http://127.0.0.1:3896";
const { DATABASE_URL, RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK_SECRET } = process.env;
const ADMIN = (process.env.ADMIN_PHONES || "").split(",")[0].replace(/\D/g, "").slice(-10);
const FAKE = /^http:\/\/127\.0\.0\.1:(\d+)$/.exec(process.env.RAZORPAY_API_BASE || "");
if (!DATABASE_URL || !KEY_SECRET || !HOOK_SECRET || !ADMIN || !FAKE) {
  console.error("Set DATABASE_URL, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, ADMIN_PHONES and RAZORPAY_API_BASE=http://127.0.0.1:<port> (same values as the server).");
  process.exit(2);
}
const PRICE = Number(process.env.PRICE_INR || 1499);

// Fake Razorpay API: the server asks it whether a payment is captured. rzp.set(payId, {...}) decides.
const rzp = new Map();
const fakeApi = http.createServer((req, res) => {
  const send = (code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
  const m = /^\/payments\/([^/]+)(\/capture)?$/.exec(req.url);
  const p = m && rzp.get(m[1]);
  if (!p) return send(m ? 404 : 400, { error: { description: "not found" } }); // /orders also fails, like fake keys would
  if (m[2]) { if (p.status !== "authorized") return send(400, { error: { description: "not authorized" } }); p.status = "captured"; p.captureCalls = (p.captureCalls || 0) + 1; }
  send(200, { id: m[1], entity: "payment", currency: "INR", method: "upi", ...p });
});
await new Promise((r) => fakeApi.listen(Number(FAKE[1]), "127.0.0.1", r));

let pass = 0, failN = 0; const fails = [];
const ok = (cond, name, extra = "") => { if (cond) { pass++; console.log("  PASS", name); } else { failN++; fails.push(name); console.log("  FAIL", name, extra); } };
const section = (t) => console.log("\n== " + t);

let ipN = 10;
const IPNET = `${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`; // fresh per run: the rate limits remember IPs for 10 min
function client() {
  const ip = `10.${IPNET}.${ipN++}`;
  const jar = {};
  const call = async (path, { method = "GET", body, raw, headers = {} } = {}) => {
    const r = await fetch(BASE + path, {
      method, redirect: "manual",
      headers: { "x-forwarded-for": ip, ...(body ? { "content-type": "application/json" } : {}), cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; "), ...headers },
      body: raw ?? (body ? JSON.stringify(body) : undefined),
    });
    const setCookies = r.headers.getSetCookie?.() || [];
    for (const c of setCookies) {
      const [kv] = c.split(";"); const i = kv.indexOf("="); const k = kv.slice(0, i), v = kv.slice(i + 1);
      if (!v || /expires=Thu, 01 Jan 1970/i.test(c) || /max-age=0/i.test(c)) delete jar[k]; else jar[k] = v;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    const text = buf.toString("utf8");
    let data; try { data = JSON.parse(text); } catch { data = text; }
    return { status: r.status, data, headers: r.headers, setCookies, size: buf.length, buf };
  };
  call.jar = jar;
  return call;
}

const db = await mysql.createConnection({ uri: DATABASE_URL.replace("@localhost", "@127.0.0.1") });
const q = async (sql, p = []) => (await db.query(sql, p))[0];
const sign = (s, secret) => createHmac("sha256", secret).update(s).digest("hex");
const run = Date.now().toString().slice(-6);
const ph = (n) => `98${run}${String(n).padStart(2, "0")}`; // unique 10-digit numbers per run

// Seed a Razorpay order row the way /api/pay/order would (that route needs real Razorpay keys).
async function seedOrder(memberId) {
  const orderId = `order_e2e${run}${memberId}${Math.floor(Math.random() * 1e4)}`;
  await q("INSERT INTO payments (member_id, order_id, amount, status) VALUES (?,?,?, 'created')", [memberId, orderId, PRICE * 100]);
  return orderId;
}
const memberId = async (phone) => (await q("SELECT id FROM members WHERE phone=?", [phone]))[0]?.id;
const memberStatus = async (phone) => (await q("SELECT status FROM members WHERE phone=?", [phone]))[0]?.status;
// With cacheComponents, Next sends the static shell (200) and redirects inside the stream; both count.
const goesTo = (r, path) => ((r.status === 307 || r.status === 308) && (r.headers.get("location") || "").startsWith(path)) ||
  (r.status === 200 && String(r.data).includes(`NEXT_REDIRECT;replace;${path}`));
const isNotFound = (r) => r.status === 404 || (r.status === 200 && String(r.data).includes("NEXT_HTTP_ERROR_FALLBACK;404"));
async function webhook(c, event, orderId, paymentId, amount, secret = HOOK_SECRET, status = event === "payment.failed" ? "failed" : "captured") {
  const raw = JSON.stringify({ event, payload: { payment: { entity: { id: paymentId, order_id: orderId, amount, currency: "INR", status, method: "upi" } } } });
  return c("/api/razorpay/webhook", { method: "POST", raw, headers: { "content-type": "application/json", "x-razorpay-signature": sign(raw, secret) } });
}

const anon = client(), buyer = client(), buyer2 = client(), hookBuyer = client(), admin = client(), brute = client(), victim = client();

/* ---------------------------------------------------------------- */
section("Public pages + production hardening");
for (const p of ["/", "/buy", "/login", "/contact", "/privacy", "/refund", "/terms", "/delivery"]) {
  const r = await anon(p);
  ok(r.status === 200 && String(r.data).includes("<html"), `GET ${p} renders`, r.status);
}
const home = await anon("/");
ok(home.headers.get("x-content-type-options") === "nosniff", "nosniff header");
ok(home.headers.get("x-frame-options") === "SAMEORIGIN", "X-Frame-Options header");
ok(/max-age=\d+/.test(home.headers.get("strict-transport-security") || ""), "HSTS header in production");
ok(!home.headers.get("x-powered-by"), "x-powered-by removed");
ok(String((await anon("/buy")).data).includes(PRICE.toLocaleString("en-IN")), `buy page shows ₹${PRICE}`);
ok((await anon("/brand/relytask-logo-dark.png")).status === 200, "public asset served");
ok((await anon("/media/posters/eos-cinematic.jpg")).status === 200, "public media served");
ok((await anon("/nope-" + run)).status === 404, "unknown page is 404");
for (const p of ["/private/prompts.json", "/prompts.json", "/RelyTask-Editing-OS-Kit.zip", "/private/RelyTask-Editing-OS-Kit.zip", "/.env", "/.env.example"]) {
  ok((await anon(p)).status === 404, `gated/secret file not public: ${p}`);
}
const d = await anon("/dashboard");
ok(goesTo(d, "/login?next=/dashboard"), "anon /dashboard → /login", d.status);
const a = await anon("/admin");
ok(goesTo(a, "/login?next=/admin"), "anon /admin → /login", a.status);
ok((await anon("/api/member/prompts")).status === 401, "anon prompts API 401");
const kitAnon = await anon("/api/member/kit");
ok(kitAnon.status === 303 && (kitAnon.headers.get("location") || "").includes("/login"), "anon kit download → /login", kitAnon.status);
ok((await anon("/api/pay/order", { method: "POST" })).status === 401, "order needs an account");
ok((await anon("/api/pay/dev-complete", { method: "POST", body: { orderId: "x" } })).status === 404, "simulated payment disabled in production");
ok((await anon("/api/admin", { method: "POST", body: { action: "unlock", memberId: 1 } })).status === 403, "admin API refuses anon");

/* ---------------------------------------------------------------- */
section("Sign-up validation");
const signup = (c, over = {}) => c("/api/auth/signup", { method: "POST", body: { name: "Riya Buyer", phone: ph(1), email: "riya@example.com", password: "secret123", ...over } });
ok((await signup(anon, { name: "R" })).status === 400, "short name rejected");
ok((await signup(anon, { phone: "12345" })).status === 400, "bad phone rejected");
ok((await signup(anon, { email: "not-an-email" })).status === 400, "bad email rejected");
ok((await signup(anon, { password: "123" })).status === 400, "short password rejected");
ok((await anon("/api/auth/signup", { method: "POST", raw: "{not json", headers: { "content-type": "application/json" } })).status === 400, "malformed JSON handled (400, not 500)");

/* ---------------------------------------------------------------- */
section("Buyer: sign up → checkout → verify → dashboard");
const s1 = await signup(buyer, { phone: `+91 ${ph(1)}` });
ok(s1.data.ok && s1.data.status === "pending", "account created as pending", JSON.stringify(s1.data));
const sc = s1.setCookies.find((c) => c.startsWith("eos_session="));
ok(sc && /HttpOnly/i.test(sc) && /Secure/i.test(sc) && /SameSite=Lax/i.test(sc), "session cookie is HttpOnly + Secure + SameSite=Lax", sc);
ok((await memberStatus(ph(1))) === "pending", "+91 prefix normalised to 10 digits");
const bPending = await buyer("/dashboard");
ok(goesTo(bPending, "/buy") && !String(bPending.data).includes("Riya"), "unpaid member sent from /dashboard to /buy (no dashboard data)");
ok((await buyer("/api/member/prompts")).status === 401, "unpaid member can't read prompts");
ok(String((await buyer("/buy")).data).includes("Complete your purchase"), "/buy resumes at payment step");
const ord = await buyer("/api/pay/order", { method: "POST" });
ok(ord.status === 502 && ord.data.ok === false, "order with fake Razorpay keys fails cleanly (502, no crash)", `${ord.status} ${JSON.stringify(ord.data)}`);

const dup = await signup(buyer2, { password: "different1" });
ok(dup.status === 409, "same number + wrong password refused on sign-up");

const id1 = await memberId(ph(1));
const order1 = await seedOrder(id1);
const payId = `pay_e2e${run}1`;
const badSig = await buyer("/api/pay/verify", { method: "POST", body: { razorpay_order_id: order1, razorpay_payment_id: payId, razorpay_signature: "deadbeef" } });
ok(badSig.status === 400 && (await memberStatus(ph(1))) === "pending", "forged checkout signature rejected");
const other = await signup(buyer2, { phone: ph(2), email: "b2@example.com" });
ok(other.data.status === "pending", "second buyer created");
const steal = await buyer2("/api/pay/verify", { method: "POST", body: { razorpay_order_id: order1, razorpay_payment_id: payId, razorpay_signature: sign(`${order1}|${payId}`, KEY_SECRET) } });
ok(steal.status === 404 && (await memberStatus(ph(2))) === "pending", "can't claim another member's order");
const verify = (c, o, pid) => c("/api/pay/verify", { method: "POST", body: { razorpay_order_id: o, razorpay_payment_id: pid, razorpay_signature: sign(`${o}|${pid}`, KEY_SECRET) } });
// A correctly signed checkout response is NOT enough: Razorpay must say the money is captured.
for (const st of ["created", "failed", "refunded"]) {
  const pid = `pay_e2e${run}x${st}`; rzp.set(pid, { order_id: order1, amount: PRICE * 100, status: st });
  const r = await verify(buyer, order1, pid);
  ok(r.status === 402 && (await memberStatus(ph(1))) === "pending", `signed checkout but Razorpay says "${st}" does not unlock`, `${r.status}`);
}
ok((await verify(buyer, order1, `pay_e2e${run}unknown`)).status === 502 && (await memberStatus(ph(1))) === "pending", "payment Razorpay doesn't know does not unlock");
const pidOther = `pay_e2e${run}xother`; rzp.set(pidOther, { order_id: "order_someone_else", amount: PRICE * 100, status: "captured" });
ok((await verify(buyer, order1, pidOther)).status === 402 && (await memberStatus(ph(1))) === "pending", "captured payment for a different order does not unlock");
const pidLow = `pay_e2e${run}xlow`; rzp.set(pidLow, { order_id: order1, amount: 100, status: "captured" });
ok((await verify(buyer, order1, pidLow)).status === 402 && (await memberStatus(ph(1))) === "pending", "captured but underpaid does not unlock");
rzp.set(payId, { order_id: order1, amount: PRICE * 100, status: "captured" });
const v1 = await buyer("/api/pay/verify", { method: "POST", body: { razorpay_order_id: order1, razorpay_payment_id: payId, razorpay_signature: sign(`${order1}|${payId}`, KEY_SECRET) } });
ok(v1.data.ok && v1.data.paid, "valid checkout signature accepted", JSON.stringify(v1.data));
ok((await memberStatus(ph(1))) === "paid", "member unlocked");
const pRow = (await q("SELECT * FROM payments WHERE order_id=?", [order1]))[0];
ok(pRow.status === "paid" && pRow.payment_id === payId && pRow.source === "checkout", "payment row recorded (paid, checkout)");
const v1again = await webhook(anon, "payment.captured", order1, payId, PRICE * 100);
ok(v1again.status === 200 && (await q("SELECT source FROM payments WHERE order_id=?", [order1]))[0].source === "checkout", "webhook after checkout is idempotent");
const again = await buyer("/api/pay/order", { method: "POST" });
ok(again.data.paid === true, "paid member asking for an order gets paid:true (no second charge)");

const dash = await buyer("/dashboard?welcome=1");
ok(dash.status === 200 && !String(dash.data).includes("NEXT_REDIRECT"), "paid member opens /dashboard");
ok(/\\?"paid\\?":true/.test(String(dash.data)), "dashboard knows a real payment exists (shows \"Payment received\")");
ok(goesTo(await buyer("/buy"), "/dashboard"), "paid member on /buy redirected to dashboard");

// Payment authorized but not yet captured: the server captures it, then unlocks.
const buyer9 = client();
await signup(buyer9, { phone: ph(9), email: "b9@example.com" });
const order9 = await seedOrder(await memberId(ph(9))), pid9 = `pay_e2e${run}9`;
rzp.set(pid9, { order_id: order9, amount: PRICE * 100, status: "authorized" });
const v9 = await verify(buyer9, order9, pid9);
ok(v9.data.ok && rzp.get(pid9).captureCalls === 1 && (await memberStatus(ph(9))) === "paid", "authorized payment is captured with Razorpay, then unlocks", JSON.stringify(v9.data));
const pr = await buyer("/api/member/prompts");
ok(pr.status === 200 && typeof pr.data === "object" && pr.headers.get("cache-control")?.includes("private"), "prompts JSON served privately");
const kit = await buyer("/api/member/kit");
ok(kit.status === 200 && kit.headers.get("content-type") === "application/zip" && /attachment/.test(kit.headers.get("content-disposition") || "") && kit.size > 1000 && kit.buf.subarray(0, 2).toString() === "PK", "kit zip downloads intact", `${kit.status} ${kit.size}`);
const nonAdm = await buyer("/admin");
ok(isNotFound(nonAdm) && !String(nonAdm.data).includes(ph(2)), "non-admin /admin is 404 (no member list)");
ok((await buyer("/api/admin", { method: "POST", body: { action: "unlock", memberId: id1 } })).status === 403, "non-admin can't call admin API");

/* ---------------------------------------------------------------- */
section("Login / logout");
const out = await buyer("/api/auth/logout", { method: "POST" });
ok(out.status === 303 && (out.headers.get("location") || "").endsWith("/login"), "logout → /login");
ok(goesTo(await buyer("/dashboard"), "/login"), "after logout dashboard is locked");
ok((await buyer("/api/auth/login", { method: "POST", body: { phone: ph(1), password: "wrongpass" } })).status === 401, "wrong password rejected");
ok((await buyer("/api/auth/login", { method: "POST", body: { phone: "", password: "" } })).status === 400, "empty login rejected");
const li = await buyer("/api/auth/login", { method: "POST", body: { phone: `0${ph(1)}`, password: "secret123" } });
ok(li.data.ok && li.data.status === "paid", "login with 0-prefixed number works", JSON.stringify(li.data));
const dl = await buyer("/dashboard");
ok(dl.status === 200 && !String(dl.data).includes("NEXT_REDIRECT"), "dashboard open after login");
const resume = await signup(buyer, { name: "Riya B", email: "riya2@example.com" });
ok(resume.data.status === "paid", "sign-up again with right password resumes the account");

/* ---------------------------------------------------------------- */
section("Webhook backup unlock (buyer closed the tab)");
await signup(hookBuyer, { phone: ph(3), email: "hook@example.com" });
const id3 = await memberId(ph(3));
const order3 = await seedOrder(id3);
ok((await hookBuyer("/api/razorpay/webhook", { method: "POST", raw: "{}", headers: { "content-type": "application/json" } })).status === 400, "unsigned webhook rejected");
ok((await webhook(anon, "payment.captured", order3, `pay_e2e${run}3`, PRICE * 100, "wrong-secret")).status === 400, "webhook with wrong secret rejected");
ok((await webhook(anon, "payment.captured", order3, `pay_e2e${run}3`, PRICE * 100, HOOK_SECRET, "authorized")).status === 200 && (await memberStatus(ph(3))) === "pending", "webhook for a payment that isn't captured does not unlock");
const under = await webhook(anon, "payment.captured", order3, `pay_e2e${run}3`, 100);
ok(under.status === 200 && (await memberStatus(ph(3))) === "pending", "underpaid webhook does not unlock");
const wh = await webhook(anon, "order.paid", order3, `pay_e2e${run}3`, PRICE * 100);
ok(wh.status === 200 && (await memberStatus(ph(3))) === "paid", "signed webhook unlocks member");
const row3 = (await q("SELECT * FROM payments WHERE order_id=?", [order3]))[0];
ok(row3.source === "webhook" && row3.method === "upi", "webhook payment recorded with method");
ok((await webhook(anon, "payment.captured", "order_unknown", "pay_x", PRICE * 100)).status === 200, "unknown order acknowledged (no retry storm)");
const order3b = await seedOrder(id3);
await webhook(anon, "payment.failed", order3b, `pay_e2e${run}3b`, PRICE * 100);
ok((await q("SELECT status FROM payments WHERE order_id=?", [order3b]))[0].status === "failed", "payment.failed marks order failed");

/* ---------------------------------------------------------------- */
section("Refunds");
async function refundHook(orderId, paymentId, refunded, secret = HOOK_SECRET) {
  const full = refunded >= PRICE * 100;
  const raw = JSON.stringify({ event: "refund.processed", payload: {
    refund: { entity: { id: `rfnd_${paymentId}${refunded}`, payment_id: paymentId, amount: refunded, status: "processed" } },
    payment: { entity: { id: paymentId, order_id: orderId, amount: PRICE * 100, currency: "INR", status: full ? "refunded" : "captured", amount_refunded: refunded, refund_status: full ? "full" : "partial" } } } });
  return anon("/api/razorpay/webhook", { method: "POST", raw, headers: { "content-type": "application/json", "x-razorpay-signature": sign(raw, secret) } });
}
const buyer8 = client();
await signup(buyer8, { phone: ph(8), email: "b8@example.com" });
const order8 = await seedOrder(await memberId(ph(8))), pid8 = `pay_e2e${run}8`;
await webhook(anon, "payment.captured", order8, pid8, PRICE * 100);
ok((await memberStatus(ph(8))) === "paid", "refund test buyer paid");
ok((await refundHook(order8, pid8, PRICE * 100, "wrong-secret")).status === 400 && (await memberStatus(ph(8))) === "paid", "refund webhook with wrong secret ignored");
ok((await refundHook(order8, pid8, 10000)).status === 200 && (await memberStatus(ph(8))) === "paid", "partial refund keeps access");
ok((await refundHook(order8, pid8, PRICE * 100)).status === 200 && (await memberStatus(ph(8))) === "pending", "full refund locks the account");
ok((await q("SELECT status FROM payments WHERE order_id=?", [order8]))[0].status === "refunded", "payment marked refunded");
ok(goesTo(await buyer8("/dashboard"), "/buy") && (await buyer8("/api/member/prompts")).status === 401, "refunded buyer loses dashboard and prompts");
await webhook(anon, "order.paid", order8, pid8, PRICE * 100);
ok((await memberStatus(ph(8))) === "pending", "replayed paid webhook does not undo the refund");
ok((await refundHook("order_unknown", "pay_unknown", PRICE * 100)).status === 200, "refund for unknown payment acknowledged");

section("Owner / admin");
const as = await admin("/api/auth/signup", { method: "POST", body: { name: "Owner", phone: ADMIN, email: "owner@example.com", password: "ownerpass1" } });
ok(as.data.ok && as.data.status === "paid", "ADMIN_PHONES number unlocked without paying", JSON.stringify(as.data));
const ownerDash = await admin("/dashboard?welcome=1");
ok(ownerDash.status === 200 && /\\?"paid\\?":false/.test(String(ownerDash.data)), "owner account (no payment) is not told \"Payment received\"");
const adm = await admin("/admin");
ok(String(adm.data).includes("refunded"), "admin page shows the refund");
ok(adm.status === 200 && String(adm.data).includes(ph(1)) && String(adm.data).includes("Members"), "admin page lists members");
const id2 = await memberId(ph(2));
ok((await admin("/api/admin", { method: "POST", body: { action: "unlock", memberId: id2 } })).data.ok && (await memberStatus(ph(2))) === "paid", "admin unlocks a member");
ok((await admin("/api/admin", { method: "POST", body: { action: "block", memberId: id1 } })).data.ok && (await memberStatus(ph(1))) === "blocked", "admin blocks a member");
ok(goesTo(await buyer("/dashboard"), "/login"), "blocked member's live session is killed");
ok((await buyer("/api/auth/login", { method: "POST", body: { phone: ph(1), password: "secret123" } })).status === 403, "blocked member can't log in");
ok((await admin("/api/admin", { method: "POST", body: { action: "unblock", memberId: id1 } })).data.ok && (await memberStatus(ph(1))) === "paid", "unblock restores paid status");
ok((await admin("/api/admin", { method: "POST", body: { action: "reset", memberId: id1, password: "123" } })).status === 400, "reset with short password refused");
ok((await admin("/api/admin", { method: "POST", body: { action: "reset", memberId: id1, password: "newpass99" } })).data.ok, "admin resets password");
ok((await buyer("/api/auth/login", { method: "POST", body: { phone: ph(1), password: "secret123" } })).status === 401, "old password no longer works");
ok((await buyer("/api/auth/login", { method: "POST", body: { phone: ph(1), password: "newpass99" } })).data.status === "paid", "new password works");
const adminId = await memberId(ADMIN);
ok((await admin("/api/admin", { method: "POST", body: { action: "block", memberId: adminId } })).status === 400, "admin can't block themself");
ok((await admin("/api/admin", { method: "POST", body: { action: "unlock", memberId: 99999999 } })).status === 404, "unknown member 404");
ok((await admin("/api/admin", { method: "POST", body: { action: "explode", memberId: id1 } })).status === 400, "unknown action rejected");

/* ---------------------------------------------------------------- */
section("Brute-force guard");
await signup(victim, { phone: ph(4), email: "v@example.com" });
let last;
for (let i = 0; i < 9; i++) last = await brute("/api/auth/login", { method: "POST", body: { phone: ph(4), password: "guess" + i } });
ok(last.status === 429, "9th wrong password for one number → 429", last.status);
const freshIp = client();
ok((await freshIp("/api/auth/login", { method: "POST", body: { phone: ph(4), password: "secret123" } })).status === 429, "per-number lock holds from another IP");

/* ---------------------------------------------------------------- */
section("Cleanup");
const ids = (await q("SELECT id FROM members WHERE phone LIKE ? OR phone=?", [`98${run}%`, ADMIN])).map((r) => r.id);
if (ids.length) {
  await q(`DELETE FROM sessions WHERE member_id IN (${ids.join(",")})`);
  await q(`DELETE FROM payments WHERE member_id IN (${ids.join(",")})`);
  await q(`DELETE FROM members WHERE id IN (${ids.join(",")})`);
}
ok(true, `removed ${ids.length} test members`);
await db.end();
fakeApi.close();

console.log(`\n${pass} passed, ${failN} failed`);
if (failN) { console.log("Failed:\n - " + fails.join("\n - ")); process.exit(1); }
