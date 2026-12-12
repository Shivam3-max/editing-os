import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { exec, one, type Payment } from "./db";

export const PRICE_INR = Number(process.env.PRICE_INR || 1499);
export const keyId = () => process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET ?? "";
export const razorpayReady = () => Boolean(keyId() && keySecret());
/** Local preview without Razorpay keys: lets us test the flow. Never active in production. */
export const devMockPay = () => process.env.NODE_ENV !== "production" && !razorpayReady();

function safeEq(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function createOrder(memberId: number, phone: string) {
  const amount = PRICE_INR * 100;
  const receipt = `eos_${memberId}_${Date.now()}`.slice(0, 40);
  let orderId: string;
  if (devMockPay()) {
    orderId = `order_dev_${memberId}_${Date.now()}`;
  } else {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${keyId()}:${keySecret()}`).toString("base64") },
      body: JSON.stringify({ amount, currency: "INR", receipt, notes: { product: "RelyTask Editing OS", member_id: String(memberId), phone } }),
    });
    const j = await res.json();
    if (!res.ok || !j.id) throw new Error(`Razorpay order failed: ${j?.error?.description ?? res.status}`);
    orderId = j.id;
  }
  await exec("INSERT INTO payments (member_id, order_id, amount, status) VALUES (?,?,?, 'created')", [memberId, orderId, amount]);
  return { orderId, amount };
}

/** Checkout handler signature: HMAC_SHA256(order_id|payment_id, key_secret) */
export function checkoutSignatureOk(orderId: string, paymentId: string, signature: string) {
  if (!keySecret()) return false;
  const want = createHmac("sha256", keySecret()).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEq(want, String(signature));
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret) */
export function webhookSignatureOk(raw: string, signature: string | null) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret || !signature) return false;
  const want = createHmac("sha256", secret).update(raw).digest("hex");
  return safeEq(want, signature);
}

type RzpPayment = { id: string; order_id: string; status: string; amount: number; currency: string; method?: string };
// The e2e test points this at a local fake Razorpay; only a 127.0.0.1 address is accepted.
const apiBase = () => (/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.RAZORPAY_API_BASE ?? "") ? process.env.RAZORPAY_API_BASE : "https://api.razorpay.com/v1");
const api = (path: string, init?: RequestInit) =>
  fetch(`${apiBase()}${path}`, { ...init, headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${keyId()}:${keySecret()}`).toString("base64") }, cache: "no-store" });

/** Asks Razorpay for the payment and returns it only if the money is CAPTURED for this order
 *  and amount. An authorized-only payment is captured first (as auto-capture would do). */
export async function confirmCaptured(orderId: string, paymentId: string, expectedAmount: number): Promise<RzpPayment | null> {
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) return null;
  let r = await api(`/payments/${paymentId}`);
  if (!r.ok) throw new Error(`Razorpay payment lookup failed: ${r.status}`);
  let p: RzpPayment = await r.json();
  if (p.order_id !== orderId || p.currency !== "INR" || p.amount < expectedAmount) return null;
  if (p.status === "authorized") {
    r = await api(`/payments/${paymentId}/capture`, { method: "POST", body: JSON.stringify({ amount: p.amount, currency: "INR" }) });
    if (r.ok) p = await r.json();
    else { r = await api(`/payments/${paymentId}`); if (r.ok) p = await r.json(); }
  }
  return p.status === "captured" && p.order_id === orderId ? p : null;
}

/** Marks the order paid and unlocks the member. Safe to call many times (checkout + webhook). */
export async function markPaid(orderId: string, paymentId: string, source: "checkout" | "webhook" | "admin" | "dev", method: string | null, amount: number) {
  const p = await one<Payment>("SELECT * FROM payments WHERE order_id = ?", [orderId]);
  if (!p || p.status === "refunded") return null; // an old or replayed event must not undo a refund
  if (!(amount >= p.amount)) return null;
  if (p.status !== "paid") {
    await exec("UPDATE payments SET status='paid', payment_id=?, method=COALESCE(?, method), source=? WHERE id=? AND status<>'paid'", [paymentId, method ?? null, source, p.id]);
  } else if (method) {
    await exec("UPDATE payments SET method=COALESCE(method, ?) WHERE id=?", [method, p.id]);
  }
  await exec("UPDATE members SET status='paid', paid_at=COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id=? AND status='pending'", [p.member_id]);
  return p.member_id;
}

/** Full refund: the payment is marked refunded and the account goes back to unpaid, unless the
 *  member has another paid payment or is blocked. Partial refunds keep access. */
export async function markRefunded(paymentId: string, orderId: string | undefined) {
  const p = await one<Payment>("SELECT * FROM payments WHERE payment_id = ? OR (payment_id IS NULL AND order_id = ?)", [paymentId, orderId ?? ""]);
  if (!p) return null;
  await exec("UPDATE payments SET status='refunded', payment_id=COALESCE(payment_id, ?) WHERE id=?", [paymentId, p.id]);
  const other = await one<{ id: number }>("SELECT id FROM payments WHERE member_id=? AND status='paid' LIMIT 1", [p.member_id]);
  // A blocked member stays blocked; clearing paid_at means "unblock" won't restore paid access either.
  if (!other) await exec("UPDATE members SET status=IF(status='paid','pending',status), paid_at=NULL WHERE id=?", [p.member_id]);
  return p.member_id;
}

export async function markFailed(orderId: string) {
  await exec("UPDATE payments SET status='failed' WHERE order_id=? AND status='created'", [orderId]);
}
