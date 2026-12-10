"use client";

/* Live previews for the extended caption, effect and look libraries.
   Everything is CSS/SVG so it renders on the clean stage and on real footage. */
import { useEffect, useState, type CSSProperties } from "react";

export const PAGES = [["Ye", "poori", "reel"], ["Claude", "ne", "edit ki"], ["sirf", "20", "minute mein"]];
export const EN = ["This whole reel", "was edited by Claude", "in just 20 minutes"];
export const HI = ["ये पूरी रील", "Claude ने एडिट की", "सिर्फ 20 मिनट में"];
export const KEY = new Set(["Claude", "20"]);
export const STEPS = 11;
const ACC = "#ff5a00";

export function useTick(ms = 380) {
  const [t, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

/* ------------------------------------------------------------ captions */
export function MoreCaption({ id, t, small = false }: { id: string; t: number; small?: boolean }) {
  const w = t % STEPS;
  const page = Math.min(2, Math.floor(w / 3));
  const at = Math.min(2, w - page * 3);
  const words = PAGES[page];
  const px = (n: number) => `${((n * (small ? 0.85 : 1)) / 3.6).toFixed(2)}cqw`;
  const key = (x: string) => KEY.has(x);
  const base: CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", pointerEvents: "none" };
  const sh = "0 3px 18px rgba(0,0,0,.55)";
  const stroke = (n: number, c = "#000") => ({ WebkitTextStroke: `${px(n)} ${c}`, paintOrder: "stroke fill" }) as CSSProperties;
  const shown = words.slice(0, at + 1);

  switch (id) {
    case "tiktok-classic":
      return <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(28), color: "#fff", ...stroke(6) }}>{words.join(" ")}</div>;
    case "creator-bold": {
      const x = words[at];
      return <div style={{ ...base, top: "52%" }}><span key={w} className="cap-slam" style={{ display: "inline-block", rotate: `${((w % 3) - 1) * 2}deg`, fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: px(52), textTransform: "uppercase", color: key(x) ? "#ffd400" : "#fff", ...stroke(7), textShadow: `0 ${px(6)} 0 #000` }}>{x}</span></div>;
    }
    case "big-yellow":
      return <div style={{ ...base, top: "58%", fontWeight: 900, fontSize: px(30), textTransform: "uppercase", color: "#fff", ...stroke(5) }}>
        {shown.map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ display: "inline-block", marginRight: px(7), color: x === "20" ? "#ffd400" : x === "Claude" ? "#22c55e" : "#fff", fontSize: x === "20" ? px(38) : undefined }}>{x}</span>)}
      </div>;
    case "outline-pop":
      return <div style={{ ...base, top: "58%", fontWeight: 900, fontSize: px(32), textTransform: "uppercase", letterSpacing: "-.02em" }}>
        {words.map((x, i) => <span key={i} style={{ marginRight: px(7), color: i <= at ? ACC : "transparent", WebkitTextStroke: `${px(2)} ${i <= at ? ACC : "#fff"}`, transition: "color .15s" }}>{x}</span>)}
      </div>;
    case "bounce-in":
      return <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(29), color: "#fff", textShadow: sh }}>
        {shown.map((x, i) => <span key={`${page}${i}`} className="cap-bounce" style={{ display: "inline-block", marginRight: px(7), color: key(x) ? ACC : "#fff" }}>{x}</span>)}
      </div>;
    case "blur-reveal":
      return <div style={{ ...base, top: "63%", fontWeight: 500, fontSize: px(21), color: "rgba(255,255,255,.95)", textShadow: "0 2px 12px rgba(0,0,0,.4)" }}><span key={page} className="cap-blur" style={{ display: "inline-block" }}>{EN[page]}</span></div>;
    case "gradient-fill":
      return <div style={{ ...base, top: "58%", fontWeight: 900, fontSize: px(32), textTransform: "uppercase" }}>
        <span key={page} className="cap-pop cap-grad" style={{ display: "inline-block", backgroundImage: `linear-gradient(90deg, ${ACC}, #ffd400, #ff3d81, ${ACC})`, backgroundSize: "300% 100%", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 3px 10px rgba(0,0,0,.45))" }}>{words.join(" ")}</span>
      </div>;
    case "boxed-white":
      return <div style={{ ...base, top: "60%", display: "flex", justifyContent: "center" }}>
        <span key={page} className="cap-boxin" style={{ background: "rgba(255,255,255,.96)", color: "#111", fontWeight: 700, fontSize: px(20), padding: `${px(5)} ${px(12)}`, borderRadius: px(10), lineHeight: 1.25 }}>{EN[page]}</span>
      </div>;
    case "minimal-lowercase":
      return <div style={{ ...base, bottom: "16%", fontWeight: 500, fontSize: px(15), color: "rgba(255,255,255,.9)", textShadow: "0 2px 10px rgba(0,0,0,.35)", letterSpacing: ".01em" }}><span key={page} className="cap-fade">{EN[page].toLowerCase()}</span></div>;
    case "handwritten":
      return <div style={{ position: "absolute", left: "12%", top: "26%", pointerEvents: "none" }}>
        <div key={page} className="cap-write hand" style={{ fontSize: px(26), color: "#fff", rotate: "-5deg", textShadow: "0 2px 8px rgba(0,0,0,.4)" }}>{["so easy!", "no editor needed", "20 min only"][page]}</div>
        <svg viewBox="0 0 120 60" style={{ width: px(90), marginLeft: px(40) }}><path className="fx-draw" d="M10 5 C 40 40, 70 45, 105 35 M105 35 l-12 -8 M105 35 l-10 10" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>
      </div>;
    case "news-ticker":
      return <>
        <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(24), color: "#fff", textShadow: sh }}>{shown.join(" ")}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: "13%", height: px(30), display: "flex", background: ACC, overflow: "hidden" }}>
          <span style={{ background: "#121211", color: "#fff", fontWeight: 900, fontSize: px(12), padding: `0 ${px(8)}`, display: "grid", placeItems: "center", zIndex: 1 }}>BREAKING</span>
          <span className="cap-ticker" style={{ whiteSpace: "nowrap", color: "#fff", fontWeight: 700, fontSize: px(13), alignSelf: "center" }}>Claude edits a full reel in 20 minutes • 10–15 videos a day • One-time ₹1,499 • </span>
        </div>
      </>;
    case "quote-card":
      return <div key={page} className="cap-fade" style={{ position: "absolute", left: "10%", right: "10%", top: "52%", pointerEvents: "none", textAlign: "left" }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: px(80), lineHeight: .6, color: ACC, opacity: .8 }}>“</div>
        <div style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: px(22), color: "#fff", lineHeight: 1.2, textShadow: "0 2px 10px rgba(0,0,0,.5)" }}>{EN[page]}.</div>
        <div style={{ fontSize: px(10), letterSpacing: ".2em", color: "rgba(255,255,255,.75)", marginTop: px(6) }}>— HAPPY CLIENT</div>
      </div>;
    case "emoji-pop":
      return <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(28), color: "#fff", textShadow: sh }}>
        {shown.map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ marginRight: px(6) }}>{x}</span>)}
        {at === 2 && <span key={`e${page}`} className="cap-bounce" style={{ display: "inline-block", fontSize: px(32) }}>{["🎬", "🤖", "⚡"][page]}</span>}
      </div>;
    case "split-colour":
      return <div style={{ ...base, top: "58%", fontWeight: 900, fontSize: px(30), textTransform: "uppercase", ...stroke(3, "#121211") }}>
        {shown.map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ display: "inline-block", marginRight: px(7), color: i % 2 ? ACC : "#fff" }}>{x}</span>)}
      </div>;
    case "underline-sweep":
      return <div style={{ ...base, top: "61%", fontWeight: 700, fontSize: px(23), color: "#fff", textShadow: sh }}>
        {words.map((x, i) => <span key={i} style={{ marginRight: px(6), position: "relative", display: "inline-block" }}>{x}{(key(x) || (i === 2 && !words.some(key))) && at >= i && <span key={`u${page}`} className="cap-uline" style={{ position: "absolute", left: 0, right: 0, bottom: `-${px(3)}`, height: px(4), background: ACC, transformOrigin: "left" }} />}</span>)}
      </div>;
    case "glitch-text":
      return <div style={{ ...base, top: "57%", fontFamily: "ui-monospace, monospace", fontWeight: 800, fontSize: px(32), textTransform: "uppercase", color: "#fff" }}>
        <span key={w} className="cap-glitch" style={{ display: "inline-block", textShadow: `${px(3)} 0 #ff2a6d, -${px(3)} 0 #05d9e8` }}>{words[at]}</span>
      </div>;
    case "retro-80s":
      return <div style={{ ...base, top: "54%", fontStyle: "italic", fontWeight: 900, fontSize: px(40), textTransform: "uppercase" }}>
        <span key={w} className="cap-slam" style={{ display: "inline-block", backgroundImage: "linear-gradient(180deg,#fff 0%,#9ad7ff 45%,#2b2d7c 50%,#ff8ad8 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: `${px(1)} #1a1b5e`, filter: "drop-shadow(0 0 10px #ff2ea6)" }}>{words[at]}</span>
      </div>;
    case "sticker-labels":
      return <div style={{ ...base, top: "56%" }}>
        <span key={w} className="cap-slap" style={{ display: "inline-block", background: page === 1 ? "#121211" : ACC, color: "#fff", border: `${px(3)} solid #fff`, borderRadius: px(10), padding: `${px(3)} ${px(10)}`, fontWeight: 900, fontSize: px(24), boxShadow: "0 6px 18px rgba(0,0,0,.35)", rotate: `${(w % 3) * 3 - 3}deg` }}>{words[at]}</span>
      </div>;
    case "condensed-tall":
      return <div style={{ ...base, top: "48%", fontFamily: "'Arial Narrow', 'Roboto Condensed', Impact, sans-serif", fontWeight: 700, fontSize: px(46), letterSpacing: ".02em", lineHeight: .95, textTransform: "uppercase", color: "#fff", transform: "scaleY(1.15)" }}>
        {shown.map((x, i) => <span key={i} style={{ color: key(x) ? ACC : "#fff", marginRight: px(8) }}>{x}</span>)}
      </div>;
    case "doc-lower":
      return <div style={{ position: "absolute", left: "9%", bottom: "16%", pointerEvents: "none", color: "rgba(255,255,255,.92)" }}>
        <div className="mono" style={{ fontSize: px(9), letterSpacing: ".2em", opacity: .8 }}>CHANDIGARH · 2026</div>
        <div style={{ width: px(30), height: 1, background: "#fff", margin: `${px(4)} 0` }} />
        <div key={page} className="cap-fade" style={{ fontSize: px(14), fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase" }}>{EN[page]}</div>
      </div>;
    case "chat-bubbles":
      return <div style={{ position: "absolute", left: "7%", right: "7%", bottom: "14%", display: "flex", flexDirection: "column", gap: px(6), pointerEvents: "none" }}>
        {EN.slice(0, page + 1).map((x, i) => <span key={i} className={i === page ? "cap-chat" : ""} style={{ alignSelf: i % 2 ? "flex-end" : "flex-start", background: i % 2 ? ACC : "#fff", color: i % 2 ? "#fff" : "#111", fontWeight: 600, fontSize: px(14), padding: `${px(6)} ${px(11)}`, borderRadius: px(16), maxWidth: "80%", boxShadow: "0 4px 14px rgba(0,0,0,.2)" }}>{x}</span>)}
      </div>;
    case "vertical-stack":
      return <div style={{ position: "absolute", left: "9%", top: "34%", pointerEvents: "none", fontWeight: 900, fontSize: px(44), lineHeight: .9, textTransform: "uppercase", letterSpacing: "-.03em", textShadow: sh }}>
        {shown.map((x, i) => <div key={`${page}${i}`} className="cap-slide" style={{ color: i === 2 ? ACC : "#fff" }}>{x}</div>)}
      </div>;
    case "wave-text":
      return <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(28), color: "#fff", textShadow: sh }}>
        {shown.map((x, i) => <span key={i} style={{ marginRight: px(7), color: key(x) ? ACC : "#fff" }}>{i === at ? x.split("").map((c, k) => <span key={k} className="cap-wave" style={{ display: "inline-block", animationDelay: `${k * 70}ms` }}>{c}</span>) : x}</span>)}
      </div>;
    case "shadow-3d": {
      const ext = Array.from({ length: 7 }, (_, i) => `${px(i + 1)} ${px(i + 1)} 0 #8a2e00`).join(",");
      return <div style={{ ...base, top: "56%", fontWeight: 900, fontSize: px(38), textTransform: "uppercase", color: "#fff" }}><span key={w} className="cap-pop" style={{ display: "inline-block", textShadow: `${ext}, ${px(10)} ${px(12)} ${px(14)} rgba(0,0,0,.45)`, color: key(words[at]) ? ACC : "#fff" }}>{words[at]}</span></div>;
    }
    case "dynamic-scale": {
      const sz = [26, 38, 22];
      return <div style={{ ...base, top: "58%", fontWeight: 800, color: "#fff", textShadow: sh }}>
        {shown.map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ display: "inline-block", marginRight: px(6), fontSize: px(sz[(i + page) % 3]), color: sz[(i + page) % 3] === 38 ? ACC : "#fff", verticalAlign: "middle" }}>{x}</span>)}
      </div>;
    }
    case "cinema-subs":
      return <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "12%", background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "12%", background: "#000", display: "grid", placeItems: "center" }}>
          <span style={{ color: "#fff6d5", fontSize: px(14), fontWeight: 500, WebkitTextStroke: `${px(.6)} #000` }}>{EN[page]}</span>
        </div>
      </>;
    case "podcast-two-line":
      return <div style={{ ...base, top: "60%", fontWeight: 700, fontSize: px(19), lineHeight: 1.45, color: "rgba(255,255,255,.7)", textShadow: sh, padding: "0 8%" }}>
        <div className="mono" style={{ fontSize: px(9), letterSpacing: ".2em", color: ACC, marginBottom: px(3) }}>{page === 1 ? "GUEST" : "HOST"}</div>
        {EN[page].split(" ").map((x, i, a) => { const on = Math.floor((at / 3) * a.length + .99) - 1 === i; return <span key={i} style={{ padding: `0 ${px(4)}`, borderRadius: px(6), background: on ? ACC : "transparent", color: on ? "#fff" : undefined, marginRight: px(2) }}>{x}</span>; })}
      </div>;
    case "hindi-devanagari":
      return <div style={{ ...base, top: "60%", fontWeight: 700, fontSize: px(28), color: "#fff", ...stroke(4) }}>
        {HI[page].split(" ").slice(0, at + 2).map((x, i) => <span key={`${page}${i}`} className="cap-pop" style={{ display: "inline-block", marginRight: px(7), color: /20|Claude/.test(x) ? ACC : "#fff" }}>{x}</span>)}
      </div>;
    case "price-callout":
      return page === 2 && at >= 1
        ? <div style={{ ...base, top: "36%" }}><span key={`p${Math.floor(t / STEPS)}`} className="cap-slam" style={{ display: "inline-block", fontWeight: 900, fontSize: px(96), color: ACC, letterSpacing: "-.04em", textShadow: "0 6px 24px rgba(0,0,0,.45)" }}>20<span style={{ fontSize: px(40) }}>min</span></span></div>
        : <div style={{ ...base, top: "60%", fontWeight: 800, fontSize: px(26), color: "#fff", textShadow: sh }}>{shown.join(" ")}</div>;
    case "neon-glow": {
      const c = page === 1 ? "#4fe3ff" : "#ff4fd8";
      return <div style={{ ...base, top: "57%", fontWeight: 700, fontSize: px(32), color: "#fff", fontFamily: "ui-rounded, 'Arial Rounded MT Bold', sans-serif" }}>
        <span key={page} className="cap-flicker" style={{ display: "inline-block", textShadow: `0 0 ${px(4)} ${c}, 0 0 ${px(12)} ${c}, 0 0 ${px(24)} ${c}`, color: "#fff" }}>{words.join(" ")}</span>
      </div>;
    }
    default:
      return null;
  }
}

