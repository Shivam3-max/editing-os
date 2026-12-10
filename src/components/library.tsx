"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import captionsData from "@/lib/captions.json";
import effectsData from "@/lib/effects.json";
import looksData from "@/lib/looks.json";
import soundsData from "@/lib/sounds.json";
import { MoreCaption, MoreEffect, MORE_LOOKS, MORE_VIDEO_FX } from "@/components/previews";

type Item = { id: string; title: string; description?: string; mood?: string; prompt: string; group?: string; tags?: string };
type Sound = { id: string; cat: string; use: string; tags?: string; dur: number; code: string; peaks: number[]; bpm?: number };
export type Tab = "captions" | "effects" | "looks" | "sounds";

const captions = captionsData as Item[];
const effects = effectsData as Item[];
const looks = looksData as Item[];
const sounds = soundsData as Sound[];
export const LIB_COUNTS = { captions: captions.length, effects: effects.length, looks: looks.length, sounds: sounds.length };

const PREFIX: Record<Tab, string> = { captions: "cap", effects: "fx", looks: "look", sounds: "sfx" };
const PAGES = [["Ye", "poori", "reel"], ["Claude", "ne", "edit ki"], ["sirf", "20", "minute mein"]];
const EN = ["This whole reel", "was edited by Claude", "in just 20 minutes"];
const HI = ["ये पूरी रील", "Claude ने एडिट की", "सिर्फ 20 मिनट में"];
const KEY = new Set(["Claude", "20"]);
const STEPS = 11; // 9 words + 2 beats of rest

/* ---------- colour looks: CSS filter + an optional overlay ---------- */
const LOOK: Record<string, { f: string; o?: CSSProperties }> = {
  clean: { f: "contrast(1.06) saturate(1.02) brightness(1.03)" },
  "warm-desi": { f: "sepia(.22) saturate(1.3) hue-rotate(-8deg) brightness(1.04)", o: { background: "linear-gradient(180deg,rgba(255,170,60,.18),rgba(255,90,0,.1))", mixBlendMode: "soft-light" } },
  "teal-orange": { f: "contrast(1.18) saturate(1.22)", o: { background: "linear-gradient(160deg,rgba(0,140,160,.45),rgba(255,120,40,.35))", mixBlendMode: "soft-light" } },
  film: { f: "contrast(1.1) saturate(.82) sepia(.18)", o: { background: "radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.55))" } },
  moody: { f: "brightness(.78) contrast(1.28) saturate(.65)", o: { background: "radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.7))" } },
  pastel: { f: "brightness(1.12) contrast(.84) saturate(.78)", o: { background: "linear-gradient(180deg,rgba(255,190,220,.35),rgba(190,220,255,.3))", mixBlendMode: "soft-light" } },
  mono: { f: "grayscale(1) contrast(1.25) brightness(1.02)" },
  neon: { f: "saturate(1.8) contrast(1.2) hue-rotate(12deg)", o: { background: "linear-gradient(135deg,rgba(255,0,170,.35),rgba(0,220,255,.3))", mixBlendMode: "screen" } },
  ...MORE_LOOKS,
};
const VIDEO_FX: Record<string, string> = { "punch-zoom": "fx-punch", "camera-shake": "fx-shake", "ken-burns": "fx-kenburns", "whip-pan": "fx-whip", glitch: "fx-shake", ...MORE_VIDEO_FX };

