"use client";

import { useEffect, useRef, useState } from "react";
import { comparePairs, briefTypes, styles, PRICE, reels } from "@/lib/data";
import samples from "@/lib/industry-samples.json";

type Sample = { group: string; title: string; prompt: string; titles: string[] };
const SAMPLES = samples as Record<string, Sample>;

/* Plays only while on screen, so a wall of 20 videos stays light on phones. */
export function LazyVideo({ slug, className = "", eager = false }: { slug: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.getAttribute("src")) v.src = `/media/videos/${slug}.mp4`;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "200px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [slug]);
  return <video ref={ref} poster={`/media/posters/${slug}.jpg`} muted loop playsInline preload={eager ? "auto" : "none"} className={className} />;
}

function useSoundToggle() {
  const wrap = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(false);
  const toggle = () => {
    const v = wrap.current?.querySelector("video");
    if (!v) return;
    document.querySelectorAll("video").forEach((o) => { if (o !== v) o.muted = true; });
    v.muted = !v.muted;
    setSound(!v.muted);
    v.play().catch(() => {});
  };
  return { wrap, sound, toggle };
}

function SoundBtn({ on, toggle, dark = true }: { on: boolean; toggle: () => void; dark?: boolean }) {
  return (
    <button onClick={toggle} aria-label={on ? "Mute" : "Play with sound"} className={`absolute right-2.5 top-2.5 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur ${dark ? "bg-black/55 text-white" : "bg-white/85 text-ink"}`}>
      {on ? "◼ mute" : "🔊 sound"}
    </button>
  );
}

/* Hero: the two demo films, made with one prompt each. */
export function HeroFilm({ slug, label, sub, className = "" }: { slug: string; label: string; sub: string; className?: string }) {
  const { wrap, sound, toggle } = useSoundToggle();
  return (
    <div ref={wrap} className={`relative overflow-hidden rounded-[26px] border-[6px] border-ink bg-ink shadow-[0_40px_80px_-30px_rgba(18,18,17,.6)] ${className}`}>
      <LazyVideo slug={slug} eager className="aspect-[9/16] w-full object-cover" />
      <SoundBtn on={sound} toggle={toggle} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 text-white">
        <div className="text-[13px] font-semibold">{label}</div>
        <div className="mono hidden text-[10px] text-white/70 sm:block">{sub}</div>
      </div>
    </div>
  );
}

export function ReelCard({ slug, brand, industry, style }: { slug: string; brand: string; industry: string; style: string }) {
  const { wrap, sound, toggle } = useSoundToggle();
  return (
    <div ref={wrap} className="relative w-[200px] shrink-0 snap-start sm:w-[220px]">
      <div className="relative overflow-hidden rounded-[22px] bg-ink">
        <LazyVideo slug={slug} className="aspect-[9/16] w-full object-cover" />
        <SoundBtn on={sound} toggle={toggle} />
      </div>
      <div className="mt-2.5 px-1">
        <div className="text-sm font-semibold">{brand}</div>
        <div className="text-[12px] text-mute">{industry} · {style}</div>
      </div>
    </div>
  );
}

export function ReelWall() {
  const row = useRef<HTMLDivElement>(null);
  const go = (d: number) => row.current?.scrollBy({ left: d * 460, behavior: "smooth" });
  const list = [...reels.slice(0, 4), { slug: "raw-haircare", brand: "Before", industry: "Raw phone clip", style: "unedited", ba: true }, ...reels.slice(4, 12), { slug: "raw-supplement", brand: "Before", industry: "Raw green-screen take", style: "unedited", ba: true }, ...reels.slice(12)];
  return (
    <div>
      <div ref={row} className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-[max(2rem,calc((100vw-1240px)/2))]">
        {list.map((r) =>
          "ba" in r ? (
            <div key={r.slug} className="relative w-[200px] shrink-0 snap-start sm:w-[220px]">
              <div className="relative overflow-hidden rounded-[22px] bg-ink ring-2 ring-orange ring-offset-2 ring-offset-paper">
                <LazyVideo slug={r.slug} className="aspect-[9/16] w-full object-cover grayscale-[35%]" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-orange px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Before &amp; after</span>
              </div>
              <div className="mt-2.5 px-1"><div className="text-sm font-semibold">{r.industry}</div><div className="text-[12px] text-mute">See the edit in the slider below ↓</div></div>
            </div>
          ) : (
            <ReelCard key={r.slug} {...r} />
          ),
        )}
      </div>
      <div className="mx-auto mt-5 flex max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <p className="hand text-lg text-mute">every reel here = a paying client&apos;s video ✓</p>
        <div className="flex gap-2">
          <button onClick={() => go(-1)} aria-label="Previous" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-lg hover:border-ink">←</button>
          <button onClick={() => go(1)} aria-label="Next" className="grid h-11 w-11 place-items-center rounded-full bg-ink text-lg text-white hover:bg-orange">→</button>
        </div>
      </div>
    </div>
  );
}

