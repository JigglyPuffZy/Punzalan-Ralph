import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from "framer-motion";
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
    return (
      <img
        src={image}
        alt={`${project.title} preview`}
        loading="lazy"
        className={cn("h-full w-full object-cover", large ? "object-top" : "object-top")}
      />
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
  const mediaY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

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
            <motion.div style={{ y: mediaY }} className="absolute inset-[-7%_0] transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]">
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
