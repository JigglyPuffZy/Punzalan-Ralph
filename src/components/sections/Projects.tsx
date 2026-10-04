import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowUpRight,
  Clapperboard,
  Globe,
  LayoutTemplate,
  Play,
  Smartphone,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getProjectImage, getProjectVideo } from "../../data/projectAssets";
import { projectCategories, projects, type Project, type ProjectCategory } from "../../data/projects";
import { sectionHeaders } from "../../data/site";
import { stopScroll } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE, Reveal, SectionHeader, TiltCard } from "../fx/Motion";

const categoryIcons: Record<ProjectCategory, LucideIcon> = {
  web: Globe,
  mobile: Smartphone,
  uiux: LayoutTemplate,
  cms: Sparkles,
  video: Clapperboard,
};
const categoryLabel = Object.fromEntries(projectCategories.map((c) => [c.id, c.label])) as Record<ProjectCategory, string>;

/* ------------------------------------------------------------------ */
function Media({ project, large = false, playing = false }: { project: Project; large?: boolean; playing?: boolean }) {
  const image = getProjectImage(project.id);
  const video = getProjectVideo(project.id);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (playing) void el.play().catch(() => undefined);
    else el.pause();
  }, [playing]);

  if (video) {
    return (
      <div className="relative h-full w-full bg-ink">
        <video
          ref={videoRef}
          src={video}
          muted
          loop
          playsInline
          preload="metadata"
          controls={large}
          className="h-full w-full object-cover"
        />
        {!large && (
          <span
            className={cn(
              "absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-ink shadow-xl transition-all duration-500",
              playing ? "scale-75 opacity-0" : "opacity-100",
            )}
          >
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        )}
      </div>
    );
  }

  if (image) {
    // Show the whole screenshot (object-contain) over a soft blurred copy of itself,
    // so wide, tall and square images all sit nicely in the same frame.
    return (
      <div className="relative h-full w-full overflow-hidden bg-green-pale">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl saturate-150"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-white/30 dark:from-black/10 dark:to-black/30" />
        <img
          src={image}
          alt={`${project.title} preview`}
          loading="lazy"
          className={cn(
            "relative h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(11,20,16,0.22)]",
            large ? "p-4 sm:p-6" : "p-3 sm:p-4",
          )}
        />
      </div>
    );
  }

  const Icon = categoryIcons[project.category];
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(120% 120% at 20% 10%, ${project.accent}, ${project.accentSecondary === "#111827" ? "#0b1410" : project.accentSecondary} 70%)`,
      }}
    >
      <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="relative flex flex-col items-center gap-3 text-white">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
          <Icon className="h-6 w-6" />
        </span>
        <span className="font-display text-xl font-semibold tracking-tight">{project.title}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ProjectCard({ project, wide, onOpen }: { project: Project; wide: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const mediaScale = useTransform(scrollYProgress, [0, 0.4, 1], [1.08, 1, 1]);

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 60, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className={cn(wide && "md:col-span-2")}
    >
      <TiltCard max={wide ? 3 : 5} className="group h-full rounded-[1.75rem]">
        <div
          role="button"
          tabIndex={0}
          data-cursor="Open"
          onClick={onOpen}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className={cn(
            "card flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] p-2.5 transition-[border-color,box-shadow] duration-500 hover:border-green/30 hover:shadow-[0_40px_90px_-50px_rgba(21,128,61,0.55)]",
            wide && "md:grid md:grid-cols-[1.35fr_1fr] md:items-stretch",
          )}
        >
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0% round 1.3rem)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1.3rem)" }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
            className={cn(
              "relative overflow-hidden rounded-[1.3rem] bg-bg",
              wide ? "aspect-[16/10] md:aspect-auto md:min-h-[24rem]" : "aspect-[16/10]",
            )}
          >
            <motion.div style={{ scale: mediaScale }} className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
              <Media project={project} playing={hover} />
            </motion.div>
          </motion.div>

          <div className={cn("flex flex-1 flex-col p-4 sm:p-5", wide && "md:p-8")}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {categoryLabel[project.category]}
              </span>
              {project.featured && (
                <span className="rounded-full bg-green-pale px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-green-dark">
                  Featured
                </span>
              )}
            </div>
            <h3
              className={cn(
                "mt-4 font-display font-semibold tracking-[-0.025em] text-ink",
                wide ? "text-3xl sm:text-4xl" : "text-2xl",
              )}
            >
              {project.title}
            </h3>
            {(project.role || project.period) && (
              <p className="mt-1.5 text-sm text-muted">
                {[project.role, project.period].filter(Boolean).join(" · ")}
              </p>
            )}
            {project.description && (
              <p className={cn("mt-4 leading-relaxed text-ink-soft", wide ? "line-clamp-5" : "line-clamp-2")}>
                {project.description}
              </p>
            )}
            <div className="mt-auto flex items-center justify-between gap-3 pt-6">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                View details
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-bg transition-all duration-500 group-hover:rotate-45 group-hover:bg-green group-hover:text-ink">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm font-medium text-green-dark underline-offset-4 hover:underline"
                >
                  Live site ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </TiltCard>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    stopScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      stopScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <motion.button
        aria-label="Close"
        className="absolute inset-0 bg-ink/50 backdrop-blur-md"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        data-lenis-prevent
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-surface p-3 shadow-2xl sm:rounded-[2rem]"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-bg">
          <Media project={project} large playing />
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg backdrop-blur transition-transform hover:rotate-90"
          aria-label="Close project"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="grid gap-8 p-5 sm:p-8 md:grid-cols-[1.6fr_1fr]">
          <div>
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: EASE }}
              className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl"
            >
              {project.title}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6, ease: EASE }}
              className="mt-5 text-lg leading-relaxed text-ink-soft"
            >
              {project.description ?? "Details coming soon."}
            </motion.p>
          </div>
          <motion.dl
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
            className="space-y-4 text-sm"
          >
            {[
              ["Category", categoryLabel[project.category]],
              ["Role", project.role],
              ["Timeline", project.period],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="border-b border-line pb-3">
                  <dt className="text-xs uppercase tracking-[0.16em] text-muted">{k}</dt>
                  <dd className="mt-1 font-medium text-ink">{v}</dd>
                </div>
              ))}
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="group mt-2 inline-flex w-full items-center justify-between rounded-full bg-ink py-2 pl-5 pr-2 font-semibold text-bg"
              >
                Visit live site
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green text-ink transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            )}
          </motion.dl>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Featured work: a 3D ring of projects that turns as you scroll        */
/* ------------------------------------------------------------------ */
const featuredProjects = projects.filter((p) => p.featured);

function RingCard({
  project,
  index,
  step,
  radius,
  rotation,
  onOpen,
}: {
  project: Project;
  index: number;
  step: number;
  radius: number;
  rotation: MotionValue<number>;
  onOpen: () => void;
}) {
  const angle = index * step;
  // how far this card is from facing the viewer (0 = front, 1 = back)
  const away = useTransform(rotation, (r) => {
    const a = ((((angle + r) % 360) + 540) % 360) - 180;
    return Math.min(1, Math.abs(a) / 180);
  });
  const opacity = useTransform(away, [0, 0.35, 1], [1, 0.75, 0.18]);
  const brightness = useTransform(away, (v) => `brightness(${1 - v * 0.35}) saturate(${1 - v * 0.4})`);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      data-cursor="Open"
      aria-label={`Open ${project.title}`}
      style={{
        opacity,
        filter: brightness,
        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
      }}
      className="group absolute left-1/2 top-0 -ml-[230px] h-[330px] w-[460px] overflow-hidden rounded-[1.75rem] border border-white/60 bg-surface p-2 text-left shadow-[0_40px_80px_-40px_rgba(11,20,16,0.5)] [backface-visibility:hidden]"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[1.35rem]">
        <Media project={project} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent p-5 pt-14">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green-light">
            {categoryLabel[project.category]}
          </span>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-white">{project.title}</p>
        </div>
      </div>
    </motion.button>
  );
}

function FeaturedRing({ onOpen }: { onOpen: (id: string) => void }) {
  const n = featuredProjects.length;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 20, mass: 0.6 });
  const step = 360 / n;
  // the ring snaps to the nearest project so one card always faces you
  const target = useMotionValue(0);
  const rotation = useSpring(target, { stiffness: 70, damping: 15, mass: 0.8 });
  const tilt = useTransform(smooth, [0, 0.5, 1], [8, 3, 8]);
  const radius = Math.round(230 / Math.tan(Math.PI / n)) + 60;
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))));
    setActive(i);
    target.set(-step * i);
  });
  const current = featuredProjects[active];

  return (
    <div ref={ref} className="relative hidden lg:block" style={{ height: `${n * 42 + 70}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <p className="relative z-10 mb-12 text-xs font-semibold uppercase tracking-[0.22em] text-muted">
          Featured work · keep scrolling to turn
        </p>
        <div className="relative h-[340px] w-full" style={{ perspective: 2000, perspectiveOrigin: "50% 50%" }}>
          <motion.div
            className="absolute inset-x-0 top-0 h-full"
            style={{ rotateX: tilt, rotateY: rotation, z: -radius, transformStyle: "preserve-3d" }}
          >
            {featuredProjects.map((project, i) => (
              <RingCard
                key={project.id}
                project={project}
                index={i}
                step={step}
                radius={radius}
                rotation={rotation}
                onOpen={() => onOpen(project.id)}
              />
            ))}
          </motion.div>
        </div>

        <div className="mt-10 flex w-full max-w-3xl items-center justify-between gap-6 px-6">
          <span className="font-display text-sm font-semibold tabular-nums text-muted">
            <span className="text-ink">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="min-w-0 flex-1 text-center"
            >
              <p className="truncate font-display text-2xl font-semibold tracking-tight text-ink">{current.title}</p>
              <p className="truncate text-sm text-muted">{[current.role, current.period].filter(Boolean).join(" · ")}</p>
            </motion.div>
          </AnimatePresence>
          <button
            type="button"
            onClick={() => onOpen(current.id)}
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-semibold text-bg"
          >
            View project
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-ink transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </div>
        <div className="mt-6 h-1 w-full max-w-3xl overflow-hidden rounded-full bg-line px-0">
          <motion.div style={{ scaleX: smooth }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
        </div>
      </div>
    </div>
  );
}

