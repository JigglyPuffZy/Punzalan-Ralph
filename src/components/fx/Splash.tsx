import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { introMode, markIntroDone } from "../../lib/intro";
import { scrollToTarget, stopScroll } from "../../lib/scroll";
import { useIsDesktop } from "../../lib/useMedia";

/**
 * Streaming-service ident, built around an "R" made of three ribbons (like the famous "N"):
 *  1. on pure black, the ribbons unfold one after another — stem rises, bowl sweeps, leg drops —
 *     while the letter slowly drifts toward the camera,
 *  2. "ta-dum": the letter punches and light runs down the stem,
 *  3. the camera dives into the stem, which splits into hundreds of coloured light fibres that
 *     rush past and dissolve into the site.
 *
 * Only transform/opacity are animated, so it stays smooth on phones.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const UNFOLD = [0.65, 0, 0.35, 1] as const;
const DIVE = [0.7, 0, 0.84, 0] as const;
const FIBRE_COLORS = ["#22c55e", "#16a34a", "#4ade80", "#15803d", "#86efac", "#bef264", "#065f46", "#a3e635", "#10b981", "#14532d", "#d9f99d", "#34d399"];

function loadSignals(onStep: (share: number) => void) {
  const tasks: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })),
  ];
  let finished = 0;
  return Promise.all(
    tasks.map((t) =>
      t.catch(() => undefined).then(() => {
        finished += 1;
        onStep(finished / tasks.length);
      }),
    ),
  );
}

type Phase = "unfold" | "tadum" | "dive";

/** The ribbon "R". viewBox is 100 × 140. */
function RibbonR({ phase, full }: { phase: Phase; full: boolean }) {
  const d = full ? 1 : 0.4; // speed factor for repeat visits
  const fb = (o: string) => ({ transformBox: "fill-box" as const, transformOrigin: o });
  return (
    <svg viewBox="0 0 100 140" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="r-stem" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#15803d" />
          <stop offset="0.55" stopColor="#22c55e" />
          <stop offset="1" stopColor="#16a34a" />
        </linearGradient>
        <linearGradient id="r-bowl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4ade80" />
          <stop offset="1" stopColor="#15803d" />
        </linearGradient>
        {/* the "fold": darker where the leg tucks under the bowl */}
        <linearGradient id="r-leg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#052e16" />
          <stop offset="0.35" stopColor="#15803d" />
          <stop offset="1" stopColor="#22c55e" />
        </linearGradient>
        <linearGradient id="r-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="r-stem-clip">
          <rect x="8" y="0" width="26" height="140" />
        </clipPath>
      </defs>

      {/* leg (drawn first so it sits under the bowl, like the N's middle stroke) */}
      <motion.polygon
        points="42,70 66,70 98,140 72,140"
        fill="url(#r-leg)"
        style={fb("50% 0%")}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.55 * d, ease: UNFOLD, delay: 1.05 * d }}
      />
      {/* bowl */}
      <motion.path
        d="M30 0 H58 A37 37 0 0 1 58 78 H30 V54 H56 A15 15 0 0 0 56 24 H30 Z"
        fill="url(#r-bowl)"
        style={fb("0% 50%")}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6 * d, ease: UNFOLD, delay: 0.55 * d }}
      />
      {/* stem */}
      <motion.rect
        x="8"
        y="0"
        width="26"
        height="140"
        fill="url(#r-stem)"
        style={fb("50% 100%")}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.6 * d, ease: UNFOLD, delay: 0.1 * d }}
      />
      {/* light running down the stem on "ta-dum" */}
      <g clipPath="url(#r-stem-clip)">
        <motion.rect
          x="8"
          y="-60"
          width="26"
          height="60"
          fill="url(#r-shine)"
          initial={{ y: 0, opacity: 0 }}
          animate={phase === "unfold" ? { y: 0, opacity: 0 } : { y: 260, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
        />
      </g>
    </svg>
  );
}

