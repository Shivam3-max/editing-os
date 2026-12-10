import { body, bad, ok } from "@/lib/server/http";
import { currentMember, hashPassword, isAdmin } from "@/lib/server/auth";
import { exec, one, type Member } from "@/lib/server/db";

/* Admin actions. Admins = phone numbers in ADMIN_PHONES. */
export async function POST(req: Request) {
  const me = await currentMember();
  if (!isAdmin(me)) return bad("Admins only", 403);
  const b = await body<{ action: string; memberId: number; password: string }>(req);
  const m = await one<Member>("SELECT * FROM members WHERE id = ?", [Number(b.memberId)]);
  if (!m) return bad("Member not found", 404);
  switch (b.action) {
    case "unlock":
      await exec("UPDATE members SET status='paid', paid_at=COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id=?", [m.id]);
      return ok();
    case "block":
      if (m.id === me!.id) return bad("You can't block yourself");
      await exec("UPDATE members SET status='blocked' WHERE id=?", [m.id]);
      await exec("DELETE FROM sessions WHERE member_id=?", [m.id]);
      return ok();
    case "unblock":
      await exec("UPDATE members SET status = IF(paid_at IS NULL, 'pending', 'paid') WHERE id=?", [m.id]);
      return ok();
    case "reset": {
      const pw = String(b.password ?? "");
      if (pw.length < 6) return bad("New password must be at least 6 characters");
      await exec("UPDATE members SET pass_hash=? WHERE id=?", [await hashPassword(pw), m.id]);
      await exec("DELETE FROM sessions WHERE member_id=?", [m.id]);
      return ok();
    }
    default:
      return bad("Unknown action");
  }
}
