import type { Metadata } from "next";
import Link from "next/link";
import { BIZ, Legal } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Terms of Sale & Use — RelyTask Editing OS" };

export default function Terms() {
  return (
    <Legal title="Terms of Sale & Use" updated="11 December 2026">
      <p>These terms cover your purchase and use of <b>RelyTask Editing OS</b> (the “Product”) at {BIZ.site}. By creating an account or paying, you agree to them.</p>
      <h2>1. Who we are</h2>
      <p>The Product is sold by {BIZ.name} (“RelyTask”, “we”, “us”), {BIZ.address}. Email <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>, phone {BIZ.phone}.</p>
      <h2>2. What you buy</h2>
      <ul>
        <li>A downloadable Setup Kit for macOS and Windows (installer scripts, skills, agents, templates, sound library generator).</li>
        <li>Lifetime access to the members&apos; dashboard: caption, effect, look and sound libraries, the prompt library, onboarding guides and future updates we publish for the Product.</li>
      </ul>
      <p>The price is shown on the checkout page in Indian Rupees and includes applicable taxes. It is a one-time payment, not a subscription.</p>
      <h2>3. What you need separately</h2>
      <ul>
        <li>A paid Claude plan (Pro or above), bought directly from Anthropic. It is not included. RelyTask is not affiliated with Anthropic; Claude is a trademark of Anthropic.</li>
        <li>A Mac (macOS 13+) or Windows 10/11 64-bit computer with enough free space and an internet connection.</li>
        <li>The kit installs free and open-source tools (for example ffmpeg, Node.js, Python, Whisper, Remotion). Each has its own licence. In particular, Remotion is free for individuals and small companies but needs a paid company licence for organisations above its free size limit; check remotion.dev/license.</li>
      </ul>
      <h2>4. Your account</h2>
      <p>You log in with your mobile number and the password you set. Keep your password private. One purchase is for one person or one business. You may not share your login, resell, publish or redistribute the kit, prompts, libraries or dashboard content. We may suspend accounts that are shared or misused, without refund.</p>
      <h2>5. Your videos</h2>
      <p>Videos you make with the Product belong to you (subject to the rights in your own footage, music and assets). You may use the Product to make videos for your own brand and for paying clients. You are responsible for having the rights to footage, music, logos and claims in your videos. Do not use copyrighted songs you have not licensed.</p>
      <h2>6. Results</h2>
      <p>Speed and quality depend on your footage, your computer, your Claude plan and your instructions. Figures such as “10–15 videos a day” describe what is possible with practice, not a guarantee. AI tools can make mistakes; review every video before you publish it.</p>
      <h2>7. Refunds</h2>
      <p>Because the Product is digital and delivered instantly, all sales are final. See the <Link href="/refund">Refund & Cancellation Policy</Link> for the exceptions (such as duplicate payments).</p>
      <h2>8. Updates and availability</h2>
      <p>We improve the Product over time and may change or remove individual items. We aim to keep the dashboard available, but it may be briefly unavailable for maintenance or reasons outside our control.</p>
      <h2>9. Liability</h2>
      <p>To the extent the law allows, our total liability for any claim about the Product is limited to the amount you paid for it. We are not liable for indirect losses, lost data, lost profits, or for third-party services such as Claude, Instagram, YouTube or your computer&apos;s software.</p>
      <h2>10. Law</h2>
      <p>These terms are governed by the laws of India. Courts at Mohali (SAS Nagar), Punjab, have jurisdiction.</p>
      <h2>11. Contact</h2>
      <p>Questions: <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> or WhatsApp {BIZ.phone}.</p>
    </Legal>
  );
}
