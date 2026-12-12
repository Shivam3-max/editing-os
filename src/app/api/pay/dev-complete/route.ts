import { body, bad, ok } from "@/lib/server/http";
import { currentMember } from "@/lib/server/auth";
import { one, type Payment } from "@/lib/server/db";
import { devMockPay, markPaid } from "@/lib/server/razorpay";

/* LOCAL PREVIEW ONLY: completes a mock order when no Razorpay keys are set. Disabled in production. */
export async function POST(req: Request) {
  if (!devMockPay()) return bad("Not found", 404);
  const m = await currentMember();
  const b = await body<{ orderId: string }>(req);
  if (!m) return bad("Log in first", 401);
  const p = await one<Payment>("SELECT * FROM payments WHERE order_id = ? AND member_id = ?", [String(b.orderId ?? ""), m.id]);
  if (!p) return bad("Unknown order", 404);
  await markPaid(p.order_id, `pay_dev_${Date.now()}`, "dev", "dev", p.amount);
  return ok({ paid: true });
}
