import type { Metadata } from "next";
import { BIZ, Legal } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Refund & Cancellation Policy — RelyTask Editing OS" };

export default function Refund() {
  return (
    <Legal title="Refund & Cancellation Policy" updated="11 December 2026">
      <p>RelyTask Editing OS is a digital product. Access to the Setup Kit, the prompt library and the dashboard is given instantly after payment and cannot be returned. <b>All sales are final and we do not offer refunds</b>, including for change of mind, not having a Claude plan, or not using the Product.</p>
      <p>Please read the product page and the requirements (a paid Claude plan and a Mac or Windows computer) before you buy. If you have questions, WhatsApp us at {BIZ.phone} before paying and we will answer them.</p>
      <h2>Exceptions</h2>
      <ul>
        <li><b>Charged twice:</b> if you were charged more than once for the same purchase, we refund the extra payment in full.</li>
        <li><b>Money deducted, no access:</b> if your payment went through but your dashboard did not unlock, contact us with your payment ID. We will unlock your access, or refund if we cannot.</li>
        <li><b>Failed payments:</b> if a payment failed but money left your account, your bank or Razorpay usually reverses it automatically within 5–7 working days.</li>
      </ul>
      <p>Approved refunds go back to the original payment method within 5–7 working days of approval.</p>
      <h2>Cancellation</h2>
      <p>There is no subscription to cancel. The payment is one-time. You may ask us to delete your account at any time; this ends access and does not create a refund.</p>
      <h2>Contact</h2>
      <p>Email <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> or WhatsApp {BIZ.phone} with your registered mobile number and Razorpay payment ID.</p>
    </Legal>
  );
}
