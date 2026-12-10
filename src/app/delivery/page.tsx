import type { Metadata } from "next";
import { BIZ, Legal } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Shipping & Delivery Policy — RelyTask Editing OS" };

export default function Delivery() {
  return (
    <Legal title="Shipping & Delivery Policy" updated="11 December 2026">
      <p>RelyTask Editing OS is a digital product. Nothing is shipped physically and there are no shipping charges.</p>
      <h2>How you receive it</h2>
      <ul>
        <li>As soon as your payment is confirmed, your account unlocks and you are taken to the members&apos; dashboard at {BIZ.site}/dashboard.</li>
        <li>The Setup Kit downloads from the dashboard&apos;s “Start here” page. The libraries and prompts are inside the dashboard.</li>
        <li>You can log in again any time with your mobile number and password.</li>
      </ul>
      <h2>Delivery time</h2>
      <p>Instant in almost all cases. If your bank confirms the payment late, access unlocks automatically within a few minutes. If it has not unlocked within 1 hour, contact us with your payment ID and we will fix it the same working day.</p>
      <h2>Contact</h2>
      <p>{BIZ.name}, {BIZ.address}. <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> · {BIZ.phone}.</p>
    </Legal>
  );
}
