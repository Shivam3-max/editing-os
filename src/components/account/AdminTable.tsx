"use client";

import { useMemo, useState } from "react";

export type Row = { id: number; name: string; phone: string; email: string; status: string; paid_at: string | null; created_at: string; last_login_at: string | null; order_id: string | null; payment_id: string | null; amount: number | null; source: string | null; pay_status?: string | null };

// Fixed to IST so the server (UTC on Hostinger) and the browser render the same text.
const d = (x: string | null) => (x ? new Date(x).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");

export function AdminTable({ rows, meId }: { rows: Row[]; meId: number }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const [msg, setMsg] = useState<string | null>(null);
  const list = useMemo(() => rows.filter((r) => (f === "all" || r.status === f) && `${r.name} ${r.phone} ${r.email} ${r.payment_id ?? ""}`.toLowerCase().includes(q.toLowerCase())), [rows, q, f]);
  async function act(id: number, action: string, extra: Record<string, string> = {}) {
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ memberId: id, action, ...extra }) }).then((x) => x.json());
    if (!r.ok) { setMsg(`Error: ${r.error}`); return; }
    setMsg(`Done: ${action}. Reloading…`);
    setTimeout(() => window.location.reload(), 500);
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, email, payment id" className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-orange" />
        {["all", "paid", "pending", "blocked"].map((s) => <button key={s} onClick={() => setF(s)} className={`rounded-full px-3 py-2 text-xs font-semibold capitalize ${f === s ? "bg-ink text-white" : "border border-line bg-white"}`}>{s} {s !== "all" && rows.filter((r) => r.status === s).length}</button>)}
      </div>
      {msg && <div className="rounded-xl bg-peach px-4 py-2 text-sm">{msg}</div>}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="bg-paper-2/60 text-[11px] uppercase tracking-wider text-mute"><tr>{["Member", "Phone", "Status", "Payment", "Joined", "Last login", ""].map((h) => <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="px-3 py-2.5"><div className="font-semibold">{r.name}</div><div className="text-mute">{r.email}</div></td>
                <td className="mono px-3 py-2.5">{r.phone}</td>
                <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.status === "paid" ? "bg-[#e3f6e8] text-[#15803d]" : r.status === "blocked" ? "bg-[#fdeceb] text-[#a3261c]" : "bg-paper-2 text-ink/70"}`}>{r.status}</span><div className="mt-1 text-[11px] text-mute">{d(r.paid_at)}</div></td>
                <td className="px-3 py-2.5"><div className="mono text-[11.5px]">{r.payment_id ?? "—"}</div><div className="text-[11px] text-mute">{r.amount ? `₹${(r.amount / 100).toLocaleString("en-IN")}` : ""} {r.source ? `· ${r.source}` : ""}{r.pay_status === "refunded" && <b className="text-[#a3261c]"> · refunded</b>}</div></td>
                <td className="px-3 py-2.5 text-mute">{d(r.created_at)}</td>
                <td className="px-3 py-2.5 text-mute">{d(r.last_login_at)}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right">
                  {r.status === "pending" && <button onClick={() => confirm(`Unlock ${r.name} without a Razorpay payment? Only do this if they paid you another way.`) && act(r.id, "unlock")} className="mr-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold hover:border-orange">Unlock</button>}
                  <button onClick={() => { const p = prompt(`New password for ${r.name} (6+ characters). Send it to them on WhatsApp.`); if (p) act(r.id, "reset", { password: p }); }} className="mr-1 rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold hover:border-orange">Reset password</button>
                  {r.id === meId ? null : r.status === "blocked"
                    ? <button onClick={() => act(r.id, "unblock")} className="rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold">Unblock</button>
                    : <button onClick={() => confirm(`Block ${r.name}? They will be logged out everywhere.`) && act(r.id, "block")} className="rounded-full border border-line px-2.5 py-1 text-[11.5px] font-semibold text-[#a3261c]">Block</button>}
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-mute">No members yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
