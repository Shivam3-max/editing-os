"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/* ---------- persisted state ---------- */
export function useLocal<T>(key: string, init: T) {
  const [v, setV] = useState<T>(init);
  useEffect(() => {
    const load = () => { try { const raw = localStorage.getItem(key); if (raw) setV(JSON.parse(raw)); } catch {} };
    load();
    const on = (e: Event) => { if ((e as CustomEvent).detail === key) load(); };
    window.addEventListener("eos-local", on);
    return () => window.removeEventListener("eos-local", on);
  }, [key]);
  const set = useCallback((x: T) => {
    setV(x);
    try { localStorage.setItem(key, JSON.stringify(x)); } catch {}
    window.dispatchEvent(new CustomEvent("eos-local", { detail: key }));
  }, [key]);
  return [v, set] as const;
}

/* ---------- brand details that fill {{PLACEHOLDERS}} ---------- */
export const FIELDS: { k: string; label: string; hint: string }[] = [
  { k: "BRAND", label: "Brand name", hint: "Sunrise Bakery" },
  { k: "PRODUCT", label: "Product / service", hint: "eggless cakes" },
  { k: "AUDIENCE", label: "Audience", hint: "families planning birthdays" },
  { k: "CITY", label: "City", hint: "Chandigarh" },
  { k: "LANGUAGE", label: "Spoken language", hint: "Hinglish" },
  { k: "OFFER", label: "Offer", hint: "free delivery this week" },
  { k: "CTA", label: "Call to action", hint: "DM ‘CAKE’ to order" },
  { k: "DURATION", label: "Video length", hint: "30-second" },
  { k: "FOOTAGE", label: "Footage file(s)", hint: "talking-head.mp4, cake-shots.mp4" },
];
type Brand = Record<string, string>;

type Ctx = { brand: Brand; setBrand: (b: Brand) => void; copy: (label: string, text: string) => void; fill: (t: string) => string };
const C = createContext<Ctx | null>(null);
export const useDash = () => useContext(C)!;

export function DashProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useLocal<Brand>("eos.brand", {});
  const [toast, setToast] = useState<{ label: string; filled: number } | null>(null);
  const fill = useCallback((t: string) => t.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => (brand[k]?.trim() ? brand[k].trim() : m)), [brand]);
  const copy = useCallback((label: string, text: string) => {
    const out = fill(text);
    const filled = (text.match(/\{\{[A-Z]+\}\}/g)?.length ?? 0) - (out.match(/\{\{[A-Z]+\}\}/g)?.length ?? 0);
    navigator.clipboard?.writeText(out).catch(() => {});
    setToast({ label, filled });
    window.clearTimeout((window as unknown as { __t?: number }).__t);
    (window as unknown as { __t?: number }).__t = window.setTimeout(() => setToast(null), 2200);
  }, [fill]);
  return (
    <C.Provider value={{ brand, setBrand, copy, fill }}>
      {children}
      <div role="status" className={`pointer-events-none fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-sm text-white shadow-2xl transition ${toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
        ✓ Copied <b className="text-orange">{toast?.label}</b>{toast && toast.filled > 0 && <span className="text-white/60"> · {toast.filled} brand field{toast.filled > 1 ? "s" : ""} filled in</span>}. Paste it into Claude.
      </div>
    </C.Provider>
  );
}

/* ---------- prompt text with highlighted placeholders ---------- */
export function PromptText({ text, clamp }: { text: string; clamp?: boolean }) {
  const { brand } = useDash();
  const parts = text.split(/(\{\{[A-Z]+\}\}|\[[^\]]{2,40}\])/g);
  return (
    <p className={`whitespace-pre-line text-[13.5px] leading-relaxed text-ink/80 ${clamp ? "line-clamp-3" : ""}`}>
      {parts.map((p, i) => {
        const m = p.match(/^\{\{([A-Z]+)\}\}$/);
        if (m) return brand[m[1]]?.trim()
          ? <span key={i} className="rounded bg-[#e3f6e8] px-1 font-semibold text-[#15803d]">{brand[m[1]]}</span>
          : <span key={i} className="rounded bg-peach px-1 font-semibold text-orange">{p}</span>;
        if (/^\[[^\]]+\]$/.test(p)) return <span key={i} className="rounded bg-paper-2 px-1 font-medium text-ink">{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </p>
  );
}

/* ---------- copy box for commands and prompts ---------- */
export function CopyBlock({ label, text, where, mono = false, dark = false }: { label: string; text: string; where?: string; mono?: boolean; dark?: boolean }) {
  const { copy } = useDash();
  const [done, setDone] = useState(false);
  return (
    <div className={`overflow-hidden rounded-2xl border ${dark ? "border-ink bg-ink text-white" : "border-line bg-white"}`}>
      <div className={`flex items-center justify-between gap-3 border-b px-4 py-2 ${dark ? "border-white/10" : "border-line bg-paper-2/50"}`}>
        <div className="flex min-w-0 items-center gap-2 text-[12px]">
          {where && <span className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${dark ? "bg-white/10 text-white" : "bg-ink text-white"}`}>Paste in: {where}</span>}
          <span className={`truncate ${dark ? "text-white/60" : "text-mute"}`}>{label}</span>
        </div>
        <button onClick={() => { copy(label, text); setDone(true); setTimeout(() => setDone(false), 1600); }} className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold transition ${done ? "bg-[#16a34a] text-white" : "bg-orange text-white hover:brightness-110"}`}>{done ? "✓ Copied" : "Copy"}</button>
      </div>
      <div className="px-4 py-3">{mono ? <pre className={`mono overflow-x-auto whitespace-pre-wrap text-[12.5px] leading-relaxed ${dark ? "text-[#ffd2b8]" : "text-ink"}`}>{text}</pre> : <PromptText text={text} />}</div>
    </div>
  );
}

export function Pill({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" | "orange" | "green" }) {
  const c = { light: "bg-paper-2 text-ink/70", dark: "bg-ink text-white", orange: "bg-peach text-orange", green: "bg-[#e3f6e8] text-[#15803d]" }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${c}`}>{children}</span>;
}

export function SectionHead({ kicker, title, sub, right }: { kicker: string; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        <div className="mono text-[11px] uppercase tracking-[.22em] text-mute">{kicker}</div>
        <h1 className="mt-2 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-tight tracking-tight">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink/65">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
