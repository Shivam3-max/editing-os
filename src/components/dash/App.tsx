"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LIB_COUNTS, LiveLibrary, type Tab } from "@/components/library";
import { DashProvider, FIELDS, SectionHead, useDash, useLocal } from "./ui";
import { KIT_URL, STEPS } from "./content";
import { Onboarding } from "./Onboarding";
import { PromptLibrary, usePrompts } from "./Prompts";
import { AudioGuide, BrandForm, Help, NextSteps } from "./Pages";
import { Palette } from "./Palette";

export type MemberInfo = { name: string; phone: string; admin: boolean; paid?: boolean };
type Item = { hash: string; label: string; icon: string; n?: number | string; hint: string };
type Group = { title: string; items: Item[] };

function useHash() {
  const [h, setH] = useState("#start");
  useEffect(() => {
    const read = () => setH(window.location.hash || "#start");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = useCallback((x: string) => {
    if (window.location.hash !== x) window.location.hash = x; else setH(x);
    document.getElementById("dash-main")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);
  return [h, go] as const;
}

const LIB_TABS: Tab[] = ["captions", "effects", "looks", "sounds"];
const LIB_COPY: Record<Tab, [string, string]> = {
  captions: ["Caption styles", "Tap a style to see it move. “Use this” copies a precise prompt with sizes, timing and safe zones."],
  effects: ["Effects & motion graphics", "Zooms, transitions, callouts, data, 3D and texture. Preview it, then copy the prompt."],
  looks: ["Colour looks", "Grades for every mood. Compare on the clean chart or on real footage."],
  sounds: ["Sound library", "158 royalty-free sounds and loops, installed in your workspace's public/sfx. Play, then copy the code."],
};

function Shell({ member }: { member: MemberInfo }) {
  const [hash, go] = useHash();
  const [pal, setPal] = useState(false);
  const [menu, setMenu] = useState(false);
  const [welcome, setWelcome] = useState(false);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("welcome")) { setWelcome(true); window.history.replaceState(null, "", window.location.pathname + window.location.hash); } }, []);
  const [steps] = useLocal<Record<string, boolean>>("eos.steps", {});
  const { brand, copy } = useDash();
  const d = usePrompts();
  const total = d?.total ?? 974;
  const cat = (n: string) => d?.cats.find((c) => c.name === n)?.n;
  const stepsDone = STEPS.filter((s) => steps[s.id]).length;
  const brandFilled = FIELDS.filter((f) => brand[f.k]?.trim()).length;

  const groups: Group[] = [
    { title: "Get started", items: [
      { hash: "#start", label: "Start here", icon: "▶", n: `${stepsDone}/${STEPS.length}`, hint: "Download the kit, install, onboarding steps" },
      { hash: "#next", label: "Next steps", icon: "→", hint: "Style learning, batching, agents, plugins, updates" },
      { hash: "#brand", label: "My brand details", icon: "◎", n: `${brandFilled}/${FIELDS.length}`, hint: "Fill once, prompts fill themselves" },
    ] },
    { title: "Libraries", items: [
      { hash: "#captions", label: "Captions", icon: "Aa", n: LIB_COUNTS.captions, hint: "Caption styles with live previews" },
      { hash: "#effects", label: "Effects", icon: "✦", n: LIB_COUNTS.effects, hint: "Zooms, transitions, callouts, 3D" },
      { hash: "#looks", label: "Looks", icon: "◐", n: LIB_COUNTS.looks, hint: "Colour grades" },
      { hash: "#sounds", label: "Sounds", icon: "♪", n: LIB_COUNTS.sounds, hint: "SFX, beat loops, ambience" },
    ] },
    { title: "Prompts", items: [
      { hash: "#prompts", label: "All prompts", icon: "⌘", n: total, hint: "Every prompt, searchable" },
      { hash: "#prompts/Hooks", label: "Hooks", icon: "⚡", n: cat("Hooks"), hint: "50 hook patterns for the first 3 seconds" },
      { hash: "#prompts/Styles", label: "Signature styles", icon: "★", n: cat("Styles"), hint: "Kinetic, cinematic, documentary and more" },
      { hash: "#prompts/Industries", label: "Industries", icon: "▦", n: cat("Industries"), hint: "100 industries × 6 video types" },
      { hash: "#prompts/Fix-it", label: "Fix-it", icon: "⚒", n: cat("Fix-it"), hint: "Fix captions, audio, colour, exports" },
    ] },
    { title: "Guides", items: [
      { hash: "#audio", label: "Trending audio", icon: "↗", hint: "Use trending songs without getting muted" },
      { hash: "#help", label: "Help", icon: "?", hint: "Troubleshooting and fixes" },
    ] },
  ];
  const all = groups.flatMap((g) => g.items);
  const [base, sub] = hash.slice(1).split("/");
  const active = all.find((x) => x.hash === hash) ?? all.find((x) => x.hash === `#${base}`) ?? all[0];

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal((x) => !x); }
      else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); setPal(true); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => setMenu(false), [hash]);

  let page: ReactNode;
  if (base === "next") page = <NextSteps go={go} />;
  else if (base === "brand") page = <BrandForm />;
  else if (base === "audio") page = <AudioGuide go={go} />;
  else if (base === "help") page = <Help />;
  else if (base === "prompts") page = <PromptLibrary initialCat={sub ? decodeURIComponent(sub) : "All"} />;
  else if ((LIB_TABS as string[]).includes(base)) {
    const t = base as Tab;
    page = (
      <div className="space-y-5">
        <SectionHead kicker={`Library · ${LIB_COUNTS[t]} items`} title={LIB_COPY[t][0]} sub={LIB_COPY[t][1]}
          right={<div className="flex rounded-full border border-line bg-white p-1 text-[12px] font-semibold">{LIB_TABS.map((x) => <button key={x} onClick={() => go(`#${x}`)} className={`rounded-full px-3 py-1 capitalize transition ${x === t ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}>{x}</button>)}</div>} />
        <LiveLibrary compact={false} bare tab={t} onTab={(x) => go(`#${x}`)} onCopied={(code, text) => copy(code, text)} />
      </div>
    );
  } else page = <Onboarding go={go} />;

  const Nav = (
    <nav className="space-y-5">
      {groups.map((g) => (
        <div key={g.title}>
          <div className="mono px-3 pb-1.5 text-[10px] uppercase tracking-[.2em] text-mute">{g.title}</div>
          <ul className="space-y-0.5">
            {g.items.map((x) => {
              const on = x === active;
              return (
                <li key={x.hash}>
                  <a href={x.hash} onClick={(e) => { e.preventDefault(); go(x.hash); }} className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] transition ${on ? "bg-ink text-white" : "text-ink/75 hover:bg-paper-2"}`}>
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-[11px] ${on ? "bg-orange text-white" : "bg-paper-2"}`}>{x.icon}</span>
                    <span className="flex-1 truncate font-medium">{x.label}</span>
                    {x.n !== undefined && <span className={`mono text-[10.5px] ${on ? "text-white/60" : "text-mute"}`}>{x.n}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[250px_1fr]">
      {/* sidebar */}
      <aside className="hidden border-r border-line bg-white/60 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <a href="/" className="flex items-center gap-2.5 px-5 pb-4 pt-5">
          <Image src="/brand/relytask-logo-light.png" alt="RelyTask" width={600} height={136} className="h-6 w-auto" />
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-semibold text-white">Editing OS</span>
        </a>
        <div className="flex-1 overflow-y-auto px-2.5 pb-4">{Nav}</div>
        <div className="border-t border-line p-3">
          <a href={KIT_URL} download className="flex items-center justify-between rounded-xl bg-paper-2 px-3 py-2.5 text-[12.5px] font-semibold hover:bg-line">Setup Kit (Mac & Windows)<span>↓</span></a>
        </div>
      </aside>

      <div className="min-w-0">
        {/* top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-paper/85 px-4 py-3 backdrop-blur sm:px-6">
          <button onClick={() => setMenu(!menu)} aria-label="Open menu" className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-white lg:hidden">☰</button>
          <a href="/" className="flex items-center gap-2 lg:hidden"><Image src="/brand/relytask-logo-light.png" alt="RelyTask" width={600} height={136} className="h-5 w-auto" /></a>
          <button onClick={() => setPal(true)} className="ml-auto flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-white px-4 text-left text-[13.5px] text-mute transition hover:border-ink/25 sm:max-w-md lg:ml-0">
            <span>⌕</span><span className="flex-1 truncate">Search {total} prompts, {LIB_COUNTS.sounds} sounds, styles…</span><kbd className="mono hidden rounded-md border border-line px-1.5 text-[10px] sm:block">⌘K</kbd>
          </button>
          <div className="ml-auto hidden items-center gap-2 text-[12px] text-mute xl:flex">
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-line">Setup <b className="text-ink">{stepsDone}/{STEPS.length}</b></span>
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-line">Brand <b className="text-ink">{brandFilled}/{FIELDS.length}</b></span>
          </div>
          <Account member={member} />
        </header>

        {menu && (
          <div className="fixed inset-0 z-40 bg-ink/30 lg:hidden" onClick={() => setMenu(false)}>
            <div className="h-full w-[82%] max-w-[300px] overflow-y-auto bg-paper p-3 pt-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>{Nav}
              <a href={KIT_URL} download className="mt-5 flex items-center justify-between rounded-xl bg-ink px-3 py-3 text-[13px] font-semibold text-white">Download Setup Kit<span>↓</span></a>
            </div>
          </div>
        )}

        <main id="dash-main" className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8">
          {welcome && <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-[#e3f6e8] px-5 py-4 text-[#14532d]"><div><b>Welcome, {member.name.split(" ")[0]}!{member.paid ? " Payment received. 🎉" : ""}</b><div className="text-[13.5px] opacity-80">Your dashboard is unlocked for life. Log in any time with {member.phone} and your password. Start with step 1 below.</div></div><button onClick={() => setWelcome(false)} aria-label="Dismiss" className="text-lg opacity-60 hover:opacity-100">✕</button></div>}
          {page}
        </main>
        <footer className="mx-auto max-w-[1180px] px-6 pb-10 text-[11.5px] text-mute">RelyTask Editing OS · Members&apos; dashboard · Built for Claude. Not affiliated with Anthropic.</footer>
      </div>

      <Palette open={pal} onClose={() => setPal(false)} go={go} nav={all.map((x) => ({ label: x.label, hash: x.hash, hint: x.hint }))} />
    </div>
  );
}

function Account({ member }: { member: MemberInfo }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 ring-1 ring-line hover:ring-ink/25" aria-label="Account menu">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-orange text-[13px] font-bold text-white">{member.name.trim()[0]?.toUpperCase() ?? "R"}</span>
        <span className="hidden max-w-[120px] truncate text-[13px] font-semibold sm:block">{member.name.split(" ")[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-line bg-white shadow-2xl" onMouseLeave={() => setOpen(false)}>
          <div className="border-b border-line px-4 py-3"><div className="truncate text-[14px] font-semibold">{member.name}</div><div className="mono text-[11.5px] text-mute">{member.phone} · lifetime access</div></div>
          {member.admin && <a href="/admin" className="block px-4 py-2.5 text-[13.5px] hover:bg-paper-2">Admin: members & payments</a>}
          <a href="https://wa.me/919805700090" target="_blank" rel="noopener noreferrer" className="block px-4 py-2.5 text-[13.5px] hover:bg-paper-2">WhatsApp support</a>
          <form action="/api/auth/logout" method="post"><button className="w-full px-4 py-2.5 text-left text-[13.5px] text-[#a3261c] hover:bg-paper-2">Log out</button></form>
        </div>
      )}
    </div>
  );
}

export default function DashApp({ member }: { member: MemberInfo }) {
  return <DashProvider><Shell member={member} /></DashProvider>;
}
