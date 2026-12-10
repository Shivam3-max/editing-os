import { bad, ok } from "@/lib/server/http";
import { currentMember } from "@/lib/server/auth";
import { createOrder, devMockPay, keyId, razorpayReady } from "@/lib/server/razorpay";

/* Step 2 of buying: a Razorpay order for the logged-in (pending) member. */
export async function POST() {
  const m = await currentMember();
  if (!m) return bad("Please create your account first.", 401);
  if (m.status === "paid") return ok({ paid: true });
  if (!razorpayReady() && !devMockPay()) return bad("Payments are not configured yet. Please contact support.", 503);
  try {
    const { orderId, amount } = await createOrder(m.id, m.phone);
    return ok({ orderId, amount, currency: "INR", key: keyId(), mock: devMockPay(), prefill: { name: m.name, email: m.email, contact: m.phone.length === 10 ? `+91${m.phone}` : `+${m.phone}` } });
  } catch (e) {
    console.error(e);
    return bad("Could not start the payment. Please try again in a minute.", 502);
  }
}
