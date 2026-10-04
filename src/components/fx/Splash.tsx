import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { introMode, markIntroDone } from "../../lib/intro";
import { scrollToTarget, stopScroll } from "../../lib/scroll";

/**
 * Cinematic intro, in the spirit of a streaming-service ident:
 *  1. a giant "R" draws itself in light,
 *  2. the name tracks in underneath while the page loads,
 *  3. ribbons of green light burst out of the letter,
 *  4. the camera dives through the R — its shape becomes a window that grows to reveal the site.
 */

const BG = "#050806";
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_DIVE = [0.7, 0, 0.84, 0] as const;
const RIBBON_COLORS = ["#22c55e", "#4ade80", "#16a34a", "#bef264", "#86efac", "#15803d", "#ffffff", "#a3e635"];

function loadSignals(onStep: (share: number) => void) {
  const tasks: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })),
    import("../three/Scene"),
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

type Phase = "draw" | "burst" | "dive";

export function Splash() {
  const mode = useMemo(introMode, []);
  const full = mode === "full";
  const [visible, setVisible] = useState(mode !== "none");
  const [phase, setPhase] = useState<Phase>("draw");
  const [size, setSize] = useState(() => (typeof window === "undefined" ? 300 : Math.min(window.innerWidth * 0.55, window.innerHeight * 0.5, 420)));
  const progress = useMotionValue(0);
  const percent = useTransform(progress, (v) => `${Math.round(v)}%`);
  const bar = useTransform(progress, [0, 100], [0, 1]);

  const ribbons = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        x: (Math.random() - 0.5) * 2.2,
        w: 2 + Math.random() * 10,
        h: 0.6 + Math.random() * 0.9,
        color: RIBBON_COLORS[i % RIBBON_COLORS.length],
        delay: Math.random() * 0.35,
        opacity: 0.35 + Math.random() * 0.65,
      })),
    [],
  );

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
    const onResize = () => setSize(Math.min(window.innerWidth * 0.55, window.innerHeight * 0.5, 420));
    window.addEventListener("resize", onResize);

    const minTime = full ? 2900 : 600;
    const maxTime = full ? 6500 : 2500;
    const started = performance.now();
    let target = 0;
    let anim = animate(progress, 0);
    const push = (to: number, duration: number) => {
      target = Math.max(target, to);
      anim.stop();
      anim = animate(progress, target, { duration, ease: [0.33, 1, 0.68, 1] });
    };
    push(full ? 35 : 70, full ? 1.4 : 0.4);

    const timers: ReturnType<typeof setTimeout>[] = [];
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, minTime - (performance.now() - started));
      timers.push(
        setTimeout(() => {
          push(100, 0.45);
          timers.push(setTimeout(() => setPhase("burst"), full ? 450 : 150));
          timers.push(
            setTimeout(() => {
              setPhase("dive");
              markIntroDone(); // hero starts animating while it is revealed
            }, full ? 1150 : 450),
          );
          timers.push(setTimeout(() => setVisible(false), full ? 2350 : 1500));
        }, wait),
      );
    };
    loadSignals((share) => push(35 + share * 55, 0.8)).then(finish);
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

  // shared letter geometry so the outline, fill and the mask "window" line up exactly
  const letter = {
    x: "50%",
    y: "50%",
    textAnchor: "middle" as const,
    dominantBaseline: "central" as const,
    fontFamily: "'Inter Tight', Inter, system-ui, sans-serif",
    fontWeight: 800,
    fontSize: size,
  };
  // dive through the R's stem so the screen never fills with the letter's dark bowl
  const diveOrigin = { transformBox: "fill-box" as const, transformOrigin: "24% 58%" };
  const drawLength = size * 9;

  return (
    <AnimatePresence onExitComplete={restoreScroll}>
      {visible && (
        <motion.div
          key="splash"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[200]"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ pointerEvents: phase === "dive" ? "none" : "auto" }}
        >
          <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <mask id="splash-window">
                <rect width="100%" height="100%" fill="white" />
                <motion.text
                  {...letter}
                  fill="black"
                  style={diveOrigin}
                  initial={{ scale: 0 }}
                  animate={phase === "dive" ? { scale: [1, 1.15, 70] } : { scale: 0 }}
                  transition={phase === "dive" ? { duration: 1.25, times: [0, 0.18, 1], ease: EASE_DIVE } : { duration: 0 }}
                >
                  R
                </motion.text>
              </mask>
              <linearGradient id="splash-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#bef264" />
                <stop offset="50%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>
              <radialGradient id="splash-glow">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.35" />
                <stop offset="70%" stopColor="#22c55e" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* the dark screen, with an R-shaped window that opens during the dive */}
            <rect width="100%" height="100%" fill={BG} mask="url(#splash-window)" />
            <motion.circle
              cx="50%"
              cy="50%"
              r={size * 0.9}
              fill="url(#splash-glow)"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: phase === "dive" ? 0 : 1, scale: phase === "burst" ? 1.3 : 1 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />

            {/* 1. outline draws in */}
            <motion.text
              {...letter}
              fill="none"
              stroke="url(#splash-stroke)"
              strokeWidth={Math.max(1.5, size / 160)}
              strokeDasharray={drawLength}
              initial={{ strokeDashoffset: drawLength, opacity: 1 }}
              animate={{ strokeDashoffset: 0, opacity: phase === "dive" ? 0 : 1 }}
              transition={{
                strokeDashoffset: { duration: full ? 1.8 : 0.5, ease: [0.65, 0, 0.35, 1], delay: 0.15 },
                opacity: { duration: 0.2 },
              }}
            >
              R
            </motion.text>
            {/* 2. then fills with light */}
            <motion.text
              {...letter}
              fill="url(#splash-stroke)"
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "dive" ? 0 : 1 }}
              transition={{ duration: phase === "dive" ? 0.15 : 0.9, delay: phase === "dive" ? 0 : full ? 1.35 : 0.35 }}
              style={{ filter: "drop-shadow(0 0 24px rgba(34,197,94,0.45))" }}
            >
              R
            </motion.text>
          </svg>

          {/* 3. light ribbons burst out of the letter */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ width: size * 1.2, height: size * 1.4 }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ transformOrigin: "30% 55%" }}
              animate={phase === "dive" ? { scale: 14, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={phase === "dive" ? { duration: 1.1, ease: EASE_DIVE } : { duration: 0 }}
            >
              {ribbons.map((r, i) => (
                <motion.span
                  key={i}
                  className="absolute top-1/2 rounded-full"
                  style={{
                    left: `${50 + r.x * 25}%`,
                    width: r.w,
                    height: `${r.h * 100}%`,
                    marginTop: `-${r.h * 50}%`,
                    background: `linear-gradient(to bottom, transparent, ${r.color}, transparent)`,
                    mixBlendMode: "screen",
                  }}
                  initial={{ scaleY: 0, opacity: 0 }}
                  animate={
                    phase === "draw"
                      ? { scaleY: 0, opacity: 0 }
                      : { scaleY: [0, 1.2, 1], opacity: [0, r.opacity, r.opacity * 0.8], x: [0, (r.x * size) / 6] }
                  }
                  transition={{ duration: 0.7, delay: r.delay, ease: EASE_OUT }}
                />
              ))}
            </motion.div>
          </div>

          {/* name + loading */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 flex flex-col items-center px-6 text-center"
            style={{ top: `calc(50% + ${size * 0.62}px)` }}
            animate={{ opacity: phase === "draw" ? 1 : 0, y: phase === "draw" ? 0 : 20 }}
            transition={{ duration: 0.4 }}
          >
            <motion.p
              className="font-display text-[clamp(1rem,3.4vw,1.6rem)] font-semibold uppercase text-white"
              initial={{ opacity: 0, letterSpacing: "1em", filter: "blur(8px)" }}
              animate={{ opacity: 1, letterSpacing: "0.32em", filter: "blur(0px)" }}
              transition={{ duration: full ? 1.6 : 0.4, ease: EASE_OUT, delay: full ? 0.9 : 0.1 }}
            >
              Ralph Punzalan
            </motion.p>
            <motion.p
              className="mt-3 text-[11px] uppercase tracking-[0.3em] text-white/45 sm:text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: full ? 1.6 : 0.2 }}
            >
              Developer · Designer · Editor
            </motion.p>
          </motion.div>

          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-8"
            animate={{ opacity: phase === "draw" ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.24em] text-white/40">
              <span>Loading portfolio</span>
              <motion.span className="tabular-nums text-white/70">{percent}</motion.span>
            </div>
            <div className="mt-3 h-px w-full overflow-hidden bg-white/10">
              <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-gradient-to-r from-green-dark via-green to-lime" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
