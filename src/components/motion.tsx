"use client";

import { useEffect } from "react";

const SEL = ".hl, .hl-white, .uline, .strike, .strike-sm, .hand, .kicker, h2.h-display, .stagger, .film-in, [data-count]";

function countUp(el: HTMLElement) {
  const to = Number(el.dataset.count);
  const suffix = el.dataset.suffix ?? "";
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / 1400);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN") + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/*
 * Adds .in to animated elements once they reach the viewport.
 * Uses plain position checks (not IntersectionObserver) so clipped or
 * transparent elements are always found, and anything already scrolled past
 * (anchor jumps, reloads mid-page) is shown straight away.
 */
export function MotionLayer() {
  useEffect(() => {
    const root = document.documentElement;
    (window as unknown as { __motion?: boolean }).__motion = true;
    if (!root.classList.contains("js")) return;

    const show = (el: HTMLElement, animate: boolean) => {
      el.classList.add("in");
      el.dataset.seen = "1";
      if (el.dataset.count && animate) countUp(el);
    };
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
        if (el.dataset.seen) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.bottom < 0) show(el, false);
        else if (r.top < vh * 0.92) show(el, true);
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const mo = new MutationObserver(queue);
    mo.observe(document.body, { childList: true, subtree: true });
    const tick = setInterval(check, 800);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      mo.disconnect();
      clearInterval(tick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