/* ------------------------------------------------------------ effects */
export const MORE_VIDEO_FX: Record<string, string> = {
  "zoom-blur": "fx-zoomblur", "flash-cut": "", "rgb-split": "fx-rgb", "vhs-retro": "fx-vhs", "letterbox-bars": "", "blur-in": "fx-blurin",
  "magnifier-zoom": "", "parallax-photo": "fx-parallax", "rack-focus": "fx-rack", "pixel-reveal": "fx-blurin", "portrait-blur": "",
  "colour-pop": "fx-colourpop", duotone: "fx-duotone", "spotlight": "", "vignette-pulse": "",
};

const card = "rounded-2xl bg-white/95 text-[#121211] shadow-2xl";

export function MoreEffect({ id }: { id: string }) {
  switch (id) {
    case "zoom-blur": return <div className="fx-flash pointer-events-none absolute inset-0 !bg-white/25" />;
    case "flash-cut": return <div className="fx-flashcut pointer-events-none absolute inset-0 bg-white" />;
    case "rgb-split": return <div className="pointer-events-none absolute inset-0 fx-rgbwash" />;
    case "vhs-retro": return <div className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px)" }}><span className="mono absolute left-[7%] top-[8%] text-[14px] font-bold text-white [text-shadow:2px_0_#ff2a6d,-2px_0_#05d9e8]">PLAY ▶</span><span className="mono absolute bottom-[10%] right-[7%] text-[12px] text-white/90">DEC 10 2026</span><div className="fx-tracking absolute inset-x-0 h-[6%] bg-white/15 blur-[2px]" /></div>;
    case "film-burn": return <div className="fx-burn pointer-events-none absolute -inset-[20%]" />;
    case "letterbox-bars": return <><div className="fx-barT absolute inset-x-0 top-0 h-[13%] bg-black" /><div className="fx-barB absolute inset-x-0 bottom-0 h-[13%] bg-black" /></>;
    case "vignette-pulse": return <div className="fx-vigpulse pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.85))" }} />;
    case "blur-in": return null;
    case "iris-wipe": return <div className="fx-iris pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 45%, transparent var(--r), #121211 calc(var(--r) + 1%))" }} />;
    case "colour-wipe": return <><div className="fx-wipeA absolute inset-0 bg-[#ff5a00]" /><div className="fx-wipeB absolute inset-0 bg-[#121211]" /></>;
    case "shape-burst": return <div className="pointer-events-none absolute inset-0"><div className="absolute left-1/2 top-[38%]">{Array.from({ length: 12 }, (_, i) => <span key={i} className="fx-burstdot absolute h-3 w-3 rounded-full" style={{ background: i % 3 ? "#ff5a00" : "#ffd400", ["--a" as string]: `${i * 30}deg` }} />)}</div><div className="cap-slam absolute inset-x-0 top-[34%] text-center text-[34px] font-black text-white">WOW</div></div>;
    case "progress-bar": return <div className="absolute inset-x-0 top-0 h-[6px] bg-white/20"><div className="fx-progress h-full bg-[#ff5a00]" /></div>;
    case "subscribe-cta": return <div className="absolute inset-x-0 bottom-[22%] flex justify-center"><div className="relative"><div className="fx-ctabtn rounded-full bg-[#ff5a00] px-6 py-2.5 text-[15px] font-extrabold text-white shadow-xl">Follow for more</div><svg viewBox="0 0 24 24" className="fx-cursor absolute h-7 w-7"><path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#121211" strokeWidth="1.5" /></svg></div></div>;
    case "checklist-tick": return <div className={`absolute left-[7%] top-[14%] w-[66%] p-3 ${card}`}>{["Cut the pauses", "Add captions", "Mix the music"].map((x, i) => <div key={x} className="fx-listin flex items-center gap-2 py-1 text-[13px] font-semibold" style={{ animationDelay: `${i * .5}s` }}><svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0"><rect x="1" y="1" width="18" height="18" rx="5" fill="#e8f9ee" /><path className="fx-draw" style={{ animationDelay: `${i * .5 + .25}s` }} d="M5 10.5l3.2 3L15 6.5" stroke="#16a34a" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>{x}</div>)}</div>;
    case "bar-chart-grow": return <div className={`absolute inset-x-[8%] top-[12%] p-3 ${card}`}><div className="mono text-[9px] tracking-widest text-[#6f6a60]">HOURS PER REEL</div><div className="mt-2 flex h-[90px] items-end gap-4 px-2">{[["Editor", 100, "#cfc6b6", "3 h"], ["Apps", 55, "#cfc6b6", "1.5 h"], ["Claude", 14, "#ff5a00", "20 m"]].map(([l, h, c, v], i) => <div key={l as string} className="flex flex-1 flex-col items-center justify-end"><span className="text-[10px] font-bold">{v}</span><div className="fx-bar w-full rounded-t-md" style={{ height: `${h}%`, background: c as string, animationDelay: `${i * .15}s` }} /><span className="mt-1 text-[10px] font-semibold">{l}</span></div>)}</div></div>;
    case "notification-pop": return <div className="fx-notif absolute inset-x-[5%] top-[6%] flex items-center gap-2.5 rounded-2xl bg-white/90 p-2.5 shadow-2xl backdrop-blur"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#25d366] text-[15px] text-white">✓</span><div className="min-w-0 text-[#121211]"><div className="flex justify-between text-[11px] font-bold"><span>New order · ₹2,499</span><span className="font-normal text-[#6f6a60]">now</span></div><div className="truncate text-[11px] text-[#444]">Priya from Mohali just paid via UPI</div></div></div>;
    case "price-tag": return <div className="absolute right-[10%] top-[10%] origin-top"><div className="mx-auto h-8 w-[2px] bg-white/80" /><div className="fx-swing rounded-xl bg-[#ff5a00] px-4 py-2 text-center text-white shadow-2xl"><div className="text-[12px] line-through opacity-60">₹2,999</div><div className="text-[30px] font-black leading-none">₹1,499</div></div></div>;
    case "countdown-timer": return <Countdown />;
    case "stamp-text": return <div className="absolute inset-x-0 top-[30%] flex justify-center"><div className="fx-stamp rotate-[-12deg] border-[5px] border-double border-[#d7261e] px-4 py-1 text-[34px] font-black tracking-wider text-[#d7261e] [text-shadow:0_0_1px_#d7261e]">APPROVED</div></div>;
    case "sticker-pop": return <div className="pointer-events-none absolute inset-0"><span className="fx-sticker absolute left-[12%] top-[12%] rounded-2xl border-[5px] border-white bg-[#ffd400] px-3 py-1 text-[18px] font-black text-[#121211] shadow-xl">NEW!</span><span className="fx-sticker absolute right-[12%] top-[24%] grid h-14 w-14 place-items-center rounded-full border-[5px] border-white bg-[#ff5a00] text-[22px] shadow-xl" style={{ animationDelay: ".4s" }}>🔥</span></div>;
    case "circle-highlight": return <svg viewBox="0 0 300 533" className="pointer-events-none absolute inset-0 h-full w-full"><ellipse className="fx-draw1" cx="150" cy="262" rx="82" ry="96" stroke="#ff5a00" strokeWidth="6" fill="none" strokeLinecap="round" transform="rotate(-8 150 262)" pathLength={1} /></svg>;
    case "underline-draw": return <div className="absolute inset-x-0 top-[16%] text-center"><span className="relative inline-block text-[26px] font-black text-white [text-shadow:0_3px_14px_rgba(0,0,0,.5)]">Founder, RelyTask<svg viewBox="0 0 200 14" className="absolute -bottom-3 left-0 w-full" preserveAspectRatio="none"><path className="fx-draw1" d="M3 9 C 50 3, 120 13, 197 6" stroke="#ff5a00" strokeWidth="5" fill="none" strokeLinecap="round" pathLength={1} /></svg></span></div>;
    case "confetti-burst": return <div className="pointer-events-none absolute inset-0 overflow-hidden">{Array.from({ length: 36 }, (_, i) => <span key={i} className="fx-confetti absolute bottom-[10%] left-1/2 h-2.5 w-1.5" style={{ background: ["#ff5a00", "#ffd400", "#fff", "#22c55e", "#5ee0ff"][i % 5], ["--dx" as string]: `${((i * 37) % 200) - 100}px`, ["--dy" as string]: `${-180 - ((i * 53) % 220)}px`, ["--rot" as string]: `${i * 47}deg`, animationDelay: `${(i % 6) * 0.03}s` }} />)}</div>;
    case "hearts-float": return <div className="pointer-events-none absolute inset-y-0 right-[6%] w-[22%]">{Array.from({ length: 8 }, (_, i) => <span key={i} className="fx-heart absolute bottom-[8%] text-[22px]" style={{ left: `${(i * 23) % 70}%`, animationDelay: `${i * .38}s`, color: i % 2 ? "#ff5a00" : "#fff" }}>♥</span>)}</div>;
    case "magnifier-zoom": return <div className="fx-lens absolute left-[30%] top-[38%] h-[30%] w-[40%] overflow-hidden rounded-full border-[5px] border-white shadow-2xl" style={{ aspectRatio: "1", height: "auto", backdropFilter: "blur(0px)" }}><div className="h-full w-full" style={{ backdropFilter: "contrast(1.2)", background: "radial-gradient(circle, rgba(255,255,255,.12), transparent 70%)" }} /><span className="absolute inset-x-0 bottom-2 text-center text-[11px] font-bold text-white">2.5×</span></div>;
    case "before-after-wipe": return <div className="pointer-events-none absolute inset-0"><div className="fx-bawipe absolute inset-y-0 left-0 overflow-hidden" style={{ backdropFilter: "grayscale(1) brightness(.85)" }} /><div className="fx-bahandle absolute inset-y-0 w-[3px] bg-white shadow"><span className="absolute top-1/2 -translate-x-[45%] -translate-y-1/2 rounded-full bg-white px-1.5 py-1 text-[10px] font-bold text-[#121211]">⇆</span></div><span className="mono absolute left-3 top-[8%] rounded bg-black/60 px-1.5 text-[9px] text-white">BEFORE</span><span className="mono absolute right-3 top-[8%] rounded bg-[#ff5a00] px-1.5 text-[9px] text-white">AFTER</span></div>;
    case "grid-collage": return <div className="absolute inset-0 grid grid-cols-3 gap-[3px] bg-white p-[3px]">{Array.from({ length: 9 }, (_, i) => <div key={i} className="fx-tile rounded-sm" style={{ animationDelay: `${i * .08}s`, background: `linear-gradient(${i * 40}deg, hsl(${20 + i * 25} 60% 55%), hsl(${200 + i * 15} 35% 30%))` }} />)}</div>;
    case "film-strip": return <div className="absolute inset-x-0 top-[24%] h-[24%] -rotate-3 overflow-hidden bg-[#121211] py-2"><div className="absolute inset-x-0 top-0.5 h-1.5" style={{ background: "repeating-linear-gradient(90deg,#f6f2ea 0 6px,transparent 6px 14px)" }} /><div className="fx-strip flex h-full gap-2">{Array.from({ length: 10 }, (_, i) => <div key={i} className="aspect-[3/2] h-full shrink-0 rounded-sm" style={{ background: `linear-gradient(${i * 50}deg, hsl(${30 + i * 20} 45% 60%), hsl(${210 - i * 10} 30% 25%))` }} />)}</div><div className="absolute inset-x-0 bottom-0.5 h-1.5" style={{ background: "repeating-linear-gradient(90deg,#f6f2ea 0 6px,transparent 6px 14px)" }} /></div>;
    case "polaroid-stack": return <div className="pointer-events-none absolute inset-0">{["2019", "2022", "today"].map((y, i) => <div key={y} className="fx-polaroid absolute left-[22%] top-[14%] w-[56%] bg-white p-2 pb-7 shadow-2xl" style={{ ["--r" as string]: `${[-8, 5, -2][i]}deg`, animationDelay: `${i * .45}s` }}><div className="aspect-square" style={{ background: `linear-gradient(${i * 60 + 20}deg, hsl(${25 + i * 30} 55% 60%), hsl(${210 - i * 20} 30% 28%))` }} /><span className="hand absolute bottom-1 left-3 text-[15px] text-[#121211]">{y}</span></div>)}</div>;
    case "parallax-photo": return null;
    case "background-swap": return <div className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(160deg,#ff5a00,#7a1d00)", WebkitMaskImage: "linear-gradient(#000,#000)", mixBlendMode: "multiply", opacity: .55 }} />;
    case "portrait-blur": return <div className="pointer-events-none absolute inset-0" style={{ backdropFilter: "blur(6px)", WebkitMaskImage: "radial-gradient(ellipse 32% 40% at 50% 58%, transparent 60%, #000 75%)", maskImage: "radial-gradient(ellipse 32% 40% at 50% 58%, transparent 60%, #000 75%)" }} />;
    case "spotlight": return <div className="fx-spot pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 52%, transparent 22%, rgba(0,0,0,.72) 38%)" }} />;
    case "light-sweep": return <div className="absolute inset-x-0 top-[24%] flex justify-center [perspective:600px]"><div className="relative grid h-[120px] w-[82px] place-items-center overflow-hidden rounded-xl bg-gradient-to-b from-[#ff7a2e] to-[#c43c00] text-[11px] font-black text-white shadow-2xl">YOUR<br />PRODUCT<span className="fx-shine absolute inset-y-[-20%] w-[40%] rotate-[25deg] bg-gradient-to-r from-transparent via-white/70 to-transparent" /></div></div>;
    case "rotating-badge": return <div className="absolute right-[6%] top-[8%] h-[24%] aspect-square"><svg viewBox="0 0 100 100" className="fx-rotate h-full w-full"><defs><path id="bp" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs><circle cx="50" cy="50" r="48" fill="#ff5a00" /><text fontSize="10.5" fontWeight="800" fill="#fff" letterSpacing="1.5"><textPath href="#bp">LIMITED OFFER • 50% OFF • LIMITED OFFER •</textPath></text></svg><span className="absolute inset-0 grid place-items-center text-[22px] font-black text-white">%</span></div>;
    case "reviews-scroll": return <div className="absolute inset-x-[8%] top-[8%] h-[52%] overflow-hidden [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]"><div className="fx-reviews space-y-2">{[...Array(2)].flatMap((_, k) => ["Edits in minutes, not hours.", "My reels finally look premium.", "Best ₹1,499 I spent this year.", "Captions are spot on in Hinglish."].map((q, i) => <div key={`${k}${i}`} className={`p-2.5 ${card}`}><div className="text-[11px] text-[#ffb800]">★★★★★</div><div className="text-[12px] font-semibold leading-snug">“{q}”</div><div className="text-[9px] text-[#6f6a60]">Sample review · replace with real ones</div></div>))}</div></div>;
    case "location-pin": return <div className={`absolute inset-x-[8%] top-[10%] h-[34%] overflow-hidden ${card}`}><svg viewBox="0 0 200 120" className="h-full w-full"><rect width="200" height="120" fill="#efe9dd" /><path d="M0 70 H200 M80 0 V120 M0 30 L200 100 M140 0 L120 120" stroke="#fff" strokeWidth="6" /><path d="M0 70 H200 M80 0 V120" stroke="#ddd3c1" strokeWidth="1" /></svg><div className="absolute left-[42%] top-[30%]"><span className="fx-pulse absolute -left-3 -top-1 h-8 w-8 rounded-full bg-[#ff5a00]/40" /><span className="fx-pindrop relative block text-[28px] leading-none text-[#ff5a00]">●</span></div><span className="absolute bottom-2 left-3 rounded bg-[#121211] px-2 py-0.5 text-[10px] font-bold text-white">Sector 17, Chandigarh</span></div>;
    case "step-timeline": return <div className={`absolute left-[6%] top-[12%] w-[58%] p-3 ${card}`}>{["Drop footage", "Describe the edit", "Export"].map((x, i) => <div key={x} className="relative flex items-center gap-2.5 pb-3 last:pb-0"><span className="fx-stepdot z-10 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-[#ff5a00] text-[9px] font-bold" style={{ animationDelay: `${i * .7}s` }}>{i + 1}</span>{i < 2 && <span className="absolute left-[9px] top-5 h-[calc(100%-14px)] w-[2px] bg-[#e4ddcf]" />}<span className="text-[12px] font-semibold">{x}</span></div>)}</div>;
    case "cursor-click": return <div className="pointer-events-none absolute inset-0"><div className={`absolute inset-x-[8%] top-[12%] p-3 ${card}`}><div className="h-2 w-1/2 rounded bg-[#e4ddcf]" /><div className="mt-2 inline-block rounded-lg bg-[#121211] px-3 py-1.5 text-[11px] font-bold text-white">Export reel</div></div><svg viewBox="0 0 24 24" className="fx-cursor2 absolute h-7 w-7"><path d="M3 2l7 19 2.5-7.5L20 11z" fill="#fff" stroke="#121211" strokeWidth="1.5" /></svg><span className="fx-ripple absolute h-8 w-8 rounded-full border-2 border-[#ff5a00]" style={{ left: "16%", top: "21%" }} /></div>;
    case "lens-flare": return <div className="fx-flare pointer-events-none absolute inset-x-[-30%] top-[30%] h-[3px] bg-gradient-to-r from-transparent via-[#bfe3ff] to-transparent shadow-[0_0_24px_8px_rgba(160,210,255,.6)]" />;
    case "dust-particles": return <div className="pointer-events-none absolute inset-0">{Array.from({ length: 26 }, (_, i) => <span key={i} className="fx-dust absolute rounded-full bg-white" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: `${1 + (i % 4)}px`, height: `${1 + (i % 4)}px`, opacity: .15 + (i % 5) * .07, animationDelay: `${-(i % 7)}s`, filter: i % 6 === 0 ? "blur(1px)" : undefined }} />)}</div>;
    case "film-grain": return <div className="fx-grain pointer-events-none absolute -inset-[50%] opacity-[.22]" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='120' height='120' filter='url(%23n)'/></svg>\")" }} />;
    default: return null;
  }
}