function useTick(ms = 380) {
  const [t, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

/* ---------- caption renderer: one function, 12 styles ---------- */
function Caption({ id, t, small = false }: { id: string; t: number; small?: boolean }) {
  const w = t % STEPS;
  const page = Math.min(2, Math.floor(w / 3));
  const at = Math.min(2, w - page * 3);
  const words = PAGES[page];
  const px = (n: number) => `${((n * (small ? 0.85 : 1)) / 3.6).toFixed(2)}cqw`; // sized for a 360 px-wide phone, scales with any container
  const key = (x: string) => KEY.has(x);
  const base: CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", pointerEvents: "none" };
  const shadow = "0 3px 18px rgba(0,0,0,.55)";

  switch (id) {
    case "word-pop":
      return <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(30), color: "#fff", textShadow: shadow, letterSpacing: "-.01em" }}>
        {words.slice(0, at + 1).map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ color: key(x) ? "#ff5a00" : "#fff", marginRight: px(7) }}>{x}</span>)}
      </div>;
    case "stacked-keyword": {
      const k = words.find(key);
      return <div style={{ ...base, top: "54%", lineHeight: .95, textShadow: shadow }}>
        <div style={{ fontWeight: 700, fontSize: px(17), color: "#fff", textTransform: "uppercase", letterSpacing: ".08em" }}>{words.filter((x) => x !== k).join(" ")}</div>
        <div key={page} className="cap-pop" style={{ fontWeight: 900, fontSize: px(k ? 54 : 34), color: k ? "#ff5a00" : "#fff", textTransform: "uppercase", letterSpacing: "-.03em" }}>{k ?? words[0]}</div>
      </div>;
    }
    case "karaoke":
      return <div style={{ ...base, top: "62%", fontWeight: 800, fontSize: px(26), textShadow: shadow }}>
        {words.map((x, i) => <span key={i} style={{ padding: `0 ${px(6)}`, borderRadius: px(8), marginRight: px(2), color: i <= at ? "#fff" : "rgba(255,255,255,.4)", background: i === at ? "#ff5a00" : "transparent", transition: "all .15s" }}>{x}</span>)}
      </div>;
    case "frosted-box":
      return <div style={{ ...base, top: "64%", display: "flex", justifyContent: "center" }}>
        <span key={page} className="cap-fade" style={{ background: "rgba(255,255,255,.22)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,.35)", borderRadius: px(14), padding: `${px(8)} ${px(16)}`, color: "#fff", fontWeight: 600, fontSize: px(20) }}>{words.join(" ")}</span>
      </div>;
    case "clean-subtitle":
      return <div style={{ ...base, bottom: "9%", display: "flex", justifyContent: "center" }}>
        <span style={{ background: "rgba(0,0,0,.62)", color: "#fff", fontWeight: 500, fontSize: px(15), padding: `${px(4)} ${px(10)}`, borderRadius: px(4) }}>{EN[page]}</span>
      </div>;
    case "caps-slam":
      return <div style={{ ...base, top: "40%", fontWeight: 900, fontSize: px(58), textTransform: "uppercase", color: key(words[at]) ? "#ff5a00" : "#fff", textShadow: shadow, letterSpacing: "-.04em", lineHeight: 1 }}>
        <span key={w} className="cap-slam">{words[at]}</span>
      </div>;
    case "serif-luxe":
      return <div style={{ ...base, top: "62%", fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontWeight: 400, fontSize: px(28), color: "#fff", letterSpacing: ".02em", textShadow: "0 2px 12px rgba(0,0,0,.5)" }}>
        <span key={page} className="cap-fade">{EN[page].toLowerCase()}</span>
      </div>;
    case "typewriter": {
      const txt = EN[page]; const n = Math.round(((at + 1) / 3) * txt.length);
      return <div style={{ ...base, top: "64%", display: "flex", justifyContent: "center" }}>
        <span className="mono caret" style={{ background: "#f6f2ea", color: "#121211", fontSize: px(16), padding: `${px(5)} ${px(10)}`, fontWeight: 600 }}>{txt.slice(0, n)}</span>
      </div>;
    }
    case "bilingual":
      return <div style={{ ...base, top: "60%", textShadow: shadow }}>
        <div key={page} className="cap-fade" style={{ fontWeight: 800, fontSize: px(26), color: "#fff" }}>{HI[page]}</div>
        <div style={{ fontWeight: 500, fontSize: px(14), color: "#ffd2b8", marginTop: px(4) }}>{EN[page]}</div>
      </div>;
    case "highlighter":
      return <div style={{ ...base, top: "62%", fontWeight: 800, fontSize: px(25) }}>
        {words.map((x, i) => <span key={i} style={{ marginRight: px(4), padding: `0 ${px(5)}`, color: i <= at ? "#121211" : "#fff", background: i <= at ? "#ffe14a" : "transparent", textShadow: i <= at ? "none" : shadow, transition: "background .12s" }}>{x}</span>)}
      </div>;
    case "speaker-colour": {
      const c = ["#ffd84a", "#5ee0ff", "#ffd84a"][page];
      return <div style={{ ...base, top: "60%", textShadow: shadow }}>
        <div className="mono" style={{ fontSize: px(10), color: c, letterSpacing: ".2em" }}>{page === 1 ? "GUEST" : "HOST"}</div>
        <div style={{ fontWeight: 800, fontSize: px(26), color: c }}>{words.slice(0, at + 1).join(" ")}</div>
      </div>;
    }
    case "lower-third":
      return <div style={{ position: "absolute", left: "6%", bottom: "12%", pointerEvents: "none" }}>
        <div key={Math.floor(t / STEPS)} className="cap-slide" style={{ background: "#ff5a00", color: "#fff", fontWeight: 800, fontSize: px(18), padding: `${px(4)} ${px(10)}` }}>Speaker Name</div>
        <div className="cap-slide" style={{ background: "#121211", color: "#fff", fontSize: px(12), padding: `${px(3)} ${px(10)}`, display: "inline-block" }}>Founder · Your Brand</div>
      </div>;
    default:
      return <MoreCaption id={id} t={t} small={small} />;
  }
}

/* ---------- effect overlays (the ones that are not just a class on the video) ---------- */
function Counter() {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const f = (now: number) => { const p = ((now - t0) % 3000) / 1600; setN(Math.round(143481 * Math.min(1, 1 - Math.pow(1 - Math.min(p, 1), 3)))); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, []);
  return <div className="absolute inset-x-0 top-[14%] flex justify-center"><div className="rounded-2xl bg-[#121211]/85 px-4 py-2 text-center shadow-xl"><div className="mono text-[9px] tracking-[.2em] text-white/60">SALES · TODAY</div><div className="text-[30px] font-extrabold tabular-nums text-[#4ade80]">₹{n.toLocaleString("en-IN")}</div></div></div>;
}

