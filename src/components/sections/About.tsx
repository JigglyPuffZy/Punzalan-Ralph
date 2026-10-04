import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { MapPin, Quote, Sparkles } from "lucide-react";
import { lazy, useRef, useState } from "react";
import { SafeGL } from "../webgl/SafeGL";
import { aboutModes, aboutPrinciples, aboutQuote, aboutStats } from "../../data/about";
import { profileImage } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { Counter, EASE, SplitText } from "../fx/Motion";

const PortraitParticles = lazy(() => import("../webgl/PortraitParticles"));

const STEPS = ["Hello", "Build", "Design", "Edit", "In numbers"] as const;

function StepBody({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-dark">01 — About me</p>
        <SplitText
          as="h2"
          play
          className="mt-5 font-display text-[clamp(2.6rem,6.5vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-ink"
          segments={[{ text: "Hi, I'm" }, { text: "Ralph.", className: "font-serif-accent text-gradient pr-1" }]}
        />
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
          className="mt-6 max-w-lg text-lg leading-relaxed text-muted sm:text-xl"
        >
          A front-end developer, UI/UX designer and video editor from{" "}
          <span className="text-ink">Isabela, Philippines</span>. I build interfaces that are fast and accessible,
          design flows that feel obvious, and cut stories people finish watching.
        </motion.p>
      </div>
    );
  }

  if (step >= 1 && step <= 3) {
    const mode = aboutModes[step - 1];
    const Icon = mode.icon;
    return (
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-green">
            <Icon className="h-5 w-5" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-green-dark">
            0{step} — I {mode.verb}
          </span>
        </div>
        <SplitText
          as="h3"
          play
          stagger={0.03}
          className="mt-4 font-display text-[clamp(1.75rem,4.8vw,4.25rem)] sm:mt-6 font-semibold leading-[1.02] tracking-[-0.04em] text-ink text-balance"
          segments={[{ text: mode.headline }]}
        />
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
          className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:mt-6 sm:text-lg"
        >
          {mode.body}
        </motion.p>
        <ul className="mt-5 flex flex-wrap gap-2 sm:mt-7">
          {mode.tags.map((tag, i) => (
            <motion.li
              key={tag}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + i * 0.06, duration: 0.45, ease: EASE }}
              className="rounded-full border border-green/25 bg-green-pale px-3.5 py-1.5 text-sm font-medium text-green-dark"
            >
              {tag}
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-dark">04 — In numbers</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {aboutStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30, rotateX: 25, transformPerspective: 800 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 800 }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
            className="card p-4 sm:p-6"
          >
            <Counter value={stat.value} className="block font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl" />
            <span className="mt-2 block text-xs text-muted sm:text-sm">{stat.label}</span>
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
        className="mt-8 flex gap-3"
      >
        <Quote className="mt-1 h-5 w-5 shrink-0 text-green" />
        <p className="font-serif-accent text-2xl leading-snug text-ink-soft sm:text-3xl">{aboutQuote}</p>
      </motion.div>
    </div>
  );
}

function PrinciplesBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const row = [...aboutPrinciples, ...aboutPrinciples, ...aboutPrinciples];
  return (
    <div ref={ref} className="relative z-10 select-none overflow-hidden py-16" aria-label={aboutPrinciples.join(", ")}>
      {[x1, x2].map((x, r) => (
        <motion.div key={r} style={{ x }} className="flex w-max items-center gap-10 whitespace-nowrap py-2" aria-hidden="true">
          {row.map((p, i) => (
            <span key={i} className="flex items-center gap-10">
              <span
                className={cn(
                  "font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-[-0.04em]",
                  (i + r) % 2 === 0 ? "text-ink" : "text-outline font-serif-accent",
                )}
              >
                {p}
              </span>
              <span className="text-[clamp(1.5rem,4vw,3rem)] text-green">✦</span>
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * About — a pinned, scroll-driven story.
 * Left: Ralph's portrait rebuilt from particles (WebGL). Right: five short steps.
 */
export function About() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // particles gather while the section slides into view, so the real photo is ready when it pins
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start 0.95", "start 0.05"] });
  const assemble = useTransform(enter, [0, 1], [0.05, 1], { clamp: true });
  const stepValue = useTransform(scrollYProgress, (v) => Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)));
  const [step, setStep] = useState(0);
  useMotionValueEvent(stepValue, "change", (v) => setStep(v));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollToTarget(top + span * ((i + 0.5) / STEPS.length));
  };

  return (
    <>
      <section ref={ref} id="about" aria-label="About" className="relative z-10" style={{ height: `${STEPS.length * 85 + 40}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden lg:grid lg:grid-cols-2">
          {/* WebGL portrait */}
          <div className="relative h-[42svh] w-full shrink-0 lg:h-full">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(34,197,94,0.14),transparent_70%)]" />
            <SafeGL>
              <PortraitParticles src={profileImage.src} assemble={assemble} step={stepValue} />
            </SafeGL>
            <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 sm:inset-x-8 sm:bottom-8 lg:bottom-12 lg:left-12">
              <div>
                <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-ink">
                  <span className="h-2 w-2 rounded-full bg-green" /> Open to work
                </span>
                <p className="mt-2 hidden font-display text-lg font-semibold tracking-tight text-ink sm:block">R4lph Matthew Punzalan</p>
                <p className="hidden items-center gap-1 text-sm text-muted sm:flex">
                  <MapPin className="h-3.5 w-3.5" /> Isabela, Philippines
                </p>
              </div>
              <span className="hidden items-center gap-1.5 text-xs text-muted lg:flex">
                <Sparkles className="h-3.5 w-3.5 text-green" /> Hover the photo
              </span>
            </div>
          </div>

          {/* story */}
          <div className="relative flex min-h-0 flex-1 flex-col justify-center px-5 pb-6 sm:px-10 lg:pl-6 lg:pr-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))]">
            <div key={step} className="min-h-0">
              <StepBody step={step} />
            </div>

            {/* step navigation */}
            <nav aria-label="About steps" className="mt-8 hidden flex-wrap gap-2 sm:flex lg:mt-12">
              {STEPS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "relative overflow-hidden rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
                    i === step ? "border-ink bg-ink text-bg" : "border-line text-muted hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </nav>
            <div className="mt-5 h-1 w-full max-w-md shrink-0 overflow-hidden rounded-full bg-line sm:mt-4">
              <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
            </div>
          </div>
        </div>
      </section>
      <PrinciplesBand />
    </>
  );
}