export function Splash() {
  const mode = useMemo(introMode, []);
  const full = mode === "full";
  const desktop = useIsDesktop();
  const [visible, setVisible] = useState(mode !== "none");
  const [phase, setPhase] = useState<Phase>("unfold");
  const progress = useMotionValue(0);
  const bar = useTransform(progress, [0, 100], [0, 1]);

  const [h, setH] = useState(() => (typeof window === "undefined" ? 300 : Math.min(window.innerHeight * 0.42, window.innerWidth * 0.62 * 1.4, 380)));

  // light fibres the stem breaks into
  const fibres = useMemo(() => {
    const count = desktop ? 70 : 40;
    let x = 0;
    return Array.from({ length: count }, (_, i) => {
      const w = 0.4 + Math.random() * 2.6;
      const item = {
        left: x,
        width: w,
        color: FIBRE_COLORS[(i * 7) % FIBRE_COLORS.length],
        shift: (Math.random() - 0.5) * 30,
        delay: Math.random() * 0.25,
        bright: Math.random() > 0.82,
      };
      x += w + Math.random() * 0.6;
      return item;
    }).map((f, _, all) => {
      const total = all[all.length - 1].left + all[all.length - 1].width;
      return { ...f, left: (f.left / total) * 100, width: (f.width / total) * 100 };
    });
  }, [desktop]);

  useEffect(() => {
    document.getElementById("boot")?.remove();
    if (mode === "none") {
      markIntroDone();
      return;
    }
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => stopScroll(true));
    window.scrollTo(0, 0);
    const onResize = () => setH(Math.min(window.innerHeight * 0.42, window.innerWidth * 0.62 * 1.4, 380));
    window.addEventListener("resize", onResize);

    const minTime = full ? 2100 : 700;
    const maxTime = full ? 6000 : 2200;
    const started = performance.now();
    let target = 0;
    let anim = animate(progress, 0);
    const push = (to: number, duration: number) => {
      target = Math.max(target, to);
      anim.stop();
      anim = animate(progress, target, { duration, ease: [0.33, 1, 0.68, 1] });
    };
    push(full ? 40 : 70, full ? 1.2 : 0.35);

    const timers: ReturnType<typeof setTimeout>[] = [];
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, minTime - (performance.now() - started));
      timers.push(
        setTimeout(() => {
          push(100, 0.3);
          setPhase("tadum");
          timers.push(
            setTimeout(() => {
              setPhase("dive");
              markIntroDone();
            }, 700),
          );
          timers.push(setTimeout(() => setVisible(false), 700 + 1500));
        }, wait),
      );
    };
    loadSignals((share) => push(40 + share * 50, 0.8)).then(finish);
    timers.push(setTimeout(finish, maxTime));

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", onResize);
      anim.stop();
    };
  }, [mode, full, progress]);

  const restoreScroll = () => {
    document.documentElement.style.overflow = "";
    stopScroll(false);
    scrollToTarget(0);
  };

  const diving = phase === "dive";
  const w = (h * 100) / 140;
  // centre of the stem, as a fraction of the letter box — the camera flies into it
  const stemOrigin = "21% 50%";

  return (
    <AnimatePresence onExitComplete={restoreScroll}>
      {visible && (
        <motion.div
          key="splash"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[200] overflow-hidden"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ pointerEvents: diving ? "none" : "auto" }}
        >
          {/* black backdrop: dissolves at the end of the dive */}
          <motion.div
            className="absolute inset-0 bg-black"
            animate={{ opacity: diving ? 0 : 1 }}
            transition={{ duration: 0.6, delay: diving ? 0.85 : 0, ease: "easeIn" }}
          />

          {/* light fibres: the inside of the stem, revealed as we dive in */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 will-change-transform"
            initial={{ opacity: 0, scaleX: 0.35 }}
            animate={diving ? { opacity: [0, 1, 1, 0], scaleX: [0.35, 1, 1.6, 2.6], scaleY: [1, 1, 1.05, 1.15] } : { opacity: 0, scaleX: 0.35 }}
            transition={diving ? { duration: 1.45, times: [0, 0.32, 0.7, 1], ease: "easeInOut", delay: 0.2 } : { duration: 0 }}
          >
            {fibres.map((f, i) => (
              <motion.span
                key={i}
                className="absolute inset-y-0"
                style={{
                  left: `${f.left}%`,
                  width: `${f.width}%`,
                  background: f.bright
                    ? `linear-gradient(to bottom, transparent, #ffffff 40%, ${f.color} 60%, transparent)`
                    : `linear-gradient(to bottom, transparent 0%, ${f.color} 25%, ${f.color} 75%, transparent 100%)`,
                }}
                initial={{ x: 0, scaleY: 0.6 }}
                animate={diving ? { x: f.shift, scaleY: 1 } : { x: 0, scaleY: 0.6 }}
                transition={{ duration: 1.2, ease: EASE, delay: diving ? 0.2 + f.delay : 0 }}
              />
            ))}
          </motion.div>

          {/* the letter */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              className="relative will-change-transform"
              style={{ width: w, height: h, transformOrigin: stemOrigin }}
              initial={{ scale: 0.82 }}
              animate={
                diving
                  ? { scale: 22, opacity: [1, 1, 0] }
                  : phase === "tadum"
                    ? { scale: [0.94, 1.02, 0.97], opacity: 1 }
                    : { scale: 0.94, opacity: 1 }
              }
              transition={
                diving
                  ? { duration: 0.9, ease: DIVE, opacity: { duration: 0.9, times: [0, 0.6, 1] } }
                  : phase === "tadum"
                    ? { duration: 0.6, times: [0, 0.3, 1], ease: "easeOut" }
                    : { duration: full ? 3.2 : 1.2, ease: "linear" } // slow push toward the camera
              }
            >
              {/* shadow that lifts the letter off the black */}
              <motion.div
                aria-hidden="true"
                className="absolute -inset-[30%] rounded-full"
                style={{ background: "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: phase === "tadum" ? 1 : 0.6 }}
                transition={{ duration: phase === "tadum" ? 0.3 : 1.6, delay: phase === "unfold" ? 0.6 : 0 }}
              />
              <RibbonR phase={phase} full={full} />
            </motion.div>
          </div>

          {/* name */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 flex justify-center px-6"
            style={{ top: `calc(50% + ${h / 2 + 34}px)` }}
            animate={{ opacity: phase === "unfold" ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <p aria-hidden="true" className="flex font-display text-[clamp(0.8rem,2.6vw,1.05rem)] font-semibold uppercase tracking-[0.5em] text-white/80">
              {"Ralph Punzalan".split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE, delay: (full ? 1.5 : 0.35) + i * (full ? 0.035 : 0.01) }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </p>
          </motion.div>

          {/* loading bar */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-[max(2rem,env(safe-area-inset-bottom))]"
            animate={{ opacity: phase === "unfold" ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="h-[2px] w-28 overflow-hidden rounded-full bg-white/10 sm:w-40">
              <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-green" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
