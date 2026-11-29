import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { sectionHeaders } from "../../data/site";
import { workflowPanels, type WorkflowStep } from "../../data/workflow";
import { useIsDesktop } from "../../lib/useMedia";
import { cn } from "../../lib/utils";
import { EASE, Reveal, SectionHeader } from "../fx/Motion";

type PanelId = (typeof workflowPanels)[number]["id"];

function PanelTabs({ value, onChange }: { value: PanelId; onChange: (id: PanelId) => void }) {
  return (
    <div role="tablist" aria-label="Workflow type" className="glass inline-flex rounded-full p-1.5">
      {workflowPanels.map((panel) => {
        const selected = panel.id === value;
        return (
          <button
            key={panel.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(panel.id)}
            className={cn(
              "relative rounded-full px-4 py-2.5 text-sm font-medium transition-colors sm:px-5",
              selected ? "text-bg" : "text-muted hover:text-ink",
            )}
          >
            {selected && (
              <motion.span
                layoutId="workflow-pill"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative">{panel.title}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop — pinned horizontal track                                   */
/* ------------------------------------------------------------------ */
function TrackCard({ step, index, count, progress }: { step: WorkflowStep; index: number; count: number; progress: MotionValue<number> }) {
  const t = count > 1 ? index / (count - 1) : 0;
  const lit = useTransform(progress, [t - 0.18, t - 0.02], [0, 1]);
  const opacity = useTransform(lit, [0, 1], [0.35, 1]);
  const y = useTransform(lit, [0, 1], [index % 2 ? -28 : 28, 0]);
  const scale = useTransform(lit, [0, 1], [0.92, 1]);
  const Icon = step.icon;

  return (
    <motion.li style={{ opacity }} className="relative w-[360px] shrink-0 pt-14">
      {/* node on the rail */}
      <div className="absolute left-7 top-0 flex h-7 w-7 -translate-x-1/2 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-line bg-surface" />
        <motion.span style={{ scale: lit, opacity: lit }} className="absolute inset-0 rounded-full bg-green shadow-[0_0_0_6px_rgba(34,197,94,0.15),0_0_24px_rgba(34,197,94,0.55)]" />
        <span className="relative text-[10px] font-bold text-ink">{step.step}</span>
      </div>

      <motion.article style={{ y, scale }} className="card group relative h-[340px] overflow-hidden p-7 transition-[border-color,translate] duration-500 hover:-translate-y-1.5 hover:border-green/35">
        <span
          aria-hidden="true"
          className="text-outline pointer-events-none absolute -right-3 -top-6 font-display text-[9rem] font-semibold leading-none tracking-[-0.06em] transition-transform duration-700 group-hover:-translate-x-2"
        >
          {step.step}
        </span>
        <div className="relative flex h-full flex-col">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-green transition-transform duration-500 group-hover:rotate-[-10deg] group-hover:scale-110">
            <Icon className="h-6 w-6" />
          </span>
          <p className="mt-auto text-[11px] font-semibold uppercase tracking-[0.22em] text-green-dark">{step.tag}</p>
          <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">{step.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{step.description}</p>
        </div>
      </motion.article>
    </motion.li>
  );
}

function HorizontalTrack({ panelId }: { panelId: PanelId }) {
  const steps = workflowPanels.find((p) => p.id === panelId)!.steps;
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth + 80));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [panelId]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const x = useTransform(progress, (v) => -v * distance);
  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIndex(Math.min(steps.length - 1, Math.round(v * (steps.length - 1)))));

  return (
    <div ref={ref} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="container-x mb-8 flex items-center justify-between">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-muted">
            Step <span className="text-ink tabular-nums">{steps[index].step}</span> / {String(steps.length).padStart(2, "0")}
          </p>
          <div className="h-1 w-56 overflow-hidden rounded-full bg-line">
            <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
          </div>
        </div>

        <motion.div style={{ x }} className="relative will-change-transform">
          <ol ref={trackRef} className="relative flex w-max gap-8 pl-[max(1.5rem,calc((100vw-1280px)/2+2.5rem))] pr-24">
            {/* rail */}
            <div aria-hidden="true" className="absolute left-[max(1.5rem,calc((100vw-1280px)/2+2.5rem))] right-24 top-[13px] h-0.5 rounded-full bg-line">
              <motion.div style={{ scaleX: progress }} className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-green-light via-green to-green-dark" />
            </div>
            {steps.map((s, i) => (
              <TrackCard key={s.title} step={s} index={i} count={steps.length} progress={progress} />
            ))}
          </ol>
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile — stacking sticky cards                                      */
/* ------------------------------------------------------------------ */
function StackCard({ step, index, count, progress }: { step: WorkflowStep; index: number; count: number; progress: MotionValue<number> }) {
  const Icon = step.icon;
  const start = index / count;
  const scale = useTransform(progress, [start, 1], [1, 1 - (count - index) * 0.035]);
  const dim = useTransform(progress, [start, Math.min(1, start + 1 / count)], [0, index === count - 1 ? 0 : 0.12]);
  const dark = index % 2 === 0;

  return (
    <li className="sticky h-[62svh]" style={{ top: `calc(6rem + ${index * 12}px)` }}>
      <motion.article
        style={{ scale }}
        initial={{ opacity: 0, y: 60, rotate: index % 2 ? 3 : -3 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ type: "spring", stiffness: 110, damping: 18 }}
        className={cn(
          "relative origin-top overflow-hidden rounded-[1.75rem] p-6 shadow-[0_-20px_50px_-30px_rgba(11,20,16,0.45)]",
          dark ? "bg-ink text-bg" : "card",
        )}
      >
        {dark && <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-green/30 blur-3xl" />}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -bottom-6 right-2 font-display text-[7.5rem] font-semibold leading-none tracking-[-0.06em]",
            dark ? "text-white/[0.06]" : "text-outline",
          )}
        >
          {step.step}
        </span>
        <div className="relative">
          <div className="flex items-center justify-between">
            <motion.span
              initial={{ scale: 0.4, rotate: -45 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
              className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", dark ? "bg-green text-ink" : "bg-ink text-green")}
            >
              <Icon className="h-5 w-5" />
            </motion.span>
            <span className={cn("rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]", dark ? "bg-white/10 text-green-light" : "bg-green-pale text-green-dark")}>
              {step.tag}
            </span>
          </div>
          <h3 className={cn("mt-8 font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.03em]", dark ? "text-bg" : "text-ink")}>{step.title}</h3>
          <p className={cn("mt-2 pb-10 text-[15px] leading-relaxed", dark ? "text-bg/70" : "text-muted")}>{step.description}</p>
        </div>
        <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-black" />
      </motion.article>
    </li>
  );
}

function CardStack({ panelId }: { panelId: PanelId }) {
  const steps = workflowPanels.find((p) => p.id === panelId)!.steps;
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <ol ref={ref} className="relative mt-10 px-4">
      {steps.map((s, i) => (
        <StackCard key={s.title} step={s} index={i} count={steps.length} progress={scrollYProgress} />
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
export function Workflow() {
  const h = sectionHeaders.workflow;
  const desktop = useIsDesktop();
  const [panelId, setPanelId] = useState<PanelId>("product");
  const panel = workflowPanels.find((p) => p.id === panelId)!;

  return (
    <section id="workflow" className="relative z-10 bg-bg pb-20 pt-28 sm:pt-40 lg:pb-0">
      <div className="container-x flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow={h.eyebrow} lead={h.titleLead} accent={`${h.titleAccent}.`} subtitle={h.subtitle} />
        <Reveal delay={0.2} className="shrink-0">
          <PanelTabs value={panelId} onChange={setPanelId} />
          <motion.p
            key={panelId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="mt-3 text-sm text-muted lg:text-right"
          >
            {panel.description}
          </motion.p>
        </Reveal>
      </div>
      {desktop ? <HorizontalTrack key={panelId} panelId={panelId} /> : <CardStack key={panelId} panelId={panelId} />}
    </section>
  );
}
