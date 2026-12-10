import type { Metadata } from "next";
import { BIZ, Legal } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Privacy Policy — RelyTask Editing OS" };

export default function Privacy() {
  return (
    <Legal title="Privacy Policy" updated="11 December 2026">
      <p>This policy explains what {BIZ.name} collects when you use {BIZ.site}, why, and your choices. It follows India&apos;s Digital Personal Data Protection Act, 2023.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account details:</b> your name, mobile number, email address and password. Passwords are stored only as a one-way scrambled hash; we cannot read them.</li>
        <li><b>Purchase details:</b> Razorpay order and payment IDs, amount, payment method type and time. Card, UPI and bank details are handled by Razorpay and never reach our servers.</li>
        <li><b>Usage details:</b> when you log in, and standard server logs (IP address, browser) kept for security.</li>
        <li><b>A login cookie</b> that keeps you signed in. We do not use advertising cookies on the dashboard.</li>
      </ul>
      <h2>What stays on your device</h2>
      <p>The brand details you type into the dashboard (brand name, city, offer and so on) and your setup checklist are saved in your own browser only. They are not sent to us. Clips you try in the live preview stay on your device. Your footage and edits on your computer are never uploaded to us by the Product.</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To create your account, take payment and give you access.</li>
        <li>To send receipts and important messages about your purchase.</li>
        <li>To help you when you contact support, including password resets.</li>
        <li>To prevent fraud and account sharing, and to meet legal and tax duties.</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>Only with service providers who help us run the Product: Razorpay (payments) and our hosting provider. We do not sell your data. We may disclose data if the law requires it.</p>
      <h2>How long we keep it</h2>
      <p>We keep your account while you have access, and purchase records for as long as tax law requires (usually 8 years).</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your personal data, or withdraw consent, by writing to <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>. Deleting your account ends dashboard access. We will reply within 30 days.</p>
      <h2>Contact / Grievance officer</h2>
      <p>{BIZ.name}, {BIZ.address}. Email <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>, phone {BIZ.phone}.</p>
    </Legal>
  );
}
