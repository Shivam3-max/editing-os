import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentMember } from "@/lib/server/auth";
import { LoginForm } from "@/components/account/BuyFlow";
import { BIZ, PageShell } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Log in — RelyTask Editing OS", robots: { index: false } };
// Reads the login cookie on every request, so it must render per request.
export const instant = false;

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/dashboard" } = await searchParams;
  const m = await currentMember();
  if (m?.status === "paid") redirect("/dashboard");
  return (
    <PageShell right={<Link href="/buy" className="text-sm font-semibold text-ink/70 hover:text-ink">Get Editing OS</Link>}>
      <div className="mx-auto max-w-md px-5 py-14 sm:py-20">
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_40px_80px_-50px_rgba(18,18,17,.45)] sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Log in to your dashboard</h1>
          <p className="mt-1 text-[14px] text-mute">Use the mobile number and password you chose when you bought.</p>
          <div className="mt-6"><LoginForm next={next} /></div>
        </div>
        <div className="mt-5 space-y-2 text-center text-[13px] text-mute">
          <p>Forgot your password? <a href={`${BIZ.whatsapp}?text=${encodeURIComponent("Hi, I need to reset my Editing OS password.")}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-orange underline-offset-4">WhatsApp us</a> from your registered number.</p>
          <p>New here? <Link href="/buy" className="font-semibold text-ink underline decoration-orange underline-offset-4">Get Editing OS</Link></p>
        </div>
      </div>
    </PageShell>
  );
}