function EffectOverlay({ id }: { id: string }) {
  switch (id) {
    case "mask-reveal": return <div className="absolute inset-x-0 top-[18%] flex justify-center"><div className="fx-reveal bg-[#ff5a00] px-4 py-1 text-[34px] font-black uppercase tracking-tight text-white">New drop</div></div>;
    case "glitch": return <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg,rgba(255,0,80,.08) 0 2px,transparent 2px 5px)", mixBlendMode: "screen" }}><div className="fx-flash absolute inset-0 !bg-[#00e5ff]/30" /></div>;
    case "light-leak": return <div className="fx-leak pointer-events-none absolute -inset-10" />;
    case "number-counter": return <Counter />;
    case "arrow-callout": return <svg viewBox="0 0 300 533" className="absolute inset-0 h-full w-full"><path className="fx-draw" d="M230 120 C 250 180, 230 230, 175 250" stroke="#ff5a00" strokeWidth="6" fill="none" strokeLinecap="round" /><path className="fx-draw" d="M175 250 l18 -4 M175 250 l6 -17" stroke="#ff5a00" strokeWidth="6" fill="none" strokeLinecap="round" /><text x="170" y="110" fill="#fff" fontSize="22" fontWeight="800" style={{ paintOrder: "stroke", stroke: "#121211", strokeWidth: 5 }}>Real owner</text></svg>;
    case "map-route": return <svg viewBox="0 0 300 533" className="absolute inset-0 h-full w-full"><rect x="20" y="40" width="260" height="170" rx="16" fill="#f6f2ea" opacity=".93" /><path d="M40 160 Q 90 70 150 120 T 260 70" stroke="#c9c0ad" strokeWidth="2" fill="none" /><path className="fx-draw" d="M55 170 C 110 80, 170 190, 245 85" stroke="#ff5a00" strokeWidth="4" strokeDasharray="6 6" fill="none" /><circle cx="55" cy="170" r="7" fill="#121211" /><circle cx="245" cy="85" r="7" fill="#ff5a00" /><text x="40" y="196" fontSize="13" fontWeight="700" fill="#121211">Chandigarh</text><text x="200" y="70" fontSize="13" fontWeight="700" fill="#121211">Delhi</text></svg>;
    case "freeze-frame": return <div className="fx-cut absolute inset-x-[14%] top-[18%] rotate-[-3deg] overflow-hidden border-[6px] border-white shadow-2xl" style={{ aspectRatio: "4/5" }}><Scene /><span className="absolute -bottom-4 left-3 bg-[#ff5a00] px-2 py-0.5 text-[13px] font-black text-white">THAT&apos;S ME</span></div>;
    case "product-spin-3d": return <div className="absolute inset-x-0 top-[22%] flex justify-center [perspective:600px]"><div className="fx-spin grid h-[120px] w-[80px] place-items-center rounded-xl bg-gradient-to-b from-[#ff7a2e] to-[#c43c00] text-[11px] font-black text-white shadow-2xl">YOUR<br />PRODUCT</div></div>;
    case "typewriter-text": return <TypeLine />;
    case "highlight-box": return <div className="fx-box absolute left-[30%] top-[16%] h-[22%] w-[40%] rounded-xl border-[3px] border-[#ff5a00] shadow-[0_0_0_9999px_rgba(0,0,0,.35)]"><span className="absolute -top-6 left-0 bg-[#ff5a00] px-1.5 text-[11px] font-bold text-white">FOCUS</span></div>;
    case "newspaper-cutout": return <div className="fx-cut absolute inset-x-[10%] top-[14%] rotate-[-3deg] bg-[#f3ecdc] p-3 font-serif text-[#121211] shadow-2xl"><div className="border-b border-black/40 pb-1 text-center text-[9px] font-bold tracking-[.3em]">THE DAILY REEL</div><div className="mt-1 text-[21px] font-black leading-[1.05]">Local clinic edits 15 reels a day</div></div>;
    default: return <MoreEffect id={id} />;
  }
}
function TypeLine() {
  const txt = "Edited by Claude. In 20 minutes.";
  const t = useTick(70);
  const n = t % (txt.length + 25);
  return <div className="absolute inset-x-0 top-[16%] flex justify-center"><span className="mono caret bg-[#121211]/85 px-3 py-1.5 text-[14px] text-white">{txt.slice(0, Math.min(n, txt.length))}</span></div>;
}

/* ---------- clean stage: a designed scene instead of a face ---------- */
const SCENE_BG =
  "radial-gradient(70% 42% at 22% 16%, rgba(255,190,130,.95), transparent 70%), radial-gradient(60% 40% at 88% 26%, rgba(110,165,205,.8), transparent 70%), radial-gradient(40% 25% at 60% 8%, rgba(255,255,255,.35), transparent 70%), linear-gradient(180deg,#56616d 0%,#2a3139 52%,#14171b 100%)";