/** Phones / tablets: featured work as a swipeable strip. */
function FeaturedStrip({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="lg:hidden">
      <p className="container-x mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted">Featured work · swipe</p>
      <div className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(1rem,4vw)] pb-4" data-lenis-prevent>
        {featuredProjects.map((project, i) => (
          <motion.button
            key={project.id}
            type="button"
            onClick={() => onOpen(project.id)}
            initial={{ opacity: 0, rotateY: -25, x: 40 }}
            whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: EASE, delay: Math.min(i, 3) * 0.08 }}
            style={{ transformPerspective: 1000 }}
            className="relative h-[230px] w-[82vw] max-w-[380px] shrink-0 snap-center overflow-hidden rounded-[1.5rem] border border-line bg-surface p-1.5 text-left"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[1.15rem]">
              <Media project={project} />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-10">
                <p className="font-display text-lg font-semibold text-white">{project.title}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function Projects() {
  const h = sectionHeaders.projects;
  const [category, setCategory] = useState<ProjectCategory>("web");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = {} as Record<ProjectCategory, number>;
    projectCategories.forEach((cat) => (c[cat.id] = projects.filter((p) => p.category === cat.id).length));
    return c;
  }, []);
  const visible = useMemo(() => {
    const list = projects.filter((p) => p.category === category);
    return [...list.filter((p) => p.featured), ...list.filter((p) => !p.featured)];
  }, [category]);
  const openProject = projects.find((p) => p.id === openId) ?? null;
  const closeProject = useCallback(() => setOpenId(null), []);

  return (
    <section id="projects" className="relative z-10 py-28 sm:py-40">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="03"
            eyebrow={h.eyebrow}
            lead="Selected work across"
            accent="digital & video."
            subtitle={h.subtitle}
          />
        </div>
      </div>

      <div className="mt-16">
        <FeaturedRing onOpen={setOpenId} />
        <FeaturedStrip onOpen={setOpenId} />
      </div>

      <div className="container-x mt-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <h3 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              All projects <span className="font-serif-accent text-green-dark">by discipline</span>
            </h3>
            <p className="mt-2 text-muted">Pick a category, then open any card for details.</p>
          </Reveal>
          <Reveal delay={0.2} className="shrink-0">
            <div
              role="tablist"
              aria-label="Project categories"
              className="hide-scrollbar glass -mx-1 flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5"
            >
              {projectCategories.map((cat) => {
                const Icon = categoryIcons[cat.id];
                const selected = cat.id === category;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                      selected ? "text-bg" : "text-muted hover:text-ink",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="cat-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      />
                    )}
                    <Icon className="relative h-4 w-4" />
                    <span className="relative">{cat.label}</span>
                    <span
                      className={cn(
                        "relative rounded-full px-1.5 text-[11px] tabular-nums",
                        selected ? "bg-green text-ink" : "bg-line text-muted",
                      )}
                    >
                      {counts[cat.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <LayoutGroup>
          <motion.div layout className="mt-14 grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visible.map((project, i) => (
                <ProjectCard
                  key={`${category}-${project.id}`}
                  project={project}
                  wide={i === 0}
                  onOpen={() => setOpenId(project.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          <AnimatePresence>
            {openProject && <ProjectModal key={openProject.id} project={openProject} onClose={closeProject} />}
          </AnimatePresence>
        </LayoutGroup>
      </div>
    </section>
  );
}
