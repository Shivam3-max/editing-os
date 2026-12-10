"use client";

import { useState } from "react";
import { CopyBlock, FIELDS, SectionHead, useDash } from "./ui";
import { AUDIO_STEPS, FREE_MUSIC, HELP, NEXT } from "./content";
import { FolderMap } from "./Onboarding";

export function NextSteps({ go }: { go: (h: string) => void }) {
  return (
    <div className="space-y-6">
      <SectionHead kicker="After setup" title={<>Next steps. <span className="text-orange">From one reel to 10–15 a day.</span></>} sub="Do these in any order. Each one makes Claude faster or closer to your taste." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {NEXT.map((x, i) => (
          <section key={x.id} className="rounded-3xl border border-line bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="mono grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[12px] font-semibold">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="flex-1 text-[17px] font-semibold tracking-tight">{x.title}</h2>
              <span className="rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-semibold text-orange">{x.tag}</span>
            </div>
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink/70">{x.body}</p>
            {x.blocks && <div className="mt-4 space-y-2.5">{x.blocks.map((b) => <CopyBlock key={b.label} label={b.label} text={b.text} where={b.where} />)}</div>}
            {x.link && <button onClick={() => go(x.link!.href)} className="mt-4 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white hover:bg-orange">{x.link.label} →</button>}
          </section>
        ))}
      </div>
      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-[17px] font-semibold tracking-tight">Your folders, for reference</h2>
        <FolderMap />
      </section>
    </div>
  );
}

export function AudioGuide({ go }: { go: (h: string) => void }) {
  return (
    <div className="space-y-6">
      <SectionHead kicker="Trending audio" title={<>Use trending songs <span className="text-orange">without getting muted.</span></>} sub="Popular songs (Bollywood, Punjabi, international hits) belong to music labels. Instagram and YouTube pay for them inside their apps, so add them there. A song burned into your video file can get your reel muted, blocked or claimed." />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl bg-ink p-6 text-white">
          <div className="mono text-[11px] uppercase tracking-[.2em] text-white/50">The safe workflow</div>
          <ol className="mt-4 space-y-4">
            {AUDIO_STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange text-sm font-bold">{i + 1}</span><div><div className="font-semibold">{t}</div><p className="mt-0.5 text-[13.5px] leading-relaxed text-white/65">{d}</p></div></li>
            ))}
          </ol>
        </section>
        <section className="space-y-3">
          <CopyBlock label="Export for trending audio" where="Claude" text="Export my reel as voice + SFX only (no music), named <slug>-no-music.mp4, voice at −14 LUFS. Then give me 3 search terms to find a fitting trending sound inside Instagram's audio library, and the second where the beat drop should land so I can line it up in the app." />
          <CopyBlock label="Cut to a guide beat first" where="Claude" text="Edit RAW/{{FOOTAGE}} to public/sfx/loop-kinetic-120.wav as a guide beat so the cuts have rhythm, then export two versions: one with the loop mixed in, one with no music for trending audio." />
          <div className="rounded-2xl border border-line bg-white p-4 text-[13px] leading-relaxed text-ink/70"><b className="text-ink">Business accounts:</b> Instagram shows business accounts a smaller, commercial-safe music library. If a song is missing there, use a royalty-free track below, or post from a creator account if that fits your brand.</div>
        </section>
      </div>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Free music you can put in the file</h2>
        <p className="mt-1 text-[13.5px] text-mute">For ads, YouTube videos and anything you post outside Instagram&apos;s music library. Keep the licence next to each track in MUSIC/.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {FREE_MUSIC.map(([t, d, href]) => {
            const inner = <><div className="flex items-center justify-between gap-2"><span className="text-[15px] font-semibold">{t}</span><span className="text-mute">{href.startsWith("#") ? "→" : "↗"}</span></div><p className="mt-1.5 text-[12.5px] leading-snug text-mute">{d}</p></>;
            return href.startsWith("#")
              ? <button key={t} onClick={() => go(href)} className="rounded-2xl border border-orange/40 bg-peach/40 p-4 text-left transition hover:border-orange">{inner}</button>
              : <a key={t} href={href} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-line bg-white p-4 transition hover:border-ink/25">{inner}</a>;
          })}
        </div>
        <div className="mt-3"><CopyBlock label="Find a royalty-free track" where="Claude" text="Find 5 royalty-free tracks for this reel's mood ([mood]) at [BPM range] from free licensed sources (YouTube Audio Library, Pixabay Music, Mixkit). Give title, link, licence terms and why each fits. Download only after I pick one, and save the licence text next to it in MUSIC/." /></div>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="text-[17px] font-semibold tracking-tight">Make your own audio trend</h2>
        <p className="mt-1.5 max-w-3xl text-[14px] leading-relaxed text-ink/70">A strong voice line or a catchy beat from your library becomes “Original audio” on Instagram. When others use it, every reel links back to you.</p>
        <div className="mt-3"><CopyBlock label="Original audio" where="Claude" text="Make a 10–15 second original audio for {{BRAND}}: a short catchy spoken line in {{LANGUAGE}} over one of my beat loops, with a clear beat drop at 3 seconds that others can use for transitions. Export it as a reel with a simple text-only visual." /></div>
      </section>
    </div>
  );
}