function Countdown() {
  const t = useTick(1000);
  const s = 59 - (t % 60);
  return <div className="absolute inset-x-0 top-[14%] flex justify-center"><div className="rounded-2xl bg-[#121211]/90 px-4 py-2 text-center text-white shadow-xl"><div className="mono text-[9px] tracking-[.25em] text-white/60">OFFER ENDS IN</div><div className="mono flex gap-1 text-[30px] font-bold tabular-nums">{["02", "14", String(s).padStart(2, "0")].map((d, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <span className="text-[#ff5a00]">:</span>}<span key={i === 2 ? d : i} className={i === 2 ? "fx-flip inline-block" : ""}>{d}</span></span>)}</div></div></div>;
}

/* ------------------------------------------------------------ looks */
export const MORE_LOOKS: Record<string, { f: string; o?: CSSProperties }> = {
  "golden-hour": { f: "sepia(.18) saturate(1.15) brightness(1.06) contrast(.98)", o: { background: "radial-gradient(circle at 80% 20%,rgba(255,190,90,.45),transparent 60%)", mixBlendMode: "soft-light" } },
  "cool-blue": { f: "contrast(1.08) saturate(.95) hue-rotate(-6deg)", o: { background: "linear-gradient(180deg,rgba(60,140,220,.22),rgba(40,90,160,.18))", mixBlendMode: "soft-light" } },
  "vintage-70s": { f: "sepia(.35) saturate(.85) contrast(.9) brightness(1.05)", o: { background: "linear-gradient(180deg,rgba(255,220,120,.25),rgba(90,70,30,.25))", mixBlendMode: "soft-light" } },
  "kodak-warm": { f: "saturate(1.2) contrast(1.06) sepia(.12)", o: { background: "linear-gradient(180deg,rgba(255,140,60,.2),rgba(20,90,90,.2))", mixBlendMode: "soft-light" } },
  "fuji-green": { f: "saturate(.9) hue-rotate(10deg) contrast(.96)", o: { background: "linear-gradient(180deg,rgba(120,200,160,.18),rgba(30,80,60,.25))", mixBlendMode: "soft-light" } },
  "bleach-bypass": { f: "saturate(.5) contrast(1.4) brightness(.98)" },
  cyberpunk: { f: "saturate(1.3) contrast(1.2) hue-rotate(-20deg)", o: { background: "linear-gradient(160deg,rgba(255,40,180,.4),rgba(0,200,220,.4))", mixBlendMode: "soft-light" } },
  "matte-faded": { f: "contrast(.82) saturate(.85) brightness(1.08)", o: { background: "rgba(40,30,30,.12)", mixBlendMode: "lighten" } },
  "high-key": { f: "brightness(1.25) contrast(.85) saturate(.95)" },
  noir: { f: "grayscale(1) contrast(1.55) brightness(.85)", o: { background: "radial-gradient(ellipse at center,transparent 30%,rgba(0,0,0,.75))" } },
  "sepia-old": { f: "sepia(.9) contrast(.95) brightness(1.02) blur(.3px)", o: { background: "radial-gradient(ellipse at center,transparent 40%,rgba(40,25,10,.55))" } },
  "desert-orange": { f: "saturate(1.25) contrast(1.12) sepia(.15)", o: { background: "linear-gradient(180deg,rgba(0,160,170,.25),rgba(255,120,30,.35))", mixBlendMode: "soft-light" } },
  "forest-green": { f: "saturate(1.1) hue-rotate(8deg) brightness(1.02)", o: { background: "linear-gradient(180deg,rgba(150,220,80,.18),rgba(30,90,40,.15))", mixBlendMode: "soft-light" } },
  "rose-gold": { f: "sepia(.15) saturate(1.05) brightness(1.05)", o: { background: "linear-gradient(160deg,rgba(255,170,170,.35),rgba(230,180,120,.3))", mixBlendMode: "soft-light" } },
  "ice-white": { f: "brightness(1.15) saturate(.8) contrast(1.05) hue-rotate(-8deg)", o: { background: "rgba(200,230,255,.18)", mixBlendMode: "soft-light" } },
  "blue-hour": { f: "brightness(.9) contrast(1.1) saturate(1.1) hue-rotate(-12deg)", o: { background: "linear-gradient(180deg,rgba(30,60,160,.45),rgba(255,150,60,.15))", mixBlendMode: "soft-light" } },
};
