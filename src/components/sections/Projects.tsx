import { AnimatePresence, LayoutGroup, motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Globe,
  LayoutTemplate,
  Play,
  Smartphone,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getProjectImage, getProjectVideo } from "../../data/projectAssets";
import type { GalleryItem } from "../webgl/ProjectGallery";
import { SafeGL } from "../webgl/SafeGL";
import { projectCategories, projects, type Project, type ProjectCategory } from "../../data/projects";
import { sectionHeaders } from "../../data/site";
import { scrollToTarget, stopScroll } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE, Reveal, SectionHeader, TiltCard } from "../fx/Motion";

const ProjectGallery = lazy(() => import("../webgl/ProjectGallery"));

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
type Filter = "all" | ProjectCategory;

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desktop;
}

function FilterChips({ value, onChange, counts }: { value: Filter; onChange: (f: Filter) => void; counts: Record<Filter, number> }) {
  const options: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...projectCategories];
  return (
    <div role="tablist" aria-label="Filter projects" className="hide-scrollbar glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
      {options.map((opt) => {
        const selected = opt.id === value;
        const Icon = opt.id === "all" ? Sparkles : categoryIcons[opt.id];
        return (
          <button
            key={opt.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.id)}
            className={cn(
              "relative flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              selected ? "text-bg" : "text-muted hover:text-ink",
            )}
          >
            {selected && (
              <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
            )}
            <Icon className="relative h-4 w-4" />
            <span className="relative">{opt.label}</span>
            <span className={cn("relative rounded-full px-1.5 text-[11px] tabular-nums", selected ? "bg-green text-ink" : "bg-line text-muted")}>
              {counts[opt.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Desktop: pinned WebGL gallery that scrolls sideways on a curved screen. */
function GalleryStage({
  list,
  filter,
  setFilter,
  counts,
  onOpen,
}: {
  list: Project[];
  filter: Filter;
  setFilter: (f: Filter) => void;
  counts: Record<Filter, number>;
  onOpen: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const items: GalleryItem[] = useMemo(
    () =>
      list.map((p) => ({
        id: p.id,
        title: p.title,
        label: categoryLabel[p.category],
        image: getProjectImage(p.id),
        accent: p.accent,
        accentSecondary: p.accentSecondary,
      })),
    [list],
  );
  const shown = list[hovered ?? active] ?? list[0];

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el || list.length < 2) return;
    const clamped = Math.max(0, Math.min(list.length - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (el.offsetHeight - window.innerHeight) * (clamped / (list.length - 1)));
  };

  return (
    <div ref={ref} className="relative" style={{ height: `${Math.max(2, list.length) * 24 + 100}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div className="container-x relative z-10 flex items-end justify-between gap-6 pt-28">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-dark">03 — Projects</p>
            <h2 className="mt-3 font-display text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-none tracking-[-0.04em] text-ink">
              Selected <span className="font-serif-accent text-gradient">work</span>
            </h2>
          </div>
          <FilterChips value={filter} onChange={setFilter} counts={counts} />
        </div>

        <div className="relative min-h-0 flex-1">
          <SafeGL>
            <ProjectGallery
              key={filter}
              items={items}
              progress={progress}
              onActive={setActive}
              onHover={setHovered}
              onOpen={(i) => onOpen(list[i].id)}
            />
          </SafeGL>
        </div>

        {shown && (
          <div className="container-x relative z-10 flex items-end justify-between gap-8 pb-8">
            <div className="min-w-0 max-w-2xl">
              <motion.div key={shown.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {categoryLabel[shown.category]}
                  </span>
                  {shown.featured && (
                    <span className="rounded-full bg-green-pale px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-green-dark">Featured</span>
                  )}
                  {(shown.role || shown.period) && (
                    <span className="text-sm text-muted">{[shown.role, shown.period].filter(Boolean).join(" · ")}</span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">{shown.title}</h3>
                {shown.description && <p className="mt-1 line-clamp-2 text-muted">{shown.description}</p>}
              </motion.div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-display text-sm font-semibold tabular-nums text-muted">
                <span className="text-2xl text-ink">{String(active + 1).padStart(2, "0")}</span> / {String(list.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                disabled={active === 0}
                aria-label="Previous project"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                disabled={active === list.length - 1}
                aria-label="Next project"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onOpen(shown.id)}
                className="group inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-semibold text-bg"
              >
                View project
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-ink transition-transform duration-500 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        )}
        <div className="container-x relative z-10 pb-6">
          <div className="h-1 w-full overflow-hidden rounded-full bg-line">
            <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function Projects() {
  const h = sectionHeaders.projects;
  const desktop = useIsDesktop();
  const [filter, setFilterState] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { all: projects.length } as Record<Filter, number>;
    projectCategories.forEach((cat) => (c[cat.id] = projects.filter((p) => p.category === cat.id).length));
    return c;
  }, []);
  const list = useMemo(() => {
    const l = filter === "all" ? projects : projects.filter((p) => p.category === filter);
    return [...l.filter((p) => p.featured), ...l.filter((p) => !p.featured)];
  }, [filter]);
  const setFilter = (f: Filter) => {
    setFilterState(f);
    scrollToTarget("#projects");
  };
  const openProject = projects.find((p) => p.id === openId) ?? null;
  const closeProject = useCallback(() => setOpenId(null), []);

  return (
    <section id="projects" className="relative z-10">
      {desktop ? (
        <GalleryStage list={list} filter={filter} setFilter={setFilter} counts={counts} onOpen={setOpenId} />
      ) : (
        <div className="container-x py-28">
          <SectionHeader index="03" eyebrow={h.eyebrow} lead="Selected" accent="work." subtitle="Tap a category, then open any project for details." />
          <div className="mt-8">
            <FilterChips value={filter} onChange={setFilter} counts={counts} />
          </div>
          <LayoutGroup>
            <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {list.map((project, i) => (
                  <ProjectCard key={`${filter}-${project.id}`} project={project} wide={i === 0} onOpen={() => setOpenId(project.id)} />
                ))}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
          <Reveal className="mt-6 text-center text-sm text-muted">Showing {list.length} of {projects.length} projects</Reveal>
        </div>
      )}

      <AnimatePresence>{openProject && <ProjectModal key={openProject.id} project={openProject} onClose={closeProject} />}</AnimatePresence>
    </section>
  );
}
