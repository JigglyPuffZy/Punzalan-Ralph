import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getProjectImage, getProjectVideo } from "../../data/projectAssets";
import { projectCategories, projects, type Project, type ProjectCategory } from "../../data/projects";
import { sectionHeaders } from "../../data/site";
import { stopScroll } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE, Reveal, SectionHeader, TiltCard } from "../fx/Motion";
import { StudioPreview } from "./StudioPreview";

const categoryLabel = Object.fromEntries(projectCategories.map((c) => [c.id, c.label])) as Record<ProjectCategory, string>;

/** Projects shown before the visitor chooses to expand the list. */
const INITIAL_COUNT = 6;

/** A decorative, scaled desktop viewport. Unmount offscreen sites to stop their animations. */
function LiveSitePreview({ url, title, large }: { url: string; title: string; large: boolean }) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    size.observe(element);
    visibility.observe(element);
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      size.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={container} aria-hidden="true" className={cn("pointer-events-none absolute overflow-hidden rounded-lg", large ? "inset-4 sm:inset-6" : "inset-3 sm:inset-4")}>
      {visible && pageVisible && width > 0 && !reduceMotion && <LiveFrame url={url} title={title} width={width} />}
    </div>
  );
}

function LiveFrame({ url, title, width }: { url: string; title: string; width: number }) {
  const [loaded, setLoaded] = useState(false);
  return <>
    <iframe
      src={url}
      title={`${title} live landing page preview`}
      tabIndex={-1}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(false)}
      className={cn("absolute left-0 top-0 origin-top-left border-0 bg-white transition-opacity duration-500 motion-reduce:transition-none", loaded ? "opacity-100" : "opacity-0")}
      style={{ width: 1440, height: 900, transform: `scale(${width / 1440})` }}
    />
    {loaded && <span className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full border border-[#ffffff]/20 bg-[#081c13]/90 px-2 py-1 text-[9px] font-semibold tracking-wide text-[#ecfdf5] shadow-sm"><span className="h-1 w-1 rounded-full bg-[#4ade80]" />Live preview</span>}
  </>;
}

/* ------------------------------------------------------------------ */
function Media({ project, large = false, playing = false, live = true }: { project: Project; large?: boolean; playing?: boolean; live?: boolean }) {
  const image = getProjectImage(project.id);
  const video = getProjectVideo(project.id);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (playing) void el.play().catch(() => undefined);
    else el.pause();
  }, [playing]);

  if (project.id === "personal-design-studio" && image) {
    return <StudioPreview image={image} active={live} />;
  }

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
        {live && project.url && (project.category === "web" || project.category === "cms" || project.category === "desktop") && (
          <LiveSitePreview url={project.url} title={project.title} large={large} />
        )}
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(120% 120% at 20% 10%, ${project.accent}, ${project.accentSecondary === "#111827" ? "#0b1410" : project.accentSecondary} 70%)`,
      }}
    >
      <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:18px_18px]" />
      <p className="relative px-6 text-center font-display text-xl font-semibold tracking-tight text-white">{project.title}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function ProjectCard({ project, onOpen, previewEnabled }: { project: Project; onOpen: () => void; previewEnabled: boolean }) {
  const [hover, setHover] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <TiltCard max={3} className="group h-full rounded-[1.75rem]">
        <div
          role="button"
          tabIndex={0}
          data-cursor="Open"
          aria-label={`View details for ${project.title}`}
          onClick={onOpen}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="card flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] p-2.5 transition-[border-color,box-shadow] duration-500 hover:border-green/30 hover:shadow-[0_40px_90px_-50px_rgba(21,128,61,0.55)]"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.3rem] bg-bg">
            <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]">
              <Media project={project} playing={hover} live={previewEnabled} />
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {categoryLabel[project.category]}
              </span>
              {project.featured && (
                <span className="rounded-full bg-green-pale px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-green-dark">
                  Featured
                </span>
              )}
            </div>
            <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.025em] text-ink">{project.title}</h3>
            {(project.role || project.period) && (
              <p className="mt-1.5 text-sm text-muted">{[project.role, project.period].filter(Boolean).join(" · ")}</p>
            )}
            {project.description && <p className="mt-3 line-clamp-3 leading-relaxed text-ink-soft">{project.description}</p>}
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
function ProjectModal({
  project,
  position,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  project: Project;
  position: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  useEffect(() => {
    stopScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      stopScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onPrev, onNext]);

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
          <Media key={project.id} project={project} large playing />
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
            <h3 className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">{project.title}</h3>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{project.description ?? "Details coming soon."}</p>
          </div>
          <dl className="space-y-4 text-sm">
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
          </dl>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 pb-3 pt-4 sm:px-8">
          <button
            type="button"
            onClick={onPrev}
            disabled={total < 2}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          <span className="text-sm tabular-nums text-muted">
            {position} / {total}
          </span>
          <button
            type="button"
            onClick={onNext}
            disabled={total < 2}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink disabled:opacity-30"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
type Filter = "all" | ProjectCategory;

function FilterChips({ value, onChange, counts }: { value: Filter; onChange: (f: Filter) => void; counts: Record<Filter, number> }) {
  const options: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...projectCategories];
  return (
    <div role="tablist" aria-label="Filter projects" className="hide-scrollbar glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
      {options.map((opt) => {
        const selected = opt.id === value;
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

/* ------------------------------------------------------------------ */
/**
 * Projects — visitors choose what to look at. A filterable grid, a short list
 * first with "show all" on demand, and a detail view per project. No pinned or
 * scroll-driven sections, so nothing has to be scrolled through to be seen.
 */
export function Projects() {
  const h = sectionHeaders.projects;
  const [filter, setFilterState] = useState<Filter>("all");
  const [expanded, setExpanded] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { all: projects.length } as Record<Filter, number>;
    projectCategories.forEach((cat) => (c[cat.id] = projects.filter((p) => p.category === cat.id).length));
    return c;
  }, []);
  const list = useMemo(() => {
    const l = filter === "all" ? projects : projects.filter((p) => p.category === filter);
    // Keep live websites together first, with featured projects leading each group.
    const priority = (project: Project) =>
      (project.url && (project.category === "web" || project.category === "cms" || project.category === "desktop") ? 2 : 0) + (project.featured ? 1 : 0);
    return [...l].sort((a, b) => priority(b) - priority(a));
  }, [filter]);
  const visible = expanded ? list : list.slice(0, INITIAL_COUNT);
  const hiddenCount = list.length - visible.length;

  const setFilter = (f: Filter) => {
    setFilterState(f);
    setExpanded(false);
  };

  const openIndex = list.findIndex((p) => p.id === openId);
  const openProject = openIndex >= 0 ? list[openIndex] : null;
  const closeProject = useCallback(() => setOpenId(null), []);
  const step = useCallback(
    (dir: 1 | -1) => {
      if (openIndex < 0) return;
      setOpenId(list[(openIndex + dir + list.length) % list.length].id);
    },
    [list, openIndex],
  );
  const onPrev = useCallback(() => step(-1), [step]);
  const onNext = useCallback(() => step(1), [step]);

  return (
    <section id="projects" className="relative z-10 py-28 sm:py-36">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader eyebrow={h.eyebrow} lead="Selected" accent="work." subtitle="Explore the websites, apps, designs, and videos I’ve helped bring to life." />
          <FilterChips value={filter} onChange={setFilter} counts={counts} />
        </div>

        <LayoutGroup>
          <motion.div layout className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((project) => (
                <ProjectCard key={`${filter}-${project.id}`} project={project} previewEnabled={!openProject} onOpen={() => setOpenId(project.id)} />
              ))}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        <Reveal className="mt-10 flex flex-col items-center gap-3">
          {list.length > INITIAL_COUNT && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface py-2 pl-5 pr-2 text-sm font-semibold text-ink transition-colors hover:border-green/40"
            >
              {expanded ? "Show fewer projects" : `Show all ${list.length} projects`}
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-bg transition-colors group-hover:bg-green group-hover:text-ink">
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", expanded && "rotate-180")} />
              </span>
            </button>
          )}
          <p className="text-sm text-muted">
            Showing {visible.length} of {list.length} {filter === "all" ? "projects" : `${categoryLabel[filter].toLowerCase()} projects`}
            {!expanded && hiddenCount > 0 ? ` · ${hiddenCount} more` : ""}
          </p>
        </Reveal>
      </div>

      <AnimatePresence>
        {openProject && (
          <ProjectModal
            key="project-modal"
            project={openProject}
            position={openIndex + 1}
            total={list.length}
            onClose={closeProject}
            onPrev={onPrev}
            onNext={onNext}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
