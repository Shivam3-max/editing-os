"use client";

import { useEffect, useState } from "react";
import { CopyBlock, useLocal } from "./ui";
import { FOLDERS, KIT_SIZE, KIT_URL, NEEDS, STEPS, type Step } from "./content";

type OS = "mac" | "win";

function detectOS(): OS {
  if (typeof navigator === "undefined") return "mac";
  return /Win/i.test(navigator.userAgent) ? "win" : "mac";
}

function AppleIcon() {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.65ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28Z" /></svg>;
}
function WinIcon() {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><path d="M3 5.5 10.4 4.5v7H3zm0 13 7.4 1v-7H3zm8.4 1.2L21 21v-8.5h-9.6zm0-15.4v7.2H21V3z" /></svg>;
}

function DownloadCard({ os, current }: { os: OS; current: boolean }) {
  return (
    <a href={KIT_URL} download className={`group flex items-center gap-4 rounded-2xl border p-4 transition ${current ? "border-orange bg-orange text-white shadow-[0_20px_40px_-20px_rgba(255,90,0,.7)]" : "border-line bg-white hover:border-ink/30"}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${current ? "bg-white/15" : "bg-paper-2"}`}>{os === "mac" ? <AppleIcon /> : <WinIcon />}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">Download for {os === "mac" ? "Mac" : "Windows"}</span>
        <span className={`block text-[12px] ${current ? "text-white/75" : "text-mute"}`}>{os === "mac" ? "Apple Silicon (M1–M4) & Intel · macOS 13+" : "Windows 10 & 11 · 64-bit"}</span>
      </span>
      <span className={`mono shrink-0 text-[11px] ${current ? "text-white/80" : "text-mute"}`}>.zip · {KIT_SIZE}</span>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition group-hover:translate-y-0.5 ${current ? "bg-white text-orange" : "bg-ink text-white"}`}>↓</span>
    </a>
  );
}

function StepCard({ s, n, os, done, toggle, open, setOpen }: { s: Step; n: number; os: OS; done: boolean; toggle: () => void; open: boolean; setOpen: () => void }) {
  const body = s.both ?? (os === "mac" ? s.mac : s.win)!;
  return (
    <li id={`step-${s.id}`} className={`scroll-mt-[130px] overflow-hidden rounded-3xl border bg-white transition ${open ? "border-ink/20 shadow-[0_30px_60px_-40px_rgba(18,18,17,.4)]" : "border-line"}`}>
      <div className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
        <button onClick={toggle} aria-label={done ? `Mark step ${n} not done` : `Mark step ${n} done`} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition ${done ? "border-[#16a34a] bg-[#16a34a] text-white" : "border-ink/20 text-ink/60 hover:border-orange hover:text-orange"}`}>{done ? "✓" : n}</button>
        <button onClick={setOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="min-w-0 flex-1">
            <span className={`block text-[16px] font-semibold tracking-tight ${done ? "text-ink/45 line-through decoration-[#16a34a]/60" : ""}`}>{s.title}</span>
            {!open && <span className="block truncate text-[12.5px] text-mute">{s.why}</span>}
          </span>
          <span className="mono hidden shrink-0 rounded-full bg-paper-2 px-2 py-0.5 text-[10.5px] text-ink/60 sm:block">{s.time}</span>
          <span className={`shrink-0 text-mute transition ${open ? "rotate-180" : ""}`}>⌄</span>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-paper/60 p-4 sm:p-6">
          <p className="max-w-2xl text-[14px] leading-relaxed text-ink/70">{s.why}</p>
          {!s.both && <div className="mono mt-3 inline-flex rounded-full bg-ink px-2.5 py-0.5 text-[10.5px] text-white">{os === "mac" ? "Mac steps" : "Windows steps"}</div>}
          <ol className="mt-4 space-y-2.5">
            {body.do.map((d, i) => (
              <li key={i} className="flex gap-3 text-[14.5px] leading-relaxed"><span className="mono mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[11px] font-semibold shadow-sm">{i + 1}</span><span>{d}</span></li>
            ))}
          </ol>
          {body.blocks && <div className="mt-5 space-y-3">{body.blocks.map((b) => <CopyBlock key={b.label} label={b.label} text={b.text} where={b.where} mono={b.mono} dark={b.mono} />)}</div>}
          {s.id === "folders" && <FolderMap />}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 pl-4">
            <span className="text-[13px] text-ink/70"><b className="text-ink">Done when:</b> {s.done}</span>
            <button onClick={toggle} className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${done ? "bg-paper-2 text-ink/70" : "bg-ink text-white hover:bg-orange"}`}>{done ? "Undo" : "Mark done & continue →"}</button>
          </div>
        </div>
      )}
    </li>
  );
}

export function FolderMap() {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white">
      <div className="mono flex items-center gap-2 border-b border-line bg-paper-2/60 px-4 py-2 text-[12px]"><span>📁</span>Video-Editor</div>
      <ul className="divide-y divide-line">
        {FOLDERS.map(([name, what, more], i) => (
          <li key={name} className="grid grid-cols-[minmax(0,150px)_1fr] items-start gap-3 px-4 py-2.5 sm:grid-cols-[170px_200px_1fr]">
            <span className="mono flex items-center gap-1.5 text-[12.5px] font-semibold"><span className="text-mute">{i === FOLDERS.length - 1 ? "└" : "├"}</span>{name.includes(".") ? "📄" : "📁"} {name}</span>
            <span className={`text-[13px] font-semibold ${["RAW", "EXPORT", "REFERENCE"].includes(name) ? "text-orange" : ""}`}>{what}</span>
            <span className="col-span-2 text-[12.5px] leading-snug text-mute sm:col-span-1">{more}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Onboarding({ go }: { go: (h: string) => void }) {
  const [os, setOS] = useState<OS>("mac");
  const [done, setDone] = useLocal<Record<string, boolean>>("eos.steps", {});
  const [open, setOpen] = useState<string>("claude");
  useEffect(() => setOS(detectOS()), []);
  const count = STEPS.filter((s) => done[s.id]).length;
  const pct = Math.round((count / STEPS.length) * 100);
  const toggle = (id: string) => {
    const now = !done[id];
    setDone({ ...done, [id]: now });
    if (now) {
      const next = STEPS.find((s, i) => i > STEPS.findIndex((x) => x.id === id) && !done[s.id]);
      if (next) { setOpen(next.id); setTimeout(() => document.getElementById(`step-${next.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }
    }
  };

  return (
    <div className="space-y-8">
      {/* install hero */}
      <section className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange/30 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <div className="mono text-[11px] uppercase tracking-[.22em] text-white/50">Step 0 · Start here</div>
            <h1 className="mt-3 text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-[1.05] tracking-tight">Install the Setup Kit.<br /><span className="text-orange">Then just talk to Claude.</span></h1>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/65">One download for every computer. It holds the Mac and Windows installers, 50 skills, 4 agents and 158 sounds. Follow the 8 steps below; each has the exact thing to copy and where to paste it.</p>
            <div className="mt-5 flex flex-wrap gap-2 text-[12px]">
              {["One-time setup", "30–45 min", "No coding"].map((x) => <span key={x} className="rounded-full border border-white/15 px-3 py-1 text-white/75">{x}</span>)}
            </div>
          </div>
          <div className="space-y-3 text-ink">
            <DownloadCard os={os} current />
            <DownloadCard os={os === "mac" ? "win" : "mac"} current={false} />
            <p className="px-1 text-[11.5px] leading-relaxed text-white/45">Same kit for both: it detects your computer. Linux isn&apos;t supported yet. Your download is for your own use; please don&apos;t share it.</p>
          </div>
        </div>
      </section>

      {/* before you start */}
      <section>
        <h2 className="text-lg font-semibold tracking-tight">Before you start</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {NEEDS.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line bg-white p-4"><div className="flex items-center gap-2 text-[14px] font-semibold"><span className="grid h-5 w-5 place-items-center rounded-full bg-peach text-[11px] text-orange">✓</span>{t}</div><p className="mt-1.5 text-[12.5px] leading-snug text-mute">{d}</p></div>
          ))}
        </div>
      </section>

      {/* steps */}
      <section>
        <div className="sticky top-[65px] z-20 -mx-1 flex flex-wrap items-center justify-between gap-3 bg-paper/90 px-1 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold tracking-tight">Setup steps</h2>
            <span className="mono text-[12px] text-mute">{count}/{STEPS.length} done</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden h-2 w-40 overflow-hidden rounded-full bg-paper-2 sm:block"><div className="h-full rounded-full bg-orange transition-all duration-500" style={{ width: `${pct}%` }} /></div>
            <div className="flex rounded-full border border-line bg-white p-1 text-[12px] font-semibold">
              {(["mac", "win"] as OS[]).map((o) => <button key={o} onClick={() => setOS(o)} className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${os === o ? "bg-ink text-white" : "text-ink/60"}`}>{o === "mac" ? <AppleIcon /> : <WinIcon />}{o === "mac" ? "Mac" : "Windows"}</button>)}
            </div>
          </div>
        </div>
        <ol className="mt-2 space-y-3">
          {STEPS.map((s, i) => <StepCard key={s.id} s={s} n={i + 1} os={os} done={!!done[s.id]} toggle={() => toggle(s.id)} open={open === s.id} setOpen={() => setOpen(open === s.id ? "" : s.id)} />)}
        </ol>
        {count === STEPS.length ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-orange p-6 text-white">
            <div><div className="text-xl font-semibold">You&apos;re set up. 🎉</div><p className="text-white/80">Next: teach it your style, pick looks from the libraries, and start batching.</p></div>
            <button onClick={() => go("#next")} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink">See next steps →</button>
          </div>
        ) : (
          <p className="mt-4 text-center text-[13px] text-mute">Stuck on a step? <button onClick={() => go("#help")} className="font-semibold text-ink underline decoration-orange underline-offset-4">Open help & troubleshooting</button></p>
        )}
      </section>
    </div>
  );
}
