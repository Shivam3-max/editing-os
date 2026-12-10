import Image from "next/image";
import type { ReactNode } from "react";
import { box, boxTotal, bonuses, faqs, PRICE, SUPPORT_EMAIL, DAILY, TIME_OS } from "@/lib/data";
import { HeroFilm, ReelWall, CompareSlider, ChatCard, StyleTabs, IndustryExplorer, StickyBuy, LazyVideo } from "@/components/interactive";
import { LiveLibrary } from "@/components/library";
import { MotionLayer } from "@/components/motion";
import type { CSSProperties } from "react";

const v = (o: Record<string, string | number>) => o as CSSProperties;

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function Razorpay({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-label="Razorpay" role="img">
      <path d="M9.6 2 8.1 7.6l4.6-3L8.9 22h3.6L17.6 2z" fill="#3395FF" />
      <path d="M5.9 12.2 4 22h4.6l2.6-11.8z" fill="#072654" />
    </svg>
  );
}

function BuyButton({ big = false, label = "Get Editing OS" }: { big?: boolean; label?: string }) {
  return (
    <a href="/buy" className={`btn-ink inline-flex items-center gap-3 rounded-full font-semibold ${big ? "px-7 py-4 text-base" : "px-5 py-3 text-sm"}`}>
      {label} · {inr(PRICE)}
      <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#072654]"><Razorpay className="h-3 w-3" />Razorpay</span>
    </a>
  );
}

