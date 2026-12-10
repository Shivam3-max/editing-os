import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/server/auth";
import { PRICE_INR } from "@/lib/server/razorpay";
import { BuyFlow } from "@/components/account/BuyFlow";
import { BIZ, PageShell } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Get Editing OS — RelyTask", robots: { index: false } };
// Reads the login cookie on every request, so it must render per request.
export const instant = false;

const GETS = [
  "Setup Kit for Mac & Windows (one command installs everything)",
  "Members' dashboard: 42 captions, 66 effects, 24 looks, 158 sounds",
  "974 copy-paste prompts, 100 industries, 50 hooks",
  "Kinetic, Cinematic & Documentary editing skills + 4 agents",
  "Step-by-step onboarding and every future update",
];

export default async function Buy() {
  const m = await currentMember();
  if (m?.status === "paid") redirect("/dashboard");
  return (
    <PageShell right={<Link href="/login" className="text-sm font-semibold text-ink/70 hover:text-ink">Log in</Link>}>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1fr_440px] lg:py-16">
        <section className="order-2 lg:order-1">
          <ol className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold">
            {["Create account", `Pay ₹${PRICE_INR.toLocaleString("en-IN")}`, "Open your dashboard"].map((s, i) => (
              <li key={s} className="flex items-center gap-2"><span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${i === (m ? 1 : 0) ? "bg-orange text-white" : i < (m ? 1 : 0) ? "bg-[#16a34a] text-white" : "bg-paper-2 text-ink/60"}`}>{i < (m ? 1 : 0) ? "✓" : i + 1}</span><span className={i === (m ? 1 : 0) ? "text-ink" : "text-mute"}>{s}</span>{i < 2 && <span className="text-mute">→</span>}</li>
            ))}
          </ol>
          <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.05] tracking-tight">Turn Claude into<br /><span className="text-orange">your video editor.</span></h1>
          <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-ink/65">One payment, lifetime access. Your mobile number and password open the dashboard on any device.</p>
          <ul className="mt-7 space-y-3">
            {GETS.map((g) => <li key={g} className="flex gap-3 text-[15px]"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-peach text-[11px] text-orange">✓</span>{g}</li>)}
          </ul>
          <div className="mt-8 rounded-2xl border border-line bg-white p-4 text-[13px] leading-relaxed text-ink/65">
            <b className="text-ink">You also need</b> your own Claude Pro or Max plan (paid to Anthropic, not included) and a Mac or Windows computer.
            Questions before buying? <a href={BIZ.whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-orange underline-offset-4">WhatsApp us</a>.
          </div>
        </section>
        <section className="order-1 lg:order-2">
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_40px_80px_-50px_rgba(18,18,17,.45)] sm:p-7">
            <div className="flex items-baseline justify-between">
              <div className="text-[13px] font-semibold text-mute">{m ? "Complete your purchase" : "Create your account"}</div>
              <div className="text-right"><span className="text-3xl font-semibold tracking-tight">₹{PRICE_INR.toLocaleString("en-IN")}</span><div className="text-[11px] text-mute">one-time · incl. taxes</div></div>
            </div>
            <div className="mt-5"><BuyFlow status={m ? "pending" : "none"} name={m?.name} price={PRICE_INR} /></div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-mute">🔒 Payments secured by Razorpay · sold by {BIZ.name}</p>
        </section>
      </div>
    </PageShell>
  );
}
