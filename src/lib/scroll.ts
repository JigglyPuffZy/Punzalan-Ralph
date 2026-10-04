import Lenis from "lenis";

let lenis: Lenis | null = null;
const state = { velocity: 0 };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scroll velocity (px per frame, smoothed by Lenis). Read from animation loops. */
export function getScrollVelocity() {
  return state.velocity;
}

export function scrollToTarget(target: string | HTMLElement | number, offset = -24) {
  if (typeof target === "string") {
    const el = target === "#home" || target === "#" ? 0 : document.querySelector<HTMLElement>(target);
    if (el === null) return;
    target = el;
  }
  if (lenis) {
    lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : offset, duration: 1.2 });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  }
}

export function stopScroll(stop: boolean) {
  if (!lenis) {
    document.documentElement.style.overflow = stop ? "hidden" : "";
    return;
  }
  if (stop) lenis.stop();
  else lenis.start();
}

/** Starts Lenis smooth scrolling + in-page anchor handling. Returns a cleanup function. */
export function initSmoothScroll() {
  const onAnchorClick = (event: MouseEvent) => {
    const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute("href");
    if (!hash || hash.length < 2) return;
    event.preventDefault();
    scrollToTarget(hash);
    history.replaceState(null, "", hash);
  };
  document.addEventListener("click", onAnchorClick);

  if (prefersReducedMotion()) {
    return () => document.removeEventListener("click", onAnchorClick);
  }

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });
  lenis.on("scroll", (instance: Lenis) => {
    state.velocity = instance.velocity;
  });

  let frame = 0;
  const raf = (time: number) => {
    lenis?.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);

  if (location.hash.length > 1) {
    const hash = location.hash;
    setTimeout(() => scrollToTarget(hash), 300);
  }

  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("click", onAnchorClick);
    lenis?.destroy();
    lenis = null;
  };
}