function Subject() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 300 533" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c323a" /><stop offset="1" stopColor="#0c0e11" /></linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffc28f" stopOpacity=".85" /><stop offset=".35" stopColor="#ffc28f" stopOpacity="0" /></linearGradient>
      </defs>
      <g>
        <path d="M150 366 C 222 368, 262 410, 272 533 L 28 533 C 38 410, 78 368, 150 366 Z" fill={`url(#b${id})`} />
        <rect x="128" y="318" width="44" height="56" rx="16" fill="#1d2228" />
        <ellipse cx="150" cy="262" rx="50" ry="62" fill={`url(#b${id})`} />
        <path d="M150 366 C 222 368, 262 410, 272 533 L 28 533 C 38 410, 78 368, 150 366 Z" fill={`url(#r${id})`} opacity=".5" />
        <ellipse cx="150" cy="262" rx="50" ry="62" fill={`url(#r${id})`} opacity=".55" />
      </g>
    </svg>
  );
}

function Scene({ subject = true, className = "", style }: { subject?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <div className={`absolute inset-0 ${className}`} style={{ background: SCENE_BG, ...style }}>
      <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
      {subject && <Subject />}
    </div>
  );
}

/* a grading chart: sky, skin tones, colour swatches, grey ramp */
function LookChart({ style }: { style?: CSSProperties }) {
  return (
    <div className="absolute inset-0 flex flex-col" style={style}>
      <div className="relative flex-[0_0_40%]" style={{ background: "linear-gradient(180deg,#5d97cf 0%,#a9cbe6 55%,#f3d6ae 100%)" }}>
        <div className="absolute right-[18%] top-[30%] h-[22%] aspect-square rounded-full bg-[#fff4d6] shadow-[0_0_40px_14px_rgba(255,230,170,.8)]" />
        <div className="absolute inset-x-0 bottom-0 h-[30%]" style={{ background: "linear-gradient(180deg,transparent,#3d6b3f 40%,#2b4d2d)" }} />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-[6%] bg-[#24221f] px-[9%]">
        <div className="flex justify-between">{["#f3cdb0", "#d9a07a", "#a8704c", "#6e4430"].map((c) => <span key={c} className="aspect-square w-[20%] rounded-full" style={{ background: c }} />)}</div>
        <div className="grid grid-cols-6 gap-[3%]">{["#d8312f", "#ff7a1a", "#f2c230", "#3c9a4a", "#2f6fd6", "#b23ca8"].map((c) => <span key={c} className="aspect-square rounded-[18%]" style={{ background: c }} />)}</div>
        <div className="grid grid-cols-6 gap-[3%]">{["#f5f5f5", "#cfcfcf", "#a3a3a3", "#767676", "#4a4a4a", "#1c1c1c"].map((c) => <span key={c} className="aspect-[2/1] rounded-[18%]" style={{ background: c }} />)}</div>
      </div>
    </div>
  );
}

function SpeedRamp() {
  const t = useTick(60);
  const seq = [1, 1, 0.35, 0.35, 0.35, 2, 2, 1];
  const k = Math.floor(t / 12) % seq.length;
  const speed = seq[k];
  const [p, setP] = useState(0);
  useEffect(() => { setP((x) => (x + speed * 0.9) % 100); }, [t, speed]);
  return (
    <div className="absolute inset-x-[8%] bottom-[16%] rounded-xl bg-[#121211]/85 p-2.5 text-white">
      <div className="flex items-center justify-between text-[11px]"><span className="mono text-white/60">SPEED</span><span className={`font-black tabular-nums ${speed < 1 ? "text-[#5ee0ff]" : speed > 1 ? "text-[#ff7a2e]" : ""}`}>{speed}×</span></div>
      <div className="relative mt-1.5 h-1.5 rounded-full bg-white/15"><div className="absolute inset-y-0 left-0 rounded-full bg-[#ff5a00]" style={{ width: `${p}%` }} /></div>
    </div>
  );
}

/* ---------- the phone: clean stage or real clip, with live look/effect/caption ---------- */
export type Mode = "clean" | "footage";
export function PreviewPhone({ cap, fx, look, src, onOwn, mode = "clean", tab = "captions", className = "" }: { cap: string; fx: string; look: string; src: string; onOwn?: boolean; mode?: Mode; tab?: Tab; className?: string }) {
  const t = useTick();
  const v = useRef<HTMLVideoElement>(null);
  const m = useRef<HTMLVideoElement>(null);
  const L = LOOK[look] ?? LOOK.clean;
  const clean = mode === "clean";
  useEffect(() => {
    const a = v.current; if (!a) return;
    a.playbackRate = 1;
    if (fx !== "speed-ramp") return;
    const rates = [1, 0.35, 0.35, 2, 2, 1];
    let i = 0; const k = setInterval(() => { a.playbackRate = rates[i++ % rates.length]; }, 450);
    return () => { clearInterval(k); a.playbackRate = 1; };
  }, [fx, mode]);
  useEffect(() => {
    const a = v.current, b = m.current; if (!a || !b) return;
    const sync = () => { if (Math.abs(a.currentTime - b.currentTime) > 0.06) b.currentTime = a.currentTime; if (b.paused) b.play().catch(() => {}); };
    a.addEventListener("timeupdate", sync); return () => a.removeEventListener("timeupdate", sync);
  }, [fx, src, mode]);

  const chart = clean && tab === "looks";
  const media = (cls = "", extra: CSSProperties = {}, withRef = false) =>
    clean ? (
      <div className={`relative h-full w-full overflow-hidden ${cls}`} style={{ filter: L.f, ...extra }}><Scene subject={tab === "effects"} /></div>
    ) : (
      <video ref={withRef ? v : undefined} src={src} autoPlay muted loop playsInline poster={onOwn ? undefined : "/media/posters/base-talk.jpg"} className={`h-full w-full object-cover ${cls}`} style={{ filter: L.f, ...extra }} />
    );

  let stage: ReactNode;
  if (chart) stage = (
    <div className="relative h-full w-full">
      <LookChart />
      <div className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }}><LookChart style={{ filter: L.f }} />{L.o && <div className="absolute inset-0" style={L.o} />}</div>
      <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-white shadow" />
      <span className="mono absolute left-[6%] top-[5%] rounded-full bg-black/55 px-2 py-0.5 text-[9px] tracking-widest text-white">BEFORE</span>
      <span className="mono absolute right-[6%] top-[5%] rounded-full bg-[#ff5a00] px-2 py-0.5 text-[9px] tracking-widest text-white">{look.toUpperCase()}</span>
    </div>
  );
  else if (fx === "split-screen") stage = <div className="grid h-full grid-rows-2 gap-[3px] bg-white"><div className="relative overflow-hidden">{media("", {}, true)}</div><div className="relative overflow-hidden">{media("scale-125", { filter: `${L.f} grayscale(1)` })}<span className="absolute left-2 top-2 bg-black/70 px-1.5 text-[10px] font-bold text-white">BEFORE</span></div></div>;
  else if (fx === "picture-in-picture") stage = <div className="relative h-full bg-gradient-to-br from-[#121211] to-[#3a2416]"><div className="absolute inset-x-4 top-[14%] rounded-xl bg-white p-3 text-[13px] font-semibold leading-snug text-[#121211] shadow-xl">Screen share, slide or product shot goes here.<div className="mt-2 h-2 w-2/3 rounded bg-[#e4ddcf]" /><div className="mt-1.5 h-2 w-1/2 rounded bg-[#e4ddcf]" /></div><div className="absolute bottom-[14%] right-4 h-[38%] w-[42%] overflow-hidden rounded-2xl border-[3px] border-white shadow-2xl">{media("", {}, true)}</div></div>;
  else if (fx === "phone-mockup") stage = <div className="grid h-full place-items-center bg-[#ff5a00]"><div className="relative h-[74%] w-[56%] overflow-hidden rounded-[22px] border-[6px] border-[#121211] shadow-2xl">{media("", {}, true)}</div></div>;
  else stage = <div className={`relative h-full w-full ${VIDEO_FX[fx] ?? ""}`}>{media("", {}, true)}</div>;

  const behind = !chart && fx === "words-behind-subject" && !(mode === "footage" && onOwn);
  return (
    <div className={`relative aspect-[9/16] w-full overflow-hidden rounded-[30px] [container-type:inline-size] border-[7px] border-[#121211] bg-[#121211] shadow-[0_40px_80px_-30px_rgba(18,18,17,.55)] ${className}`}>
      <div className="absolute inset-0 overflow-hidden">{stage}</div>
      {behind && <>
        <div className="pointer-events-none absolute inset-x-0 top-[19%] text-center text-[33cqw] font-black leading-none tracking-tighter text-[#ff5a00]">BOLD</div>
        {clean ? <div className="absolute inset-0" style={{ filter: L.f }}><Subject /></div> : (
          <video ref={m} autoPlay muted loop playsInline className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={{ filter: L.f }}>
            <source src="/media/videos/base-talk-cutout.mov" type='video/mp4; codecs="hvc1"' />
            <source src="/media/videos/base-talk-cutout.webm" type="video/webm" />
          </video>
        )}
      </>}
      {!chart && L.o && <div className="pointer-events-none absolute inset-0" style={L.o} />}
      {!chart && <EffectOverlay id={fx} />}
      {!chart && fx === "speed-ramp" && <SpeedRamp />}
      {!chart && cap && <Caption id={cap} t={t} />}
      <div className="absolute left-1/2 top-2 h-[18px] w-[34%] -translate-x-1/2 rounded-full bg-[#121211]" />
    </div>
  );
}