export function Help() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-6">
      <SectionHead kicker="Help" title={<>Stuck? <span className="text-orange">Most fixes are one prompt.</span></>} sub="Claude can read its own logs and errors. When in doubt, describe what you see in plain words and ask it to fix it." />
      <div className="space-y-2.5">
        {HELP.map((h, i) => (
          <div key={h.q} className={`overflow-hidden rounded-2xl border bg-white ${open === i ? "border-ink/20" : "border-line"}`}>
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 p-4 text-left"><span className="flex-1 text-[15px] font-semibold">{h.q}</span><span className={`text-mute transition ${open === i ? "rotate-180" : ""}`}>⌄</span></button>
            {open === i && <div className="border-t border-line bg-paper/60 p-4"><p className="text-[14px] leading-relaxed text-ink/75">{h.a}</p>{h.block && <div className="mt-3"><CopyBlock label={h.block.label} text={h.block.text} where={h.block.where} mono={h.block.mono} dark={h.block.mono} /></div>}</div>}
          </div>
        ))}
      </div>
      <CopyBlock label="When nothing else works" where="Claude" text="Something isn't working: [describe what you did and what you see]. Check my setup, read any recent logs or errors, find the cause and fix it. Explain in plain words what was wrong." />
    </div>
  );
}

export function BrandForm({ compact = false }: { compact?: boolean }) {
  const { brand, setBrand } = useDash();
  const filled = FIELDS.filter((f) => brand[f.k]?.trim()).length;
  return (
    <div className={compact ? "" : "space-y-6"}>
      {!compact && <SectionHead kicker="My brand details" title={<>Fill once. <span className="text-orange">Every prompt fills itself.</span></>} sub="These stay in this browser only. When you copy a prompt, {{BRAND}}, {{CITY}} and the rest are replaced with your answers." />}
      <div className="rounded-3xl border border-line bg-white p-5">
        <div className="mb-4 flex items-center justify-between"><span className="text-[13px] text-mute">{filled}/{FIELDS.length} filled</span>{filled > 0 && <button onClick={() => setBrand({})} className="text-[12px] text-mute underline">Clear all</button>}</div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {FIELDS.map((f) => (
            <label key={f.k} className="block">
              <span className="flex items-center justify-between text-[12.5px] font-semibold">{f.label}<span className="mono text-[10px] font-normal text-orange">{`{{${f.k}}}`}</span></span>
              <input value={brand[f.k] ?? ""} onChange={(e) => setBrand({ ...brand, [f.k]: e.target.value })} placeholder={`e.g. ${f.hint}`} className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-[14px] outline-none transition focus:border-orange focus:bg-white" />
            </label>
          ))}
        </div>
      </div>
      {!compact && <CopyBlock label="Preview: brand setup prompt with your details" where="Claude" text="Set up brand.json for my brand: name {{BRAND}}, we sell {{PRODUCT}} to {{AUDIENCE}} in {{CITY}}. CTA {{CTA}}, captions in {{LANGUAGE}}. Ask me for anything missing, then render a 3-second test title card in my brand so I can check it." />}
    </div>
  );
}
