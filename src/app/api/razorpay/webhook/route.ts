import { markFailed, markPaid, markRefunded, webhookSignatureOk } from "@/lib/server/razorpay";

/* Razorpay → server. Backup unlock if the buyer closes the tab before checkout returns.
   Dashboard → Webhooks: URL https://editing-os.relytask.com/api/razorpay/webhook,
   events payment.captured, order.paid, payment.failed, refund.processed.
   A full refund locks the account again; a partial refund keeps access. */
type Ev = { event: string; payload?: { payment?: { entity?: { id: string; order_id: string; amount: number; currency?: string; status?: string; method?: string; amount_refunded?: number; refund_status?: string | null } }; refund?: { entity?: { id: string; payment_id: string; amount: number; status?: string } }; order?: { entity?: { id: string } } } };

export async function POST(req: Request) {
  const raw = await req.text();
  if (!webhookSignatureOk(raw, req.headers.get("x-razorpay-signature"))) return new Response("bad signature", { status: 400 });
  let ev: Ev;
  try { ev = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }
  const pay = ev.payload?.payment?.entity;
  const orderId = pay?.order_id || ev.payload?.order?.entity?.id;
  try {
    if ((ev.event === "payment.captured" || ev.event === "order.paid") && pay && orderId && pay.status === "captured" && pay.currency === "INR") {
      await markPaid(orderId, pay.id, "webhook", pay.method ?? null, pay.amount);
    } else if (ev.event === "refund.processed" && pay) {
      const full = pay.status === "refunded" || pay.refund_status === "full" || (pay.amount_refunded ?? 0) >= pay.amount;
      if (full) await markRefunded(pay.id, pay.order_id);
    } else if (ev.event === "payment.failed" && orderId) {
      await markFailed(orderId);
    }
  } catch (e) {
    console.error("webhook", e);
    return new Response("retry", { status: 500 });
  }
  return new Response("ok");
}
