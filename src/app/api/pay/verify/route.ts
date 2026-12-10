import { body, bad, ok } from "@/lib/server/http";
import { currentMember } from "@/lib/server/auth";
import { one, type Payment } from "@/lib/server/db";
import { checkoutSignatureOk, markPaid } from "@/lib/server/razorpay";

/* Step 3: Razorpay Checkout returns here. The signature proves the payment is real. */
export async function POST(req: Request) {
  const b = await body<{ razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }>(req);
  const m = await currentMember();
  if (!m) return bad("Session expired. Log in again; your payment is safe.", 401);
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? ""), sig = String(b.razorpay_signature ?? "");
  const p = await one<Payment>("SELECT * FROM payments WHERE order_id = ? AND member_id = ?", [orderId, m.id]);
  if (!p) return bad("Unknown order.", 404);
  if (!checkoutSignatureOk(orderId, paymentId, sig)) return bad("We could not verify this payment. If money was deducted, it will unlock automatically in a few minutes, or contact support.", 400);
  await markPaid(orderId, paymentId, "checkout");
  return ok({ paid: true });
}