/* ---------- sound row ---------- */
function useSound() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [prog, setProg] = useState(0);
  const a = useRef<HTMLAudioElement | null>(null);
  const play = (id: string) => {
    a.current?.pause();
    if (playing === id) { setPlaying(null); return; }
    const au = new Audio(`/media/sfx/${id}.mp3`);
    a.current = au; setPlaying(id); setProg(0);
    au.ontimeupdate = () => setProg(au.currentTime / (au.duration || 1));
    au.onended = () => { setPlaying(null); setProg(0); };
    au.play().catch(() => setPlaying(null));
  };
  useEffect(() => () => a.current?.pause(), []);
  return { playing, prog, play };
}

function Wave({ peaks, prog, on }: { peaks: number[]; prog: number; on: boolean }) {
  return <div className="flex h-8 flex-1 items-center gap-[2px]">
    {peaks.map((p, i) => <span key={i} className="w-[3px] rounded-full transition-colors" style={{ height: `${Math.max(8, p * 100)}%`, background: on && i / peaks.length <= prog ? "#ff5a00" : on ? "#ffc4a3" : "#d8d0c0" }} />)}
  </div>;
}

export function SoundLibrary({ dense = false, onCopy }: { dense?: boolean; onCopy: (code: string, text: string) => void }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(sounds.map((s) => s.cat)))], []);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const { playing, prog, play } = useSound();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = sounds.filter((s) => (cat === "All" || s.cat === cat) && terms.every((w) => `${s.id} ${s.use} ${s.tags ?? ""} ${s.cat}`.toLowerCase().includes(w)));
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${sounds.length} sounds… (pop, riser, dhol, rain)`} className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2 text-sm outline-none focus:border-orange" />
      </div>
      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${cat === c ? "bg-ink text-white" : "bg-paper-2 text-ink/70 hover:bg-line"}`}>{c}{c !== "All" && <span className="ml-1 opacity-50">{sounds.filter((s) => s.cat === c).length}</span>}</button>)}
      </div>
      <div className={`mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1 ${dense ? "max-h-[420px]" : ""}`}>
        {list.map((s) => (
          <div key={s.id} className={`flex items-center gap-3 rounded-2xl border px-3 py-2 transition ${playing === s.id ? "border-orange bg-peach/60" : "border-line bg-white hover:border-ink/20"}`}>
            <button onClick={() => play(s.id)} aria-label={`Play ${s.id}`} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs ${playing === s.id ? "bg-orange text-white" : "bg-ink text-white"}`}>{playing === s.id ? "■" : "▶"}</button>
            <div className="w-[118px] shrink-0 sm:w-[170px]"><div className="truncate text-sm font-semibold">{s.id.replace(/-/g, " ")}</div><div className="truncate text-[11px] text-mute">{s.bpm ? `${s.bpm} BPM loop · ` : ""}{s.use}</div></div>
            <Wave peaks={s.peaks} prog={playing === s.id ? prog : 0} on={playing === s.id} />
            <span className="mono hidden w-9 text-right text-[10px] text-mute sm:block">{s.dur.toFixed(1)}s</span>
            <button onClick={() => onCopy(s.code, `Use ${s.code} from my SFX library (public/sfx/${s.id}.wav) for: ${s.use}. ${s.bpm ? `Loop it cleanly to the reel length at ${s.bpm} BPM, ducked −12 dB under the voice.` : "Place it exactly on the moment, 2–4 dB under the voice."}`)} className="mono shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] hover:border-orange hover:text-orange">{s.code}</button>
          </div>
        ))}
        {list.length === 0 && <p className="py-6 text-center text-sm text-mute">No sound matches “{q}”. Try a simpler word like “hit”, “whoosh” or “loop”.</p>}
      </div>
    </div>
  );
}

/* ---------- item card thumbnails: clean specimens, no faces ---------- */
function Thumb({ tab, id, t }: { tab: Tab; id: string; t: number }) {
  if (tab === "looks") {
    const L = LOOK[id];
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink">
        <LookChart style={{ filter: L?.f }} />
        {L?.o && <div className="absolute inset-0" style={L.o} />}
      </div>
    );
  }
  if (tab === "captions") {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#17181a] [container-type:inline-size]">
        <div className="absolute inset-0" style={{ background: "radial-gradient(80% 60% at 50% 30%, #3a3f46, #141517 75%)" }} />
        <div className="absolute inset-0 opacity-[.06]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "16px 16px" }} />
        <div className="absolute inset-0 -translate-y-[18%]"><Caption id={id} t={t} small /></div>
      </div>
    );
  }
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink [container-type:inline-size]">
      <div className={`absolute inset-0 ${VIDEO_FX[id] ?? ""}`}><Scene /></div>
      {id === "words-behind-subject" && <><div className="absolute inset-x-0 top-[16%] text-center text-[30cqw] font-black leading-none tracking-tighter text-[#ff5a00]">BOLD</div><Subject /></>}
      <div className="absolute inset-0 origin-top-left scale-[.42]" style={{ width: "238%", height: "238%" }}><EffectOverlay id={id} />{id === "speed-ramp" && <SpeedRamp />}</div>
    </div>
  );
}

/* ---------- the dashboard ---------- */
export function LiveLibrary({ compact = true, tab: tabProp, onTab, bare = false, onCopied }: { compact?: boolean; tab?: Tab; onTab?: (t: Tab) => void; bare?: boolean; onCopied?: (code: string, text: string) => void }) {
  const [tabState, setTabState] = useState<Tab>("captions");
  const tab = tabProp ?? tabState;
  const setTab = (t: Tab) => { setTabState(t); onTab?.(t); setQ(""); setGroup("All"); };
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("All");
  const [cap, setCap] = useState("word-pop");
  const [fx, setFx] = useState("none");
  const [look, setLook] = useState("clean");
  const [src, setSrc] = useState("/media/videos/base-talk.mp4");
  const [own, setOwn] = useState(false);
  const [mode, setMode] = useState<Mode>("clean");
  const [toast, setToast] = useState<string | null>(null);
  const t = useTick();
  const list: Item[] = tab === "captions" ? captions : tab === "effects" ? effects : tab === "looks" ? looks : [];
  const sel = tab === "captions" ? cap : tab === "effects" ? fx : look;
  const pick = (id: string) => (tab === "captions" ? setCap(id) : tab === "effects" ? setFx(id) : setLook(id));
  const copy = (code: string, text: string) => {
    if (onCopied) { onCopied(code, text); return; }
    navigator.clipboard?.writeText(text).catch(() => {});
    setToast(code); setTimeout(() => setToast(null), 1800);
  };
  const groups = ["All", ...Array.from(new Set(list.map((x) => x.group).filter(Boolean) as string[]))];
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = list.filter((x) => (group === "All" || x.group === group) && terms.every((w) => `${x.id} ${x.title} ${x.description ?? ""} ${x.mood ?? ""} ${x.tags ?? ""} ${x.group ?? ""}`.toLowerCase().includes(w)));
  const tabs: { id: Tab; label: string; n: number; icon: string }[] = [
    { id: "captions", label: "Captions", n: captions.length, icon: "Aa" },
    { id: "effects", label: "Effects", n: effects.length, icon: "✦" },
    { id: "looks", label: "Looks", n: looks.length, icon: "◐" },
    { id: "sounds", label: "Sounds", n: sounds.length, icon: "♪" },
  ];
  const current = list.find((x) => x.id === sel);

  return (
    <div className={`relative border border-line bg-white ${bare ? "overflow-clip rounded-3xl" : "overflow-hidden rounded-[28px] shadow-[0_50px_100px_-50px_rgba(18,18,17,.45)]"}`}>
      {/* browser chrome */}
      {!bare && <div className="flex items-center gap-3 border-b border-line bg-paper-2/60 px-4 py-2.5">
        <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" /></div>
        <div className="mono mx-auto flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] text-mute"><span>🔒</span>os.relytask.com/<span className="text-ink">{tab}</span></div>
        <span className="mono hidden text-[10px] text-mute sm:block">LIVE</span>
      </div>}

      <div className={`grid ${bare ? "lg:grid-cols-[1fr_300px]" : "lg:grid-cols-[190px_1fr_300px]"}`}>
        {/* sidebar */}
        {!bare && <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2 lg:flex-col lg:border-b-0 lg:border-r lg:p-3">
          {tabs.map((x) => (
            <button key={x.id} onClick={() => setTab(x.id)} className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition ${tab === x.id ? "bg-ink text-white" : "text-ink/75 hover:bg-paper-2"}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-md text-[11px] ${tab === x.id ? "bg-orange text-white" : "bg-paper-2"}`}>{x.icon}</span>
              <span className="font-medium">{x.label}</span><span className="mono ml-auto text-[11px] opacity-60">{x.n}</span>
            </button>
          ))}
          <a href="/dashboard" className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-paper-2 lg:mt-2 lg:border-t lg:border-line lg:pt-3">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-paper-2 text-[11px]">⌘</span><span className="font-medium">Prompts</span><span className="mono ml-auto text-[11px] opacity-60">970+</span>
          </a>
          <div className="hidden lg:mt-auto lg:block">
            <label className="mt-4 block cursor-pointer rounded-xl border border-dashed border-ink/25 p-3 text-center text-[12px] text-mute hover:border-orange hover:text-orange">
              <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setSrc(URL.createObjectURL(f)); setOwn(true); setMode("footage"); } }} />
              <span className="block text-lg">⇪</span>Try it on your own clip
              <span className="mt-1 block text-[10px] opacity-70">stays on your device</span>
            </label>
            {own && <button onClick={() => { setSrc("/media/videos/base-talk.mp4"); setOwn(false); setMode("clean"); }} className="mt-2 w-full text-[11px] text-mute underline">use sample clip</button>}
          </div>
        </nav>}

        {/* list */}
        <div className={`order-3 min-w-0 border-b border-line p-4 lg:order-none lg:border-b-0 lg:border-r ${compact ? "lg:h-[600px]" : bare ? "" : "lg:h-[calc(100vh-170px)] lg:min-h-[560px]"} flex flex-col`}>
          {tab === "sounds" ? (
            <SoundLibrary dense={compact} onCopy={copy} />
          ) : (
            <>
              <div className="flex items-baseline justify-between"><h3 className="text-lg font-semibold tracking-tight">{tabs.find((x) => x.id === tab)?.label} <span className="mono text-xs font-normal text-mute">{shown.length}/{list.length}</span></h3><span className="hidden text-xs text-mute sm:inline">Tap to preview · <b className="text-ink">Use this</b> copies the prompt</span></div>
              {!compact && <div className={bare ? "sticky top-[65px] z-10 -mx-4 bg-white/95 px-4 pb-1 backdrop-blur" : ""}>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${list.length} ${tab}… (${tab === "captions" ? "bold, hindi, minimal, neon" : tab === "effects" ? "zoom, transition, price, 3d" : "warm, film, moody, teal"})`} className="mt-3 w-full rounded-full border border-line bg-paper px-4 py-2 text-sm outline-none focus:border-orange" />
                <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">{groups.map((g) => <button key={g} onClick={() => setGroup(g)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${group === g ? "bg-ink text-white" : "bg-paper-2 text-ink/70 hover:bg-line"}`}>{g}{g !== "All" && <span className="ml-1 opacity-50">{list.filter((x) => x.group === g).length}</span>}</button>)}</div>
              </div>}
              <div className={`no-scrollbar mt-3 grid flex-1 content-start grid-cols-2 gap-3 pb-2 sm:grid-cols-3 ${bare ? "xl:grid-cols-4" : "overflow-y-auto max-lg:max-h-[440px]"}`}>
                {tab === "effects" && group === "All" && !q && <button onClick={() => setFx("none")} className={`rounded-2xl border p-2 text-left text-sm ${fx === "none" ? "border-orange ring-2 ring-orange/30" : "border-line"}`}><div className="grid aspect-[4/5] place-items-center rounded-xl bg-paper-2 text-mute">No effect</div><div className="mt-2 font-semibold">None</div></button>}
                {shown.length === 0 && <p className="col-span-full py-8 text-center text-sm text-mute">Nothing matches “{q}”. Try one word, or pick a group above.</p>}
                {shown.map((x) => (
                  <div key={x.id} onClick={() => pick(x.id)} className={`group cursor-pointer rounded-2xl border p-2 transition ${sel === x.id ? "border-orange ring-2 ring-orange/30" : "border-line hover:border-ink/25"}`}>
                    <Thumb tab={tab} id={x.id} t={t} />
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <div className="min-w-0"><div className="truncate text-[13px] font-semibold">{x.title}</div><div className="mono truncate text-[10px] text-mute">{PREFIX[tab]}.{x.id}</div></div>
                      <button onClick={(e) => { e.stopPropagation(); pick(x.id); copy(`${PREFIX[tab]}.${x.id}`, x.prompt); }} className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-orange">Use this</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* preview */}
        <div className={`order-2 min-w-0 border-b border-line bg-paper-2/50 p-4 lg:order-none lg:border-b-0 ${tab === "sounds" ? "max-lg:hidden" : ""} `}><div className={bare ? "lg:sticky lg:top-[84px]" : ""}>
          <div className="mx-auto mb-3 flex w-fit rounded-full bg-white p-1 text-[11px] font-semibold shadow-sm">
            {(["clean", "footage"] as Mode[]).map((x) => (
              <button key={x} onClick={() => setMode(x)} className={`rounded-full px-3 py-1 transition ${mode === x ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}>{x === "clean" ? "Clean preview" : own ? "Your clip" : "Real footage"}</button>
            ))}
          </div>
          <div className="mx-auto max-w-[210px] lg:max-w-none">
            <PreviewPhone cap={cap} fx={fx === "none" ? "" : fx} look={look} src={src} onOwn={own} mode={mode} tab={tab} />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="mono rounded-full bg-white px-2 py-1 text-[10px]">cap.{cap}</span>
            <span className="mono rounded-full bg-white px-2 py-1 text-[10px]">look.{look}</span>
            {fx !== "none" && <span className="mono rounded-full bg-white px-2 py-1 text-[10px]">fx.{fx}</span>}
          </div>
          {current && tab !== "sounds" && <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-mute">{current.description ?? current.mood}</p>}
          <label className="mt-3 block cursor-pointer rounded-xl border border-dashed border-ink/25 p-2 text-center text-[12px] text-mute hover:border-orange hover:text-orange lg:hidden">
            <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setSrc(URL.createObjectURL(f)); setOwn(true); setMode("footage"); } }} />
            ⇪ Try it on your own clip
          </label>
        </div></div>
      </div>

      <div className={`pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm text-white shadow-xl transition ${toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
        ✓ Copied <span className="mono text-orange">{toast}</span>. Paste it into Claude
      </div>
    </div>
  );
}
