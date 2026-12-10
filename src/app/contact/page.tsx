import type { Metadata } from "next";
import { BIZ, Legal } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Contact — RelyTask Editing OS" };

export default function Contact() {
  return (
    <Legal title="Contact us" updated="11 December 2026">
      <p>We answer within one working day, usually faster on WhatsApp.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <a href={BIZ.whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-line bg-white p-5 !no-underline"><div className="text-[12px] text-mute">WhatsApp / phone</div><div className="mt-1 text-lg font-semibold">{BIZ.phone}</div></a>
        <a href={`mailto:${BIZ.email}`} className="rounded-2xl border border-line bg-white p-5 !no-underline"><div className="text-[12px] text-mute">Email</div><div className="mt-1 text-lg font-semibold">{BIZ.email}</div></a>
      </div>
      <h2>Office</h2>
      <p>{BIZ.name}<br />{BIZ.address}</p>
      <p>Hours: Monday to Saturday, 10 am – 7 pm IST.</p>
      <h2>For faster help</h2>
      <ul>
        <li>Write from your registered mobile number.</li>
        <li>For payment questions, include your Razorpay payment ID (it starts with “pay_”).</li>
        <li>For setup problems, attach a screenshot of the installer window or the error.</li>
      </ul>
    </Legal>
  );
}
