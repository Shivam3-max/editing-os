"use client";

import Link from "next/link";
import { useState } from "react";

type Status = "none" | "pending";
type RzpResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpOptions = Record<string, unknown> & { handler: (r: RzpResponse) => void; modal: { ondismiss: () => void } };
declare global { interface Window { Razorpay?: new (o: RzpOptions) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void } } }

function loadCheckout() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true);
    s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

async function post<T>(url: string, data?: unknown): Promise<T & { ok: boolean; error?: string }> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: data ? JSON.stringify(data) : undefined });
  try { return await r.json(); } catch { return { ok: false, error: "Something went wrong. Please try again." } as T & { ok: boolean; error?: string }; }
}

const field = "mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-[15px] outline-none transition focus:border-orange focus:shadow-[0_0_0_4px_rgba(255,90,0,.12)]";

export function BuyFlow({ status, name, price }: { status: Status; name?: string; price: number }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [stage, setStage] = useState<Status>(status);
  const [mock, setMock] = useState<string | null>(null);

  const done = () => { window.location.href = "/dashboard?welcome=1"; };

  async function pay() {
    setErr(null); setNote(null); setBusy(true);
    const o = await post<{ paid?: boolean; orderId: string; amount: number; currency: string; key: string; mock?: boolean; prefill: Record<string, string> }>("/api/pay/order");
    if (!o.ok) { setBusy(false); setErr(o.error ?? "Could not start payment."); return; }
    if (o.paid) return done();
    if (o.mock) { setBusy(false); setMock(o.orderId); return; }
    if (!(await loadCheckout()) || !window.Razorpay) { setBusy(false); setErr("Could not load Razorpay. Check your internet and try again."); return; }
    const rzp = new window.Razorpay({
      key: o.key, amount: o.amount, currency: o.currency, order_id: o.orderId,
      name: "RelyTask Editing OS", description: "Lifetime access · Setup Kit + dashboard",
      prefill: o.prefill, theme: { color: "#ff5a00" }, notes: { product: "RelyTask Editing OS" },
      handler: async (r: RzpResponse) => {
        setNote("Payment received. Unlocking your dashboard…");
        const v = await post("/api/pay/verify", r);
        if (v.ok) return done();
        setBusy(false); setNote(null);
        setErr(v.error ?? "We couldn't confirm the payment yet. It usually unlocks within a few minutes; refresh this page.");
      },
      modal: { ondismiss: () => { setBusy(false); setNote("Payment window closed. Your account is saved; pay whenever you're ready."); } },
    });
    rzp.on("payment.failed", (r) => { setBusy(false); setErr(`Payment failed: ${r.error?.description ?? "please try another method"}.`); });
    rzp.open();
  }

  async function signup(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) { setErr("Please accept the terms and the no-refund policy to continue."); return; }
    setErr(null); setBusy(true);
    const r = await post<{ status: "pending" | "paid" }>("/api/auth/signup", f);
    if (!r.ok) { setBusy(false); setErr(r.error ?? "Could not create your account."); return; }
    if (r.status === "paid") return done();
    setStage("pending");
    await pay();
  }

  const Err = err && <div role="alert" className="rounded-xl border border-[#f3c1bd] bg-[#fdeceb] px-3.5 py-2.5 text-[13.5px] text-[#a3261c]">{err}</div>;
  const Note = note && <div role="status" className="rounded-xl bg-peach px-3.5 py-2.5 text-[13.5px] text-ink/80">{note}</div>;

  if (mock) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border-2 border-dashed border-orange bg-peach/50 p-5">
          <div className="mono text-[11px] uppercase tracking-widest text-orange">Local preview · no Razorpay keys</div>
          <p className="mt-2 text-[14px] text-ink/75">On the live site Razorpay Checkout opens here. In this preview you can simulate a successful payment to test the account and dashboard unlock.</p>
          <div className="mt-4 flex gap-2">
            <button onClick={async () => { setBusy(true); const r = await post("/api/pay/dev-complete", { orderId: mock }); if (r.ok) done(); else { setBusy(false); setErr(r.error ?? "failed"); } }} disabled={busy} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">Simulate payment ✓</button>
            <button onClick={() => { setMock(null); setNote("Payment cancelled."); }} className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold">Cancel</button>
          </div>
        </div>
        {Err}
      </div>
    );
  }

  if (stage === "pending") {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="text-[13px] text-mute">Account created{name ? ` for ${name}` : ""} ✓</div>
          <div className="mt-1 text-xl font-semibold tracking-tight">One step left: pay ₹{price.toLocaleString("en-IN")}</div>
          <p className="mt-1 text-[14px] text-ink/65">Your dashboard unlocks the moment the payment goes through.</p>
          <button onClick={pay} disabled={busy} className="btn-ink mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-semibold disabled:opacity-60">{busy ? "Opening payment…" : `Pay ₹${price.toLocaleString("en-IN")} securely`}</button>
          <p className="mt-3 text-center text-[12px] text-mute">UPI · Cards · Netbanking · Wallets, through Razorpay</p>
        </div>
        {Note}{Err}
        <form action="/api/auth/logout" method="post" className="text-center text-[13px] text-mute">Not you? <button className="font-semibold text-ink underline decoration-orange underline-offset-4">Log out</button></form>
      </div>
    );
  }

  return (
    <form onSubmit={signup} className="space-y-3.5" noValidate>
      <label className="block text-[13px] font-semibold">Full name<input className={field} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your name" required /></label>
      <label className="block text-[13px] font-semibold">Mobile number <span className="font-normal text-mute">· your login ID</span>
        <div className="relative"><span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[15px] text-mute">+91</span><input className={`${field} pl-12`} inputMode="numeric" autoComplete="tel-national" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d+ ]/g, "") })} placeholder="98765 43210" required /></div>
      </label>
      <label className="block text-[13px] font-semibold">Email <span className="font-normal text-mute">· for your receipt</span><input className={field} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" required /></label>
      <label className="block text-[13px] font-semibold">Create a password <span className="font-normal text-mute">· 6+ characters</span>
        <div className="relative"><input className={`${field} pr-16`} type={show ? "text" : "password"} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="••••••" required minLength={6} />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-[12px] font-semibold text-mute hover:text-ink">{show ? "Hide" : "Show"}</button></div>
      </label>
      <label className="flex items-start gap-2.5 pt-1 text-[13px] leading-snug text-ink/70">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#ff5a00]" />
        <span>I agree to the <Link href="/terms" target="_blank" className="font-semibold text-ink underline decoration-orange underline-offset-2">Terms</Link> and understand this is a digital product with <Link href="/refund" target="_blank" className="font-semibold text-ink underline decoration-orange underline-offset-2">no refunds</Link> after purchase.</span>
      </label>
      {Note}{Err}
      <button disabled={busy} className="btn-ink flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-semibold disabled:opacity-60">{busy ? "Please wait…" : `Continue to payment · ₹${price.toLocaleString("en-IN")}`}</button>
      <p className="text-center text-[13px] text-mute">Already bought? <Link href="/login" className="font-semibold text-ink underline decoration-orange underline-offset-4">Log in</Link></p>
    </form>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setBusy(true);
    const r = await post<{ status: string }>("/api/auth/login", { phone, password });
    if (!r.ok) { setBusy(false); setErr(r.error ?? "Could not log in."); return; }
    window.location.href = r.status === "paid" ? (next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard") : "/buy";
  }
  return (
    <form onSubmit={submit} className="space-y-3.5">
      <label className="block text-[13px] font-semibold">Mobile number
        <div className="relative"><span className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-[15px] text-mute">+91</span><input className={`${field} pl-12`} inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+ ]/g, ""))} placeholder="98765 43210" autoFocus /></div>
      </label>
      <label className="block text-[13px] font-semibold">Password
        <div className="relative"><input className={`${field} pr-16`} type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-[12px] font-semibold text-mute hover:text-ink">{show ? "Hide" : "Show"}</button></div>
      </label>
      {err && <div role="alert" className="rounded-xl border border-[#f3c1bd] bg-[#fdeceb] px-3.5 py-2.5 text-[13.5px] text-[#a3261c]">{err}</div>}
      <button disabled={busy} className="btn-ink flex w-full items-center justify-center rounded-full py-4 text-base font-semibold disabled:opacity-60">{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
