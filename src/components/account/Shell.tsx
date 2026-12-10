import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export const BIZ = {
  name: "Rely Task Solutions",
  address: "DSS 109, First Floor, Mohali City Centre 1, Mohali, Punjab, India",
  email: "hello@relytask.com",
  phone: "+91 98057 00090",
  whatsapp: "https://wa.me/919805700090",
  site: "editing-os.relytask.com",
};

export function LegalFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-[12.5px] text-mute sm:flex-row sm:items-center sm:justify-between">
        <span>© 2026 {BIZ.name} · Not affiliated with Anthropic. Claude is a trademark of Anthropic.</span>
        <nav className="flex flex-wrap gap-x-4 gap-y-1">
          {[["Terms", "/terms"], ["Privacy", "/privacy"], ["Refunds", "/refund"], ["Delivery", "/delivery"], ["Contact", "/contact"]].map(([t, h]) => <Link key={h} href={h} className="hover:text-ink">{t}</Link>)}
        </nav>
      </div>
    </footer>
  );
}

export function TopBar({ right }: { right?: ReactNode }) {
  return (
    <header className="border-b border-line bg-paper/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/brand/relytask-logo-light.png" alt="RelyTask" width={600} height={136} className="h-6 w-auto" />
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-semibold text-white">Editing OS</span>
        </Link>
        {right}
      </div>
    </header>
  );
}

export function PageShell({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <TopBar right={right} />
      <main className="flex-1">{children}</main>
      <LegalFooter />
    </div>
  );
}

export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <PageShell right={<Link href="/" className="text-sm font-medium text-ink/70 hover:text-ink">← Back to site</Link>}>
      <article className="legal mx-auto max-w-3xl px-5 py-12">
        <div className="mono text-[11px] uppercase tracking-[.22em] text-mute">Legal</div>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.8rem)] font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-mute">Last updated {updated}</p>
        <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-ink/80 [&_h2]:mt-9 [&_h2]:text-[19px] [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:decoration-orange [&_a]:underline-offset-4">{children}</div>
      </article>
    </PageShell>
  );
}
