import { body, bad, ok } from "@/lib/server/http";
import { checkPassword, clientIp, hashPassword, normEmail, normPhone, startSession, tooMany, unlockIfAdmin } from "@/lib/server/auth";
import { exec, one, type Member } from "@/lib/server/db";

/* Step 1 of buying: create (or resume) the member account, then the buy page opens Razorpay. */
export async function POST(req: Request) {
  const b = await body<{ name: string; phone: string; email: string; password: string }>(req);
  if (tooMany(`signup:${clientIp(req)}`, 12)) return bad("Too many attempts. Please wait 10 minutes.", 429);
  const name = String(b.name ?? "").trim().slice(0, 120);
  const phone = normPhone(String(b.phone ?? ""));
  const email = normEmail(String(b.email ?? ""));
  const password = String(b.password ?? "");
  if (name.length < 2) return bad("Please enter your name.");
  if (!phone) return bad("Please enter a valid mobile number.");
  if (!email) return bad("Please enter a valid email address (we send your receipt there).");
  if (password.length < 6 || password.length > 100) return bad("Password must be at least 6 characters.");

  const existing = await one<Member>("SELECT * FROM members WHERE phone = ?", [phone]);
  if (existing) {
    if (!(await checkPassword(password, existing.pass_hash))) return bad("This number already has an account. Log in with your password, or use a different number.", 409);
    if (existing.status === "blocked") return bad("This account is blocked. Contact support.", 403);
    await exec("UPDATE members SET name=?, email=? WHERE id=?", [name, email, existing.id]);
    await startSession(existing.id);
    return ok({ status: await unlockIfAdmin(existing) });
  }
  const r = await exec("INSERT INTO members (name, phone, email, pass_hash) VALUES (?,?,?,?)", [name, phone, email, await hashPassword(password)]);
  await startSession(r.insertId);
  return ok({ status: await unlockIfAdmin({ id: r.insertId, phone, status: "pending" }) });
}
