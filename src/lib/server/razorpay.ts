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

/** Marks the order paid and unlocks the member. Safe to call many times (checkout + webhook). */
export async function markPaid(orderId: string, paymentId: string, source: "checkout" | "webhook" | "admin" | "dev", method?: string | null, amount?: number) {
  const p = await one<Payment>("SELECT * FROM payments WHERE order_id = ?", [orderId]);
  if (!p) return null;
  if (amount !== undefined && amount < p.amount) return null;
  if (p.status !== "paid") {
    await exec("UPDATE payments SET status='paid', payment_id=?, method=COALESCE(?, method), source=? WHERE id=? AND status<>'paid'", [paymentId, method ?? null, source, p.id]);
  } else if (method) {
    await exec("UPDATE payments SET method=COALESCE(method, ?) WHERE id=?", [method, p.id]);
  }
  await exec("UPDATE members SET status='paid', paid_at=COALESCE(paid_at, UTC_TIMESTAMP()) WHERE id=? AND status='pending'", [p.member_id]);
  return p.member_id;
}

export async function markFailed(orderId: string) {
  await exec("UPDATE payments SET status='failed' WHERE order_id=? AND status='created'", [orderId]);
}