export function CompareSlider() {
  const [pair, setPair] = useState(comparePairs[0]);
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const drag = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_340px]">
      <div className="order-2 lg:order-1">
        <div className="flex flex-wrap gap-2">
          {comparePairs.map((p) => (
            <button key={p.id} onClick={() => { setPair(p); setPos(50); }} className={`rounded-full px-4 py-2 text-sm font-medium transition ${p.id === pair.id ? "bg-ink text-white" : "chip hover:border-ink/30"}`}>
              {p.label}
            </button>
          ))}
        </div>
        <p className="mt-6 max-w-md text-lg text-ink/75">{pair.note}.</p>
        <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
          <div className="card p-4"><div className="kicker">By hand</div><div className="mt-1 text-3xl font-semibold tracking-tight">2–3 h</div><div className="text-sm text-mute">cut · captions · graphics · mix</div></div>
          <div className="rounded-[22px] bg-ink p-4 text-white"><div className="kicker !text-orange">Editing OS</div><div className="mt-1 text-3xl font-semibold tracking-tight">20–30 min</div><div className="text-sm text-white/60">one prompt + your notes</div></div>
        </div>
        <p className="hand mt-5 text-lg text-mute">drag the handle on the phone ←→</p>
      </div>
      <div
        ref={box}
        className="relative order-1 mx-auto aspect-[9/16] w-full max-w-[320px] cursor-ew-resize touch-none select-none overflow-hidden rounded-[30px] border-[6px] border-ink shadow-[0_40px_80px_-30px_rgba(18,18,17,.55)] lg:order-2"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons) drag(e.clientX); }}
      >
        <LazyVideo key={pair.final} slug={pair.final} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <LazyVideo key={pair.raw} slug={pair.raw} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold tracking-widest text-white">RAW</span>
        <span className="absolute right-3 top-3 rounded-full bg-orange px-2.5 py-1 text-[10px] font-bold tracking-widest text-white">FINAL</span>
        <div className="absolute inset-y-0 w-[3px] bg-white" style={{ left: `${pos}%` }}>
          <div className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white font-bold text-ink shadow-xl">⇆</div>
        </div>
      </div>
    </div>
  );
}

