"use client";

import { useEffect, useMemo, useState } from "react";
import { PromptText, SectionHead, useDash } from "./ui";

export type P = { id: string; cat: string; group: string; title: string; summary: string; prompt: string; tags: string; industry?: string; type?: string };
export type Index = { total: number; cats: { name: string; n: number }[]; industries: { slug: string; name: string; group: string }[]; prompts: P[] };

let cache: Promise<Index> | null = null;
export function usePrompts() {
  const [d, setD] = useState<Index | null>(null);
  useEffect(() => {
    cache ??= fetch("/api/member/prompts").then((r) => { if (!r.ok) throw new Error("members only"); return r; }).then((r) => r.json());
    let live = true;
    cache.then((x) => live && setD(x)).catch(() => { cache = null; });
    return () => { live = false; };
  }, []);
  return d;
}

export const CAT_ICON: Record<string, string> = {
  Workflow: "①", Hooks: "⚡", "Scripts & copy": "✎", Styles: "★", Captions: "Aa", Effects: "✦", Looks: "◐", "Music & audio": "♪",
  "Repurpose & export": "⇄", "Covers & thumbnails": "▣", "Publishing & growth": "↗", "Fix-it": "⚒", "Setup & maintenance": "⚙", Industries: "▦",
};

export function matches(p: P, terms: string[]) {
  if (!terms.length) return true;
  const hay = `${p.title} ${p.summary} ${p.tags} ${p.group} ${p.cat} ${p.prompt}`.toLowerCase();
  return terms.every((w) => hay.includes(w));
}

function score(p: P, terms: string[]) {
  const t = p.title.toLowerCase();
  return terms.reduce((s, w) => s + (t.includes(w) ? 5 : 0) + (`${p.tags} ${p.summary}`.toLowerCase().includes(w) ? 2 : 0), 0);
}

export function PromptCard({ p, open, onOpen }: { p: P; open: boolean; onOpen: () => void }) {
  const { copy } = useDash();
  return (
    <article className={`rounded-2xl border bg-white transition ${open ? "border-ink/25 shadow-[0_24px_50px_-36px_rgba(18,18,17,.45)]" : "border-line hover:border-ink/20"}`}>
      <div className="flex items-start gap-3 p-4">
        <button onClick={onOpen} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[10.5px] font-semibold text-ink/65">{CAT_ICON[p.cat]} {p.cat === "Industries" ? p.type : p.group}</span>
            <span className="mono text-[10px] text-mute">{p.id}</span>
          </div>
          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug tracking-tight">{p.title}</h3>
          {p.summary && !open && <p className="mt-0.5 line-clamp-1 text-[12.5px] text-mute">{p.summary}</p>}
        </button>
        <button onClick={() => copy(p.title, p.prompt)} className="shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-orange">Copy</button>
      </div>
      <div className="px-4 pb-4">
        {open ? <div className="rounded-xl bg-paper/70 p-3.5"><PromptText text={p.prompt} /></div> : <button onClick={onOpen} className="block w-full text-left"><PromptText text={p.prompt} clamp /></button>}
        {open && <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-mute"><span className="rounded bg-peach px-1 font-semibold text-orange">{"{{ORANGE}}"}</span> fills from your brand details · <span className="rounded bg-paper-2 px-1 font-medium text-ink">[grey]</span> you edit before sending</div>}
      </div>
    </article>
  );
}

const PAGE = 24;

export function PromptLibrary({ initialCat = "All", initialQ = "" }: { initialCat?: string; initialQ?: string }) {
  const d = usePrompts();
  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState(initialQ);
  const [ind, setInd] = useState("all");
  const [type, setType] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [n, setN] = useState(PAGE);
  useEffect(() => { setCat(initialCat); setQ(initialQ); setN(PAGE); }, [initialCat, initialQ]);
  useEffect(() => setN(PAGE), [cat, q, ind, type]);

  const terms = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const list = useMemo(() => {
    if (!d) return [];
    const r = d.prompts.filter((p) => (cat === "All" || p.cat === cat) && (cat !== "Industries" || ((ind === "all" || p.industry === ind) && (type === "all" || p.type === type))) && matches(p, terms));
    return terms.length ? r.map((p) => [score(p, terms), p] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1]) : r;
  }, [d, cat, ind, type, terms]);
  const groups = useMemo(() => (d ? Array.from(new Set(d.industries.map((i) => i.group))) : []), [d]);
  const types = ["Hook reel", "Sales ad", "Testimonial", "Behind the scenes", "Tip / education", "Festival post"];

  return (
    <div className="space-y-5">
      <SectionHead kicker="Prompt library" title={<>{d ? d.total : "970+"} prompts. <span className="text-orange">Copy, paste, edit.</span></>} sub="Every step of an edit, 50 hooks, 12 styles, 600 industry briefs, fixes, music, covers and setup. Fill your brand details once and every prompt you copy fills itself in." />

      <div className="sticky top-[65px] z-20 -mx-1 space-y-2.5 bg-paper/90 px-1 py-3 backdrop-blur">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute">⌕</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search prompts… try “bakery festival”, “hook price”, “captions hindi”, “music too loud”" className="w-full rounded-full border border-line bg-white py-3 pl-10 pr-24 text-[15px] outline-none transition focus:border-orange focus:shadow-[0_0_0_4px_rgba(255,90,0,.12)]" />
          <span className="mono absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-mute">{list.length} found</span>
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {[{ name: "All", n: d?.total ?? 0 }, ...(d?.cats ?? [])].map((c) => (
            <button key={c.name} onClick={() => setCat(c.name)} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition ${cat === c.name ? "bg-ink text-white" : "border border-line bg-white text-ink/70 hover:border-ink/25"}`}>
              {c.name !== "All" && <span className="opacity-70">{CAT_ICON[c.name]}</span>}{c.name}<span className="mono text-[10.5px] opacity-50">{c.n}</span>
            </button>
          ))}
        </div>
        {cat === "Industries" && d && (
          <div className="flex flex-wrap gap-2">
            <select value={ind} onChange={(e) => setInd(e.target.value)} className="rounded-full border border-line bg-white px-3 py-2 text-[13px] outline-none focus:border-orange">
              <option value="all">All 100 industries</option>
              {groups.map((g) => <optgroup key={g} label={g}>{d.industries.filter((i) => i.group === g).map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</optgroup>)}
            </select>
            <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-full border border-line bg-white px-3 py-2 text-[13px] outline-none focus:border-orange">
              <option value="all">All 6 video types</option>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
        )}
      </div>

      {!d && <div className="grid gap-3 md:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-paper-2" />)}</div>}
      {d && list.length === 0 && (
        <div className="rounded-3xl border border-dashed border-line p-10 text-center"><div className="text-lg font-semibold">No prompt matches “{q}”.</div><p className="mt-1 text-sm text-mute">Try fewer words, or search inside All. You can also just describe the edit to Claude in your own words.</p><button onClick={() => { setQ(""); setCat("All"); }} className="mt-4 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">Clear search</button></div>
      )}
      <div className="grid items-start gap-3 md:grid-cols-2">
        {list.slice(0, n).map((p) => <PromptCard key={p.id} p={p} open={open === p.id} onOpen={() => setOpen(open === p.id ? null : p.id)} />)}
      </div>
      {list.length > n && <div className="text-center"><button onClick={() => setN(n + PAGE * 2)} className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold hover:border-ink/30">Show more <span className="mono text-mute">({list.length - n} left)</span></button></div>}
    </div>
  );
}
