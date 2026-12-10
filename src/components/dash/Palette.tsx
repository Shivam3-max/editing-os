"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import soundsData from "@/lib/sounds.json";
import { useDash } from "./ui";
import { CAT_ICON, matches, usePrompts } from "./Prompts";

type Nav = { label: string; hash: string; hint: string };
type Row = { kind: "nav"; nav: Nav } | { kind: "prompt"; id: string; title: string; sub: string; icon: string; text: string } | { kind: "sound"; id: string; title: string; sub: string; code: string };

const sounds = soundsData as { id: string; cat: string; use: string; tags?: string; code: string }[];

export function Palette({ open, onClose, nav, go }: { open: boolean; onClose: () => void; nav: Nav[]; go: (h: string) => void }) {
  const d = usePrompts();
  const { copy } = useDash();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => input.current?.focus(), 20); } }, [open]);

  const rows = useMemo<Row[]>(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const navRows: Row[] = nav.filter((n) => terms.every((w) => `${n.label} ${n.hint}`.toLowerCase().includes(w))).slice(0, terms.length ? 4 : 8).map((n) => ({ kind: "nav", nav: n }));
    if (!terms.length) return navRows;
    const pr: Row[] = (d?.prompts ?? []).filter((p) => matches(p, terms))
      .map((p) => [terms.reduce((s, w) => s + (p.title.toLowerCase().includes(w) ? 3 : 0), 0), p] as const)
      .sort((a, b) => b[0] - a[0]).slice(0, 9)
      .map(([, p]) => ({ kind: "prompt", id: p.id, title: p.title, sub: p.cat === "Industries" ? `Industries · ${p.type}` : p.group === p.cat ? p.cat : `${p.cat} · ${p.group}`, icon: CAT_ICON[p.cat] ?? "•", text: p.prompt }));
    const sr: Row[] = sounds.filter((s) => terms.every((w) => `${s.id} ${s.use} ${s.tags ?? ""} ${s.cat}`.toLowerCase().includes(w))).slice(0, 4)
      .map((s) => ({ kind: "sound", id: s.id, title: s.id.replace(/-/g, " "), sub: `${s.cat} · ${s.use}`, code: s.code }));
    return [...navRows, ...pr, ...sr];
  }, [q, d, nav]);

  const run = (r: Row) => {
    if (r.kind === "nav") go(r.nav.hash);
    else if (r.kind === "prompt") copy(r.title, r.text);
    else { copy(r.code, `Use ${r.code} from my SFX library (public/sfx/${r.id}.wav).`); }
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] grid items-start justify-items-center bg-ink/40 p-3 pt-[10vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-white shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-5">
          <span className="text-lg text-mute">⌕</span>
          <input ref={input} autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(rows.length - 1, x + 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
              else if (e.key === "Enter" && rows[i]) run(rows[i]);
              else if (e.key === "Escape") onClose();
            }}
            placeholder="Search everything: prompts, captions, effects, sounds, help…" className="h-14 flex-1 bg-transparent text-[16px] outline-none" />
          <kbd className="mono rounded-md border border-line px-1.5 py-0.5 text-[10px] text-mute">esc</kbd>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto p-2">
          {rows.length === 0 && <li className="p-6 text-center text-sm text-mute">{d ? `Nothing matches “${q}”. Try one word.` : "Loading the library…"}</li>}
          {rows.map((r, k) => {
            const on = k === i;
            const head = k === 0 || rows[k - 1].kind !== r.kind;
            const label = r.kind === "nav" ? "Go to" : r.kind === "prompt" ? "Prompts · Enter copies" : "Sounds · Enter copies the code";
            return (
              <li key={r.kind === "nav" ? r.nav.hash : r.id}>
                {head && <div className="mono px-3 pb-1 pt-2.5 text-[10px] uppercase tracking-[.18em] text-mute">{label}</div>}
                <button onMouseEnter={() => setI(k)} onClick={() => run(r)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${on ? "bg-paper-2" : ""}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[12px] ${on ? "bg-orange text-white" : "bg-paper-2 text-ink/70"}`}>{r.kind === "nav" ? "→" : r.kind === "prompt" ? r.icon : "♪"}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{r.kind === "nav" ? r.nav.label : r.title}</span><span className="block truncate text-[12px] text-mute">{r.kind === "nav" ? r.nav.hint : r.sub}</span></span>
                  {on && <span className="mono shrink-0 text-[10.5px] text-mute">{r.kind === "nav" ? "open ↵" : "copy ↵"}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between border-t border-line bg-paper-2/50 px-4 py-2 text-[11px] text-mute"><span>↑↓ to move · ↵ to {rows[i]?.kind === "nav" ? "open" : "copy"}</span><span>{d ? `${d.total} prompts · ${sounds.length} sounds` : ""}</span></div>
      </div>
    </div>
  );
}
