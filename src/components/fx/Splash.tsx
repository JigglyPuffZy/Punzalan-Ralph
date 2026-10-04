import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { brandLogo } from "../../data/site";
import { introMode, markIntroDone } from "../../lib/intro";
import { scrollToTarget, stopScroll } from "../../lib/scroll";
import { EASE } from "./Motion";

const NAME = "Ralph Punzalan";
const ROLES = ["Front-end developer", "UI/UX designer", "Video editor"];

/** Resolves when web fonts, the page itself and the 3D scene chunk are ready. */
function loadSignals(onStep: (share: number) => void) {
  const tasks: Promise<unknown>[] = [
    document.fonts?.ready ?? Promise.resolve(),
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((r) => window.addEventListener("load", r, { once: true })),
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

export function Splash() {
  const mode = useMemo(introMode, []);
  const [visible, setVisible] = useState(mode !== "none");
  const [roleIndex, setRoleIndex] = useState(0);
  const progress = useMotionValue(0);
  const percent = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const barScale = useTransform(progress, [0, 100], [0, 1]);
  const full = mode === "full";

  useEffect(() => {
    document.getElementById("boot")?.remove();
    if (mode === "none") {
      markIntroDone();
      return;
    }
    // lock scrolling and start from the top
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => stopScroll(true));
    window.scrollTo(0, 0);

    const minTime = full ? 2400 : 700;
    const maxTime = full ? 6000 : 2500;
    const started = performance.now();
    let target = 0;
    let finished = false;
    let anim = animate(progress, 0);

    const push = (to: number, duration: number) => {
      target = Math.max(target, to);
      anim.stop();
      anim = animate(progress, target, { duration, ease: [0.33, 1, 0.68, 1] });
    };
    // creep forward on its own so the counter never looks frozen
    push(full ? 30 : 60, full ? 1.2 : 0.4);

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, minTime - (performance.now() - started));
      setTimeout(() => {
        push(100, full ? 0.6 : 0.25);
        setTimeout(() => {
          markIntroDone(); // hero starts its entrance as the curtain lifts
          setVisible(false);
        }, full ? 750 : 300);
      }, wait);
    };

    loadSignals((share) => push(30 + share * 60, 0.8)).then(finish);
    const safety = setTimeout(finish, maxTime);
    const roles = full ? setInterval(() => setRoleIndex((i) => (i + 1) % ROLES.length), 650) : undefined;

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      if (roles) clearInterval(roles);
      anim.stop();
    };
  }, [mode, full, progress]);

  const handleExitComplete = () => {
    document.documentElement.style.overflow = "";
    stopScroll(false);
    scrollToTarget(0);
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {visible && (
        <motion.div
          key="splash"
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[200] overflow-hidden"
          exit={{ pointerEvents: "none" }}
        >
          {/* green curtain that trails the dark one for a layered lift */}
          <motion.div
            className="absolute inset-0 bg-green"
            initial={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0% round 0 0 48px 48px)" }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1], delay: 0.12 }}
          />
          <motion.div
            className="absolute inset-0 flex flex-col bg-[#0b1410] text-white"
            initial={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0% round 0 0 48px 48px)" }}
            transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          >
            {/* soft glow + grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-green/20 blur-[90px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_50%,black,transparent_75%)]"
            />

            <motion.div
              className="relative flex flex-1 flex-col items-center justify-center px-6 text-center"
              exit={{ y: -60, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              {/* logo with drawing ring */}
              <div className="relative h-[clamp(5rem,18vw,7.5rem)] w-[clamp(5rem,18vw,7.5rem)]">
                <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="56"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    style={{ pathLength: barScale }}
                  />
                </svg>
                <motion.img
                  src={brandLogo.src}
                  alt=""
                  className="absolute inset-[14%] h-[72%] w-[72%] rounded-full object-cover"
                  initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
                />
              </div>

              {/* name, letter by letter */}
              <h1 className="mt-8 flex flex-wrap justify-center overflow-hidden font-display text-[clamp(2.25rem,9vw,5.5rem)] font-semibold leading-none tracking-[-0.045em]">
                {NAME.split("").map((ch, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{ duration: 0.8, ease: EASE, delay: (full ? 0.25 : 0.05) + i * (full ? 0.035 : 0.012) }}
                  >
                    {ch === " " ? " " : ch}
                  </motion.span>
                ))}
                <motion.span
                  className="text-green"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14, delay: full ? 0.85 : 0.2 }}
                >
                  .
                </motion.span>
              </h1>

              {/* rotating role */}
              <div className="mt-5 h-7 overflow-hidden text-sm font-medium uppercase tracking-[0.24em] text-white/60 sm:text-base">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={roleIndex}
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    {ROLES[roleIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            {/* footer: counter + bar */}
            <motion.div
              className="relative px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-10"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-end justify-between gap-4">
                <span className="text-xs uppercase tracking-[0.22em] text-white/50">Loading portfolio</span>
                <span className="font-display text-[clamp(2.5rem,10vw,6rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                  <motion.span>{percent}</motion.span>
                  <span className="text-green">%</span>
                </span>
              </div>
              <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <motion.div style={{ scaleX: barScale }} className="h-full origin-left bg-gradient-to-r from-green-dark via-green to-lime" />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
