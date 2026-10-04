import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useRef, useState } from "react";
import { sectionHeaders } from "../../data/site";
import { workflowPanels } from "../../data/workflow";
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
              "relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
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

/** Desktop: the section pins while each step takes its turn as you scroll. */
function PinnedStory({ panelId }: { panelId: PanelId }) {
  const panel = workflowPanels.find((p) => p.id === panelId)!;
  const steps = panel.steps;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const [index, setIndex] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setIndex(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length * 0.999))));
  });

  const step = steps[index];
  const Icon = step.icon;

  return (
    <div ref={ref} className="relative hidden lg:block" style={{ height: `${steps.length * 55 + 60}vh` }}>
      <div className="sticky top-0 flex h-screen items-center">
        <div className="container-x grid grid-cols-12 items-center gap-10">
          {/* step list */}
          <ol className="col-span-4 space-y-1">
            {steps.map((s, i) => (
              <li key={s.title}>
                <div
                  className={cn(
                    "flex items-center gap-4 rounded-2xl px-4 py-3 transition-all duration-500",
                    i === index ? "bg-surface shadow-[0_20px_50px_-30px_rgba(11,20,16,0.4)]" : "opacity-45",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-500",
                      i < index ? "bg-green text-ink" : i === index ? "bg-ink text-bg" : "border border-line text-muted",
                    )}
                  >
                    {s.step}
                  </span>
                  <span className="font-display text-lg font-medium tracking-tight text-ink">{s.title}</span>
                </div>
              </li>
            ))}
          </ol>

          {/* active step */}
          <div className="relative col-span-8">
            <div className="card relative min-h-[26rem] overflow-hidden p-10">
              <div className="bg-grid absolute inset-0 opacity-50" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${panelId}-${index}`}
                  className="relative"
                  initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  <div className="flex items-start justify-between">
                    <motion.span
                      initial={{ scale: 0.6, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.05 }}
                      className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-green"
                    >
                      <Icon className="h-7 w-7" />
                    </motion.span>
                    <span className="text-outline font-display text-[9rem] font-semibold leading-[0.8] tracking-tighter">
                      {step.step}
                    </span>
                  </div>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-green-dark">{step.tag}</p>
                  <h3 className="mt-2 font-display text-5xl font-semibold tracking-[-0.035em] text-ink">{step.title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{step.description}</p>
                </motion.div>
              </AnimatePresence>

              {/* progress */}
              <div className="absolute inset-x-10 bottom-8 h-1 overflow-hidden rounded-full bg-line">
                <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mobile / tablet: a simple vertical story. */
function StepList({ panelId }: { panelId: PanelId }) {
  const panel = workflowPanels.find((p) => p.id === panelId)!;
  return (
    <ol className="container-x relative mt-12 space-y-3 lg:hidden">
      {panel.steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.li
            key={`${panelId}-${s.title}`}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.04 * i }}
            className="card flex gap-4 p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-green">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-green-dark">
                {s.step} · {s.tag}
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.description}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

export function Workflow() {
  const h = sectionHeaders.workflow;
  const [panelId, setPanelId] = useState<PanelId>("product");
  const panel = workflowPanels.find((p) => p.id === panelId)!;

  return (
    <section id="workflow" className="relative z-10 pt-28 sm:pt-40 lg:pb-0 pb-28">
      <div className="container-x flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader index="05" eyebrow={h.eyebrow} lead={h.titleLead} accent={`${h.titleAccent}.`} subtitle={h.subtitle} />
        <Reveal delay={0.2} className="shrink-0">
          <PanelTabs value={panelId} onChange={setPanelId} />
          <p className="mt-3 text-sm text-muted lg:text-right">{panel.description}</p>
        </Reveal>
      </div>
      <PinnedStory key={panelId} panelId={panelId} />
      <StepList panelId={panelId} />
    </section>
  );
}