/* Step 02: a Claude chat that types the brief, then works. */
export function ChatCard() {
  const text = "Make the hook punchier. Cut the pauses, add word-pop captions in my orange, and punch-zoom when I say “20 minutes”.";
  const steps = ["Transcribing with Whisper…", "Cut 14 pauses · 3 retakes", "Captions + 2 punch-zooms placed", "Mixed to −14 LUFS → EXPORT/"];
  const [n, setN] = useState(0);
  const [k, setK] = useState(0);
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on) return;
    if (n < text.length) { const t = setTimeout(() => setN(n + 2), 24); return () => clearTimeout(t); }
    if (k < steps.length) { const t = setTimeout(() => setK(k + 1), 700); return () => clearTimeout(t); }
    const t = setTimeout(() => { setN(0); setK(0); }, 5000);
    return () => clearTimeout(t);
  }, [on, n, k, text.length, steps.length]);
  return (
    <div ref={ref} className="flex h-full flex-col rounded-2xl border border-line bg-[#faf9f5] p-4 text-[13px]">
      <div className="flex items-center gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-orange text-[11px] font-bold text-white">S</span><span className="font-semibold">You</span><span className="text-[11px] text-mute">2:41 PM</span></div>
      <p className={`mt-2 leading-relaxed text-ink/85 ${n < text.length ? "caret" : ""}`}>{text.slice(0, n)}</p>
      <div className="mt-3 space-y-1.5">
        {steps.slice(0, k).map((s, i) => (
          <div key={s} className={`flex items-center gap-2 ${i === steps.length - 1 ? "font-semibold text-[#16a34a]" : "text-ink/65"}`}>
            <span className="text-orange">✳</span>{s}
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2 text-[12px] text-mute">
        Describe your next edit… <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-white">↵</span>
      </div>
    </div>
  );
}

export function StyleTabs() {
  const [id, setId] = useState(styles[0].id);
  const s = styles.find((x) => x.id === id)!;
  const [copied, setCopied] = useState(false);
  const { wrap, sound, toggle } = useSoundToggle();
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_330px]">
      <div>
        <div className="flex flex-wrap gap-2">
          {styles.map((x) => (
            <button key={x.id} onClick={() => setId(x.id)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${x.id === id ? "bg-ink text-white" : "chip hover:border-ink/30"}`}>
              {x.title} <span className="ml-1 font-normal opacity-60">{x.len}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-[22px] bg-ink p-6 text-white">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] tracking-widest text-white/50">THE PROMPT · {s.title.toUpperCase()}</span>
            <button onClick={() => { navigator.clipboard?.writeText(s.prompt); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="rounded-full bg-white/10 px-3 py-1 text-[11px] hover:bg-orange">
              {copied ? "copied ✓" : "copy prompt"}
            </button>
          </div>
          <p className="mt-4 text-[15px] leading-7 text-white/90">
            {s.prompt.split(/(\{\{[A-Z]+\}\})/).map((part, i) =>
              part.startsWith("{{") ? <span key={i} className="rounded bg-orange px-1 text-[13px] font-semibold text-white">{part}</span> : part,
            )}
          </p>
          <p className="mt-5 text-sm text-white/50">Orange fields fill in from your brand details. That one prompt made the video on the right. No timeline was opened.</p>
        </div>
      </div>
      <div ref={wrap} className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[30px] border-[6px] border-ink bg-ink shadow-[0_40px_80px_-30px_rgba(18,18,17,.55)]">
        <LazyVideo key={s.video} slug={s.video} className="aspect-[9/16] w-full object-cover" />
        <SoundBtn on={sound} toggle={toggle} />
        <div className="mono absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-white">{s.made}</div>
      </div>
    </div>
  );
}

export function IndustryExplorer() {
  const [q, setQ] = useState("");
  const [pick, setPick] = useState("Gym");
  const all = Object.entries(SAMPLES).map(([i, v]) => ({ g: v.group, i }));
  const cur = SAMPLES[pick];
  const shown = q ? all.filter((x) => (x.i + x.g).toLowerCase().includes(q.toLowerCase())) : all;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your industry… (dentist, bakery, CA)" className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none placeholder:text-mute focus:border-orange" />
        <div className="mt-5 flex max-h-[340px] flex-wrap gap-2 overflow-y-auto pr-1">
          {shown.map((x) => (
            <button key={x.i} onClick={() => setPick(x.i)} className={`rounded-full px-3.5 py-1.5 text-sm transition ${pick === x.i ? "bg-orange text-white" : "chip text-ink/80 hover:border-ink/30"}`}>
              {x.i}
            </button>
          ))}
          {shown.length === 0 && <p className="text-mute">Not listed? The brief prompt adapts to any business. Email us and we&apos;ll add yours.</p>}
        </div>
      </div>
      <div className="card p-6">
        <div className="kicker !text-orange">Industry pack</div>
        <div className="mt-1 text-3xl font-semibold tracking-tight">{pick}</div>
        <div className="text-[12px] text-mute">{cur?.group}</div>
        <ul className="mt-5 space-y-2">
          {(cur?.titles ?? briefTypes).map((b, i) => (
            <li key={b} className="flex gap-3 border-b border-line pb-2 text-sm">
              <span className="mono text-orange">0{i + 1}</span><span><span className="mr-2 text-[10px] font-semibold uppercase tracking-wider text-mute">{briefTypes[i]}</span>{b}</span>
            </li>
          ))}
        </ul>
        {cur && (
          <div className="mt-5 rounded-xl bg-paper-2 p-4">
            <div className="kicker">Preview · brief 01</div>
            <p className="mono mt-2 line-clamp-6 text-[11.5px] leading-5 text-ink/75">
              {cur.prompt.split(/(\{\{[A-Z]+\}\})/).map((part, i) => (part.startsWith("{{") ? <span key={i} className="text-orange">{part}</span> : part))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function StickyBuy() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 900);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div className={`fixed inset-x-3 bottom-3 z-50 rounded-2xl bg-ink/95 text-white shadow-2xl backdrop-blur transition-transform md:hidden ${show ? "translate-y-0" : "translate-y-[140%]"}`}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div><div className="text-lg font-semibold">₹{PRICE.toLocaleString("en-IN")} <span className="text-xs font-normal text-white/50">one-time</span></div><div className="text-[10px] text-white/50">Razorpay · instant access</div></div>
        <a href="#buy" className="btn-orange rounded-full px-5 py-3 text-sm font-bold">Get Editing OS</a>
      </div>
    </div>
  );
}
