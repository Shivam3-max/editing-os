import { body, bad, ok } from "@/lib/server/http";
import { checkPassword, clientIp, normPhone, startSession, tooMany, unlockIfAdmin } from "@/lib/server/auth";
import { one, type Member } from "@/lib/server/db";

export async function POST(req: Request) {
  const b = await body<{ phone: string; password: string }>(req);
  const phone = normPhone(String(b.phone ?? ""));
  if (tooMany(`login:${clientIp(req)}`, 15) || (phone && tooMany(`login:${phone}`, 8))) return bad("Too many attempts. Please wait 10 minutes and try again.", 429);
  if (!phone || !b.password) return bad("Enter your mobile number and password.");
  const m = await one<Member>("SELECT * FROM members WHERE phone = ?", [phone]);
  if (!m || !(await checkPassword(String(b.password), m.pass_hash))) return bad("Wrong mobile number or password.", 401);
  if (m.status === "blocked") return bad("This account is blocked. Contact support.", 403);
  await startSession(m.id);
  return ok({ status: await unlockIfAdmin(m) });
}
