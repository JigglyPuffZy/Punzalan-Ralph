import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Layers,
  MapPin,
  MousePointer2,
  Palette,
  Rocket,
  Video,
  type LucideIcon,
} from "lucide-react";
import { lazy, useRef, useState } from "react";
import { SafeGL } from "../webgl/SafeGL";
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE } from "../fx/Motion";

const CareerPath = lazy(() => import("../webgl/CareerPath"));

const achievementIcons: Record<ExperienceAchievement["icon"], LucideIcon> = {
  chart: BarChart3,
  rocket: Rocket,
  layers: Layers,
  video: Video,
  design: Palette,
  code: Code2,
};

const yearOf = (period: string) => period.match(/\d{4}/g)?.[0] ?? "";
const shortCompany = (c: string) =>
  c.replace("Department of Science and Technology", "DOST").replace(", Inc.", "").replace(" / Client Projects", "");

function RoleCard({ role, index, total }: { role: ExperienceRole; index: number; total: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24, rotateY: -12, transformPerspective: 1200 }}
      animate={{ opacity: 1, y: 0, rotateY: 0, transformPerspective: 1200 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="glass rounded-[1.75rem] p-5 shadow-[0_40px_90px_-50px_rgba(11,20,16,0.55)] sm:p-7"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white sm:h-14 sm:w-14">
          {role.logoSrc ? (
            <img src={role.logoSrc} alt="" className="h-full w-full object-contain p-1.5" />
          ) : (
            <span className="font-semibold text-green-dark">{role.initials}</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-dark">
            Stop {String(index + 1).padStart(2, "0")} of {String(total).padStart(2, "0")}
            {role.isCurrent && <span className="ml-2 rounded-full bg-green px-2 py-0.5 text-[10px] text-ink">Current</span>}
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold leading-tight tracking-tight text-ink sm:text-2xl">{role.title}</h3>
          <p className="truncate text-sm text-muted">{role.company}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-ink-soft">{role.period}</span>
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-ink-soft">{role.employmentType}</span>
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-ink-soft">{role.duration}</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-ink-soft">
          <MapPin className="h-3 w-3" /> {role.location}
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[15px]">{role.summary}</p>

      <ul className="mt-4 hidden space-y-2 sm:block">
        {role.responsibilities.map((item, i) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.05, duration: 0.4, ease: EASE }}
            className="flex gap-2 text-sm leading-relaxed text-ink-soft"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" /> {item}
          </motion.li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {role.achievements.map((a) => {
          const Icon = achievementIcons[a.icon] ?? Rocket;
          return (
            <span key={a.title} title={a.description} className="inline-flex items-center gap-1.5 rounded-full bg-green-pale px-2.5 py-1 text-xs font-medium text-green-dark">
              <Icon className="h-3 w-3" /> {a.title}
            </span>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">{role.technologies.join(" · ")}</p>
    </motion.article>
  );
}

/**
 * Career Journey — fly along a 3D path; each job is a station you pass.
 * The card shows the role you're currently at.
 */
export function Experience() {
  const n = experienceRoles.length;
  const ref = useRef<HTMLElement>(null);
  const labelRefs = useRef<(HTMLElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(n - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (el.offsetHeight - window.innerHeight) * (clamped / (n - 1)));
  };

  const role = experienceRoles[active];

  return (
    <section ref={ref} id="experience" aria-label="Career journey" className="relative z-10" style={{ height: `${n * 70 + 60}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,color-mix(in_oklab,var(--color-green)_9%,transparent),transparent_60%)]">
        <SafeGL>
          <CareerPath count={n} progress={progress} labelRefs={labelRefs} />
        </SafeGL>

        {/* labels pinned to stations in 3D space */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {experienceRoles.map((r, i) => (
            <div
              key={r.id}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className="group absolute left-0 top-0 opacity-0 will-change-transform"
            >
              <div className="flex flex-col items-center gap-1 text-center">
                <span className="rounded-full bg-ink px-2.5 py-0.5 font-display text-xs font-semibold tabular-nums text-bg group-data-[active=true]:bg-green group-data-[active=true]:text-ink">
                  {yearOf(r.period)}
                </span>
                <span className="glass max-w-[12rem] rounded-xl px-3 py-1.5 text-xs font-semibold leading-tight text-ink shadow-sm group-data-[active=true]:text-sm">
                  {shortCompany(r.company)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* header */}
        <div className="container-x relative pt-24 sm:pt-28">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-dark">02 — Experience</p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-none tracking-[-0.04em] text-ink">
            Career <span className="font-serif-accent text-gradient">journey</span>
          </h2>
          <p className="mt-3 hidden items-center gap-2 text-sm text-muted sm:flex">
            <MousePointer2 className="h-4 w-4 text-green" /> Scroll to travel through {n} roles — each stop is a job.
          </p>
        </div>

        {/* current role */}
        <div
          data-lenis-prevent
          className="absolute inset-x-3 bottom-20 max-h-[44svh] overflow-y-auto sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[420px] lg:bottom-auto lg:right-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] lg:top-1/2 lg:max-h-[70svh] lg:-translate-y-[40%]"
        >
          <RoleCard key={role.id} role={role} index={active} total={n} />
        </div>

        {/* controls */}
        <div className="container-x absolute inset-x-0 bottom-5 flex items-center justify-between gap-4 sm:bottom-8">
          <div className="flex items-center gap-4">
            <span className="font-display text-sm font-semibold tabular-nums text-muted">
              <span className="text-2xl text-ink">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
            </span>
            <div className="hidden h-1 w-40 overflow-hidden rounded-full bg-line sm:block">
              <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={resumePdfUrl}
              download={resumeDownloadName}
              className="hidden items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink sm:inline-flex"
            >
              <Download className="h-4 w-4" /> Résumé
            </a>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous role"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-ink disabled:opacity-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === n - 1}
              aria-label="Next role"
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full bg-ink text-bg transition-colors hover:bg-green-dark disabled:opacity-30",
              )}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