function Head({ kicker, title, sub, center = false }: { kicker: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <div className="kicker">{kicker}</div>
      <h2 className="h-display mt-3 text-[clamp(2rem,4.6vw,3.6rem)]">{title}</h2>
      {sub && <p className={`mt-4 text-lg text-ink/65 ${center ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>{sub}</p>}
    </div>
  );
}

const wrap = "mx-auto max-w-[1240px] px-5 sm:px-8";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      {/* announcement */}
      <div className="overflow-hidden bg-ink py-2 text-[12px] text-white/85">
        <div className="marquee flex w-max gap-10 whitespace-nowrap">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-10">
              <span>✦ New: live dashboard with 42 caption styles, 66 effects, 24 looks, 158 sounds</span>
              <span>✦ 158-sound SFX & beat library, royalty-free</span>
              <span>✦ Built for Claude · Mac &amp; Windows</span>
              <span>✦ Edit {DAILY} videos a day</span>
              <span>✦ One-time {inr(PRICE)} · every update free</span>
            </div>
          ))}
        </div>
      </div>

      {/* nav */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className={`${wrap} flex h-16 items-center justify-between`}>
          <a href="#" className="flex items-center gap-2.5">
            <Image src="/brand/relytask-logo-light.png" alt="RelyTask" width={600} height={136} className="h-6 w-auto" priority />
            <span className="hidden rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-white sm:inline">Editing OS</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm text-ink/70 md:flex">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#dashboard" className="hover:text-ink">Dashboard</a>
            <a href="#styles" className="hover:text-ink">Styles</a>
            <a href="#trust" className="hover:text-ink">About</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-4"><a href="/login" className="text-sm font-semibold text-ink/70 hover:text-ink">Log in</a>
          <a href="/buy" className="flex items-center gap-2 rounded-full bg-ink py-1.5 pl-4 pr-1.5 text-sm font-semibold text-white">
            <span className="hidden sm:inline">Get OS ·</span> {inr(PRICE)}
            <span className="flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] text-[#072654]"><Razorpay className="h-3 w-3" /><span className="hidden sm:inline">Secured by </span>Razorpay</span>
          </a></div>
        </div>
      </header>

      {/* hero */}
      <section className="relative">
        <div className={`${wrap} grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.15fr_.85fr] lg:pb-16 lg:pt-8`}>
          <div className="rise">
            <div className="chip inline-flex items-center gap-2 px-3 py-1 text-[12px] font-medium text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" /> Claude + Live Dashboard
            </div>
            <h1 className="hero-h h-display mt-4 text-[clamp(2.4rem,4.3vw,3.9rem)]">
              <span className="hw" style={v({"--i": 0})}>The</span>{" "}<span className="hw" style={v({"--i": 1})}>system</span>{" "}<span className="hw" style={v({"--i": 2})}>that</span>{" "}<span className="hw" style={v({"--i": 3})}>turns</span>{" "}<span className="hw" style={v({"--i": 4})}>Claude</span>{" "}<span className="hw" style={v({"--i": 5})}>from</span>{" "}<span className="strike hw" style={v({"--i": 6, "--d": "1.05s"})}>a chatbot</span>{" "}<span className="hw" style={v({"--i": 7})}>into</span>{" "}<span className="hl hw" style={v({"--i": 8, "--d": "1.6s"})}>your video editor.</span>
            </h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink/70">
              Say what you want in plain English or Hinglish. Get back finished reels with captions, motion graphics, colour and sound, in your own style. Or pick a look on your dashboard and say <b className="text-ink">“use this”</b>.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <BuyButton big />
              <a href="#how" className="inline-flex items-center gap-2 text-sm font-semibold underline decoration-orange decoration-2 underline-offset-4">See how it works ↘</a>
            </div>
            <div className="stagger mt-6 grid max-w-xl grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-white">
              <div className="p-3 sm:p-4"><div className="text-2xl font-semibold tracking-tight sm:text-3xl">{DAILY}</div><div className="text-[12px] text-mute">videos a day, one person</div></div>
              <div className="p-3 sm:p-4"><div className="text-2xl font-semibold tracking-tight sm:text-3xl">{TIME_OS.replace(" min", "")}<span className="text-base"> min</span></div><div className="text-[12px] text-mute">per reel, raw to export</div></div>
              <div className="p-3 sm:p-4"><div className="text-2xl font-semibold tracking-tight sm:text-3xl" data-count="970" data-suffix="+">970+</div><div className="text-[12px] text-mute">copy-paste prompts</div></div>
            </div>
            <p className="mt-4 text-[12px] text-mute">Needs your own Claude subscription (Pro or above), paid to Anthropic, not included in {inr(PRICE)}.</p>
          </div>

          <div className="relative mx-auto flex w-full max-w-[460px] items-start justify-center gap-4 lg:max-w-none">
            <div style={v({ "--d": "1.9s" })} className="hand absolute -top-2 left-0 z-10 hidden -rotate-6 text-[19px] leading-tight text-ink/70 lg:block">made with<br />one prompt each ↓</div>
            <HeroFilm slug="eos-kinetic" label="Kinetic promo · 20 s" sub="beat-cut type, cut-outs, SFX" className="film-in mt-10 w-1/2 max-w-[200px] -rotate-2 [--d:.55s]" />
            <HeroFilm slug="eos-documentary" label="Documentary · 60 s" sub="researched, narrated, sourced" className="film-in w-1/2 max-w-[200px] rotate-2 [--d:.8s]" />
          </div>
        </div>
      </section>

      {/* wall */}
      <section id="work" className="pb-20">
        <div className={`${wrap} mb-6 flex items-end justify-between gap-6`}>
          <div>
            <div className="kicker">Client work</div>
            <h2 className="h-display mt-2 text-[clamp(1.6rem,3vw,2.4rem)]">See what our <span className="uline">clients</span> get from it.</h2>
          </div>
          <span className="hidden text-sm text-mute sm:block">22 reels · 12 industries · tap 🔊 for sound</span>
        </div>
        <ReelWall />
      </section>

      {/* how */}
      <section id="how" className="border-y border-line bg-white py-20 lg:py-24">
        <div className={wrap}>
          <Head center kicker="How it works" title={<>If you can say the edit,<br /><span className="strike [--d:.5s]">you edit it</span> <span className="hl [--d:1.1s]">Claude makes it.</span></>} sub="Set it up once. After that, every video goes through the same three steps." />

          {/* setup once: the folder */}
          <div className="mt-14 grid items-center gap-8 rounded-[28px] bg-paper p-6 sm:p-8 lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <span className="mono rounded-full bg-ink px-3 py-1 text-[11px] text-white">00 · ONCE</span>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">One folder runs your whole studio.</h3>
              <p className="mt-3 max-w-md text-ink/65">The Setup Kit installs everything Claude needs on your Mac or PC in one command. Then you work out of a single folder: <b className="text-ink">AI VIDEO EDITOR</b>, with three folders inside it.</p>
            </div>
            <div className="stagger grid gap-3 sm:grid-cols-3">
              {[
                { n: "RAW", c: "bg-white", d: "Your footage goes here: talking heads, b-roll, screen recordings, a script.", f: ["talking-head.mov", "broll-shop.mp4", "script.txt"] },
                { n: "REFERENCE", c: "bg-peach", d: "Drop reels you love. Claude studies the pacing, captions and look.", f: ["reel-i-love-1.mp4", "reel-i-love-2.mp4", "brand-colours.png"] },
                { n: "EXPORT", c: "bg-ink text-white", d: "Finished videos land here, vertical and horizontal, mixed and ready to post.", f: ["final_9x16.mp4", "final_16x9.mp4", "captions.srt"] },
              ].map((x) => (
                <div key={x.n} className={`rounded-2xl p-4 ${x.c} ${x.n === "EXPORT" ? "" : "border border-line"}`}>
                  <div className="flex items-center gap-2"><svg viewBox="0 0 24 24" className="h-6 w-6"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2h8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill={x.n === "EXPORT" ? "#ff5a00" : "#121211"} /></svg><span className="mono text-[13px] font-semibold">{x.n}</span></div>
                  <p className={`mt-2 text-[12.5px] leading-snug ${x.n === "EXPORT" ? "text-white/65" : "text-ink/60"}`}>{x.d}</p>
                  <ul className={`mono mt-3 space-y-1 text-[10.5px] ${x.n === "EXPORT" ? "text-white/70" : "text-ink/55"}`}>{x.f.map((f) => <li key={f}>└ {f}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>

          <div className="stagger mt-6 grid gap-6 lg:grid-cols-3">
            <div className="card flex flex-col p-5">
              <div className="space-y-2 rounded-2xl bg-paper p-3">
                {[["MP4", "talking-head.mov", "transcribed"], ["MP4", "broll-shop.mp4", "ready"], ["TXT", "script.txt", "matched"], ["REF", "3 reels you love", "studied"]].map(([t, f, s]) => (
                  <div key={f} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 text-[13px]">
                    <span className={`mono rounded px-1.5 py-0.5 text-[9px] font-bold ${t === "REF" ? "bg-peach text-orange" : "bg-paper-2"}`}>{t}</span>
                    <span className="flex-1 truncate">{f}</span><span className="text-[11px] font-medium text-[#16a34a]">✓ {s}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5"><span className="mono text-sm text-orange">01</span><h3 className="mt-1 text-xl font-semibold tracking-tight">Drop in your footage</h3><p className="mt-2 text-ink/65">Put clips in RAW and a reel you like in REFERENCE. One command transcribes you, lines it up with your script and finds every pause and retake.</p></div>
            </div>
            <div className="card flex flex-col p-5">
              <div className="h-[240px]"><ChatCard /></div>
              <div className="mt-5"><span className="mono text-sm text-orange">02</span><h3 className="mt-1 text-xl font-semibold tracking-tight">Describe the edit</h3><p className="mt-2 text-ink/65">Brief Claude the way you&apos;d brief an editor. Point at a reference and say “that, but my brand”. Or tap <b className="text-ink">Use this</b> on a look in the dashboard and skip the brief.</p></div>
            </div>
            <div className="card flex flex-col p-5">
              <div className="flex h-[240px] items-end gap-3 rounded-2xl bg-ink p-3">
                <div className="w-[34%] overflow-hidden rounded-xl"><LazyVideo slug="eos-documentary" className="aspect-[9/16] w-full object-cover" /></div>
                <div className="flex-1 overflow-hidden rounded-xl"><LazyVideo slug="eos-documentary-wide" className="aspect-video w-full object-cover" /></div>
              </div>
              <div className="mt-5"><span className="mono text-sm text-orange">03</span><h3 className="mt-1 text-xl font-semibold tracking-tight">Give notes, get the final</h3><p className="mt-2 text-ink/65">Watch the draft, type your notes, render. Vertical and horizontal come out of the same edit, straight into EXPORT.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* dashboard */}
      <section id="dashboard" className="py-20 lg:py-24">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Head kicker="Claude + Dashboard" title={<>Don&apos;t <span className="strike [--d:.5s]">guess</span> the look.<br /><span className="hl [--d:1.1s]">Watch it first.</span></>} sub="Every caption style, effect, colour look and sound plays live on a real clip. Like one? Tap Use this. Your next video wears it, in your fonts and colours." />
            <p className="hand max-w-[230px] -rotate-2 text-xl text-ink/70">this is live. click around, or drop in your own clip ↓</p>
          </div>
          <div className="mt-10"><LiveLibrary /></div>
          <div className="stagger mt-8 grid gap-4 sm:grid-cols-3">
            {[["1", "Log in", "Your dashboard opens with every prompt pre-filled with your brand details."], ["2", "Watch & pick", "Every preview plays live. Tap Use this on the ones you like."], ["3", "Just ask", "Paste it, or just say “use cap.word-pop and look.warm-desi on this video”."]].map(([n, t, d]) => (
              <div key={n} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange font-semibold text-white">{n}</span>
                <div><div className="font-semibold">{t}</div><p className="mt-1 text-sm text-ink/65">{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* styles */}
      <section id="styles" className="border-y border-line bg-white py-20 lg:py-24">
        <div className={wrap}>
          <Head kicker="Signature styles" title={<>Three styles. Three prompts.<br /><span className="strike [--d:.5s]">3 hours</span> <span className="hl [--d:1.1s]">20 minutes.</span></>} sub="Each film below was made by pasting one prompt into Claude, with our skills installed. These exact prompts are in your library." />
          <div className="mt-12"><StyleTabs /></div>
        </div>
      </section>

      {/* before after */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <Head kicker="Before & after" title={<>Raw phone clip in.<br /><span className="hl">Client-ready reel out.</span></>} sub="Real client footage, as it was shot, next to what the system delivered." />
          <div className="mt-12"><CompareSlider /></div>
        </div>
      </section>

      {/* box */}
      <section id="box" className="border-y border-line bg-white py-20 lg:py-24">
        <div className={wrap}>
          <Head kicker="What you get" title={<>Everything in the <span className="hl">box.</span></>} sub={`Worth ${inr(boxTotal)} if you bought the pieces. Yours for ${inr(PRICE)}, once.`} />
          <div className="stagger mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {box.map((b, i) => (
              <div key={b.title} className={`rounded-[22px] p-6 ${i === 0 ? "bg-ink text-white sm:col-span-2 lg:col-span-1" : "border border-line bg-paper"}`}>
                <div className="flex items-center justify-between"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${i === 0 ? "bg-orange text-white" : "bg-white"}`}>{b.tag}</span><span className={`strike-sm mono text-xs ${i === 0 ? "text-white/40" : "text-mute"}`}>{inr(b.value)}</span></div>
                <h3 className="mt-4 text-xl font-semibold tracking-tight">{b.title}</h3>
                <p className={`mt-2 text-[15px] ${i === 0 ? "text-white/65" : "text-ink/65"}`}>{b.body}</p>
              </div>
            ))}
            <div className="rounded-[22px] border-2 border-dashed border-orange/50 bg-peach/40 p-6">
              <span className="rounded-full bg-orange px-2.5 py-1 text-[11px] font-semibold text-white">Free bonuses</span>
              <ul className="mt-4 space-y-2 text-[15px]">{bonuses.map((b) => <li key={b} className="flex gap-2"><span className="text-orange">✦</span>{b}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* industries */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <Head kicker="100 industries" title={<>Briefs written for <span className="hl">your business.</span></>} sub="Six ready briefs for each of 100 industries: hook reel, sales ad, testimonial, behind the scenes, tip and festival post. Pick yours." />
          <div className="mt-12"><IndustryExplorer /></div>
        </div>
      </section>

      {/* updates */}
      <section className="bg-ink py-20 text-white lg:py-24">
        <div className={wrap}>
          <div className="kicker !text-white/50">Every update, free</div>
          <h2 className="h-display mt-3 max-w-4xl text-[clamp(2rem,4.6vw,3.6rem)]">Pay {inr(PRICE)} once.<br /><span className="text-orange">Get <span className="uline">everything</span> that comes next.</span></h2>
          <p className="mt-4 max-w-2xl text-lg text-white/60">We ship new skills, prompts and looks every few weeks. They land in the setup you already own. To get them, tell Claude one line: <span className="mono rounded bg-white/10 px-2 py-0.5 text-orange">update my editing os</span></p>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <div className="stagger space-y-3">
              <div className="mono text-[11px] tracking-widest text-[#4ade80]">SHIPPED ✓</div>
              {[["Live dashboard", "Every caption, effect, look and sound playing on a real clip. Try it on your own clip too."], ["Caption library", "42 styles: word-pop, karaoke, caps slam, neon, chat bubbles, Devanagari Hindi and more."], ["Sound library", "158 royalty-free pops, risers, impacts, foley and beat loops, matched to your cuts and kept under your voice."], ["Signature styles", "Kinetic, Cinematic and Documentary skills, plus 100 industry packs."], ["Setup Kit for Mac & Windows", "One command installs the full toolchain and your Video-Editor folder."]].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-white/10 bg-white/[.04] p-5"><div className="flex items-center gap-2 font-semibold"><span className="text-[#4ade80]">●</span>{t}</div><p className="mt-1 text-sm text-white/55">{d}</p></div>
              ))}
            </div>
            <div className="stagger space-y-3">
              <div className="mono text-[11px] tracking-widest text-orange">PLANNED</div>
              {[["Batch day", "Drop a folder of footage, get back a week of reels with captions and post copy."], ["Brand kit from your Instagram", "Claude reads your grid and writes your fonts, colours and caption style for you."], ["Covers & thumbnails", "Picks your best frame and designs the cover in your brand."], ["Hook lab", "Spots a weak opening and cuts three stronger ones for you to choose from."]].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-dashed border-white/15 p-5"><div className="flex items-center gap-2 font-semibold text-white/85"><span className="text-orange">○</span>{t}</div><p className="mt-1 text-sm text-white/45">{d}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* compare */}
      <section className="py-20 lg:py-24">
        <div className={wrap}>
          <Head center kicker="The other options" title={<><span className="strike [--d:.4s]">Slow editors.</span> <span className="strike [--d:.9s]">Same templates.</span><br /><span className="hl [--d:1.5s]">Just type the edit.</span></>} sub="Hiring costs you time and money. Template apps cost you your style." />
          <div className="stagger mt-12 grid items-stretch gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
            {[
              { t: "Hiring an editor", x: [["Gone before your launch", "Mid-project, no reply."], ["Slow revisions", "One caption fix, two days, v4."], ["Their style, not yours", "Every editor brings their own habits."], ["₹3,000+ per reel", "The bill grows with every post."]] },
              { t: "RelyTask Editing OS", hero: true, x: [["Always on", "On your laptop at 2 a.m."], ["See it before you pick it", "Every style plays live on your dashboard."], ["Notes fixed in minutes", "Type the change, watch it happen."], [`${DAILY} videos a day`, "From one person and one laptop."], [`${inr(PRICE)} once`, "Plus your Claude subscription."]] },
              { t: "AI video apps", x: [["Template look", "Same captions as the whole feed."], ["Credits run out", "Then another top-up."], ["Regenerate and hope", "Little control over details."], ["Another monthly plan", "On top of the ones you pay."]] },
            ].map((c) => (
              <div key={c.t} className={`rounded-[26px] p-6 ${c.hero ? "bg-ink text-white shadow-[0_40px_80px_-30px_rgba(255,90,0,.5)] lg:-my-3 lg:p-8" : "border border-line bg-white"}`}>
                {c.hero && <div className="hand -mt-1 mb-1 text-lg text-orange">the one with taste ✓</div>}
                <div className="text-lg font-semibold">{c.t}</div>
                <ul className="mt-5 space-y-4">
                  {c.x.map(([a, b]) => (
                    <li key={a} className="flex gap-3">
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${c.hero ? "bg-orange text-white" : "bg-paper-2 text-mute"}`}>{c.hero ? "✓" : "✕"}</span>
                      <div><div className={`font-medium ${c.hero ? "" : "text-ink/80"}`}>{a}</div><div className={`text-sm ${c.hero ? "text-white/55" : "text-mute"}`}>{b}</div></div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* requirements */}
      <section className="border-y border-line bg-white py-20 lg:py-24">
        <div className={wrap}>
          <Head kicker="Requirements" title={<>What you <span className="uline">need</span> to run it.</>} />
          <div className="stagger mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[["💻", "A Mac or Windows PC", "Laptop or desktop. 8 GB RAM works, 16 GB is faster. Not phones, tablets or Chromebooks."], ["✳", "A Claude plan", "Claude Pro or above, for Claude Code. Built only for Claude. Paid to Anthropic, not to us."], ["💾", "~10 GB free space", "For the editing tools and project files on your existing drive. Long footage needs more."], ["🎬", "Your footage", "Talking heads, b-roll, screen recordings, product shots. A script if you have one."]].map(([i, t, d]) => (
              <div key={t} className="rounded-[22px] border border-line bg-paper p-6"><div className="text-2xl">{i}</div><div className="mt-4 font-semibold">{t}</div><p className="mt-1.5 text-sm text-ink/65">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* trust */}
      <section id="trust" className="py-20 lg:py-24">
        <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[420px_1fr] lg:gap-16`}>
          <div className="relative mx-auto w-full max-w-[400px]">
            <div className="relative rotate-[1.5deg] rounded-[30px] bg-orange p-3 shadow-[0_40px_80px_-30px_rgba(255,90,0,.55)]">
              <Image src="/brand/founder-shivam.jpg" alt="Shivam Bhandari, founder of RelyTask Solutions" width={640} height={641} className="aspect-square w-full rotate-[-1.5deg] rounded-[22px] object-cover" priority={false} />
            </div>
            <div className="absolute -bottom-5 -right-2 rotate-[-4deg] rounded-2xl bg-white px-4 py-2 shadow-xl">
              <div className="hand text-2xl leading-none">Shivam Bhandari</div>
              <div className="text-[11px] text-mute">Founder, RelyTask Solutions</div>
            </div>
          </div>
          <div>
            <div className="kicker">Why trust us</div>
            <h2 className="h-display mt-3 text-[clamp(2rem,4.6vw,3.4rem)]">We built it for our <span className="hl">own client work</span> first.</h2>
            <div className="mt-6 max-w-2xl space-y-4 text-lg text-ink/70">
              <p>I&apos;m Shivam Bhandari, founder of RelyTask Solutions. I started working at 15, and for the last 6 years I&apos;ve built brands, ads and content for businesses, today with a team of 60.</p>
              <p>We run this exact system on our own client edits, every day. Every video on this page was made for a paying client with it, and they&apos;re happy. Then we packaged it so you can run it on your own laptop.</p>
              <p className="font-medium text-ink">No secret AI. Good tools, put together by people who edit for a living.</p>
            </div>
            <div className="stagger mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[["6", "in branding, ads & content", " yrs"], ["15", "the age I started working", ""], ["60", "people on the team", ""], ["Daily", "on our own client edits", ""]].map(([a, b, sfx]) => (
                <div key={b} className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-semibold tracking-tight" {...(/^\d+$/.test(a) ? { "data-count": a, "data-suffix": sfx } : {})}>{a}{sfx}</div><div className="mt-1 text-[12px] leading-snug text-mute">{b}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* pricing */}
      <section id="buy" className="px-3 pb-20 sm:px-5">
        <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[36px] bg-orange px-6 py-14 text-white sm:px-12 lg:py-20">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-black/10" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <h2 className="h-display text-[clamp(2.2rem,4.2vw,3.5rem)]">Pay once.<br />Edit <span className="hl-white">{DAILY} videos</span><br className="hidden sm:block" /> a day.</h2>
              <p className="mt-4 max-w-md text-lg text-white/85">Too good to be true? Run it on your own footage and see.</p>
              <ul className="stagger mt-7 grid gap-2.5 text-[15px] sm:grid-cols-2">
                {["Live dashboard: captions, effects, looks, sounds", "Setup Kit for Mac & Windows", "970+ copy-paste prompts", "Kinetic, Cinematic & Documentary skills", "100 industry packs", "PDF handbook + every update free"].map((x) => (
                  <li key={x} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[11px] text-orange">✓</span>{x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] bg-white p-7 text-ink shadow-2xl">
              <div className="flex items-baseline gap-3"><span className="text-5xl font-semibold tracking-tight">{inr(PRICE)}</span><span className="strike-sm text-mute">{inr(boxTotal)}</span></div>
              <div className="mt-1 text-sm text-mute">One-time payment · lifetime access</div>
              <a href="/buy" className="btn-ink mt-6 flex w-full items-center justify-center gap-2 rounded-full py-4 text-base font-semibold">Get Editing OS · {inr(PRICE)}</a>
              <div className="mt-4 flex items-center justify-center gap-2 text-[13px] text-ink/70"><Razorpay /> Secure payment through <b className="text-[#072654]">Razorpay</b></div>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-[11px] text-mute">{["UPI", "Cards", "Netbanking", "Wallets"].map((x) => <span key={x} className="rounded-full bg-paper-2 px-2 py-0.5">{x}</span>)}</div>
              <p className="mt-5 border-t border-line pt-4 text-[12px] leading-relaxed text-mute">Instant access after payment. Claude subscription paid separately to Anthropic. Digital product delivered instantly, so all sales are final: no refunds. Stuck installing? {SUPPORT_EMAIL} will help you get it running.</p>
            </div>
          </div>
        </div>
      </section>

      {/* faq */}
      <section id="faq" className="pb-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[360px_1fr]`}>
          <div><div className="kicker">FAQ</div><h2 className="h-display mt-3 text-[clamp(2rem,4vw,3rem)]">Quick <span className="uline">answers.</span></h2><p className="mt-3 text-ink/65">Something else? Email <a className="underline decoration-orange underline-offset-4" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p></div>
          <div className="divide-y divide-line rounded-[22px] border border-line bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex items-center justify-between gap-4 font-medium">{f.q}<span className="plus grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-lg transition">+</span></summary>
                <p className="mt-3 text-ink/65">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-white py-10 pb-28 md:pb-10">
        <div className={`${wrap} flex flex-col gap-4 text-sm text-mute sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-center gap-3"><Image src="/brand/relytask-logo-light.png" alt="RelyTask" width={600} height={136} className="h-5 w-auto" /> <span>© 2026 RelyTask Solutions</span></div>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">{[["Terms", "/terms"], ["Privacy", "/privacy"], ["Refunds", "/refund"], ["Delivery", "/delivery"], ["Contact", "/contact"], ["Log in", "/login"]].map(([t, h]) => <a key={h} href={h} className="hover:text-ink">{t}</a>)}</nav>
          <div>Not affiliated with Anthropic. Claude is a trademark of Anthropic.</div>
        </div>
      </footer>

      <StickyBuy />
      <MotionLayer />
    </main>
  );
}
