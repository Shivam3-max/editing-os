import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentMember, isAdmin } from "@/lib/server/auth";
import { rows } from "@/lib/server/db";
import { AdminTable, type Row } from "@/components/account/AdminTable";
import { PageShell } from "@/components/account/Shell";

export const metadata: Metadata = { title: "Admin — RelyTask Editing OS", robots: { index: false } };
// Reads the login cookie on every request, so it must render per request.
export const instant = false;

export default async function Admin() {
  const me = await currentMember();
  if (!me) redirect("/login?next=/admin");
  if (!isAdmin(me)) notFound();
  const data = await rows<Row>(`
    SELECT m.id, m.name, m.phone, m.email, m.status, m.paid_at, m.created_at, m.last_login_at,
           p.order_id, p.payment_id, p.amount, p.source
    FROM members m
    LEFT JOIN payments p ON p.id = (SELECT id FROM payments WHERE member_id = m.id ORDER BY status = 'paid' DESC, id DESC LIMIT 1)
    ORDER BY m.id DESC LIMIT 2000`);
  const plain: Row[] = data.map((r) => ({ ...r, paid_at: r.paid_at ? new Date(r.paid_at).toISOString() : null, created_at: new Date(r.created_at).toISOString(), last_login_at: r.last_login_at ? new Date(r.last_login_at).toISOString() : null }));
  const paid = plain.filter((r) => r.status === "paid");
  const revenue = paid.reduce((s, r) => s + (r.amount && r.source !== "admin" ? r.amount / 100 : 0), 0);
  const today = paid.filter((r) => r.paid_at && new Date(r.paid_at).toDateString() === new Date().toDateString()).length;
  return (
    <PageShell right={<Link href="/dashboard" className="text-sm font-semibold text-ink/70 hover:text-ink">← Dashboard</Link>}>
      <div className="mx-auto max-w-6xl space-y-6 px-5 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Members & payments</h1>
        <div className="grid gap-3 sm:grid-cols-4">
          {[["Paid members", paid.length], ["Sales today", today], ["Revenue (Razorpay)", `₹${revenue.toLocaleString("en-IN")}`], ["Started, not paid", plain.filter((r) => r.status === "pending").length]].map(([t, v]) => (
            <div key={t as string} className="rounded-2xl border border-line bg-white p-4"><div className="text-[12px] text-mute">{t}</div><div className="mt-1 text-2xl font-semibold tracking-tight">{v}</div></div>
          ))}
        </div>
        <p className="text-[13px] text-mute">“Started, not paid” are people who created an account but didn&apos;t finish payment. Good list for a WhatsApp follow-up.</p>
        <AdminTable rows={plain} />
      </div>
    </PageShell>
  );
}
