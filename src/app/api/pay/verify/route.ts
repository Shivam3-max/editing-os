import { body, bad, ok } from "@/lib/server/http";
import { currentMember } from "@/lib/server/auth";
import { one, type Payment } from "@/lib/server/db";
import { checkoutSignatureOk, confirmCaptured, markPaid } from "@/lib/server/razorpay";

/* Step 3: Razorpay Checkout returns here. The signature proves the response came from Razorpay;
   then we ask Razorpay's API and unlock only if the payment is CAPTURED for this order and amount. */
export async function POST(req: Request) {
  const b = await body<{ razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }>(req);
  const m = await currentMember();
  if (!m) return bad("Session expired. Log in again; your payment is safe.", 401);
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? ""), sig = String(b.razorpay_signature ?? "");
  const p = await one<Payment>("SELECT * FROM payments WHERE order_id = ? AND member_id = ?", [orderId, m.id]);
  if (!p) return bad("Unknown order.", 404);
  if (!checkoutSignatureOk(orderId, paymentId, sig)) return bad("We could not verify this payment. If money was deducted, it will unlock automatically in a few minutes, or contact support.", 400);
  let cap;
  try { cap = await confirmCaptured(orderId, paymentId, p.amount); }
  catch (e) { console.error("verify", e); return bad("We couldn't reach Razorpay to confirm your payment. If money was deducted, your dashboard unlocks automatically within a few minutes.", 502); }
  if (!cap) return bad("Razorpay hasn't confirmed this payment yet. If money was deducted, your dashboard unlocks automatically within a few minutes; otherwise please try again.", 402);
  await markPaid(orderId, cap.id, "checkout", cap.method ?? null, cap.amount);
  return ok({ paid: true });
}
