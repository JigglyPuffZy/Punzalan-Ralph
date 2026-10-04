import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import {
  BarChart3,
  Check,
  ChevronDown,
  Code2,
  Download,
  Layers,
  MapPin,
  Palette,
  Rocket,
  Video,
  type LucideIcon,
} from "lucide-react";
import { lazy, useRef, useState } from "react";
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { useIsDesktop } from "../../lib/useMedia";
import { cn } from "../../lib/utils";
import { ACCENT_CLASS, EASE, Eyebrow, Reveal, TITLE_CLASS } from "../fx/Motion";
import { SafeGL } from "../webgl/SafeGL";

const CareerPath = lazy(() => import("../webgl/CareerPath"));

const achievementIcons: Record<ExperienceAchievement["icon"], LucideIcon> = {
  chart: BarChart3,
  rocket: Rocket,
  layers: Layers,
  video: Video,
  design: Palette,
  code: Code2,
};

const SUBTITLE = "Government, agency and client work — what I did in each role and what came out of it.";

function Logo({ role, size = "md" }: { role: ExperienceRole; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white",
        size === "sm" ? "h-10 w-10" : "h-14 w-14 rounded-2xl",
      )}
    >
      {role.logoSrc ? (
        <img src={role.logoSrc} alt="" className="h-full w-full object-contain p-1.5" loading="lazy" />
      ) : (
        <span className="text-sm font-semibold text-green-dark">{role.initials}</span>
      )}
    </span>
  );
}

function Meta({ role }: { role: ExperienceRole }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      <span>{role.period}</span>
      <span>
        {role.employmentType} · {role.duration}
      </span>
      <span className="inline-flex items-center gap-1">
        <MapPin className="h-3.5 w-3.5" /> {role.location}
      </span>
    </div>
  );
}

function RoleBody({ role }: { role: ExperienceRole }) {
  return (
    <>
      <p className="leading-relaxed text-ink-soft">{role.summary}</p>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h4 className="text-sm font-semibold text-ink">What I did</h4>
          <ul className="mt-3 space-y-2">
            {role.responsibilities.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink">Highlights</h4>
          <ul className="mt-3 space-y-2">
            {role.achievements.map((a) => {
              const Icon = achievementIcons[a.icon] ?? Rocket;
              return (
                <li key={a.title} className="flex gap-3 rounded-xl bg-bg p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-pale text-green-dark">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{a.title}</span>
                    <span className="block text-sm leading-relaxed text-muted">{a.description}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-1.5">
        {role.technologies.map((t) => (
          <span key={t} className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-ink-soft">
            {t}
          </span>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop: pinned — role list on the left, details on the right,      */
/* a quiet 3D path drifting behind.                                     */
/* ------------------------------------------------------------------ */
function DesktopJourney() {
  const n = experienceRoles.length;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (el.offsetHeight - window.innerHeight) * (i / (n - 1)));
  };
  const role = experienceRoles[active];

  return (
    <div ref={ref} className="relative" style={{ height: `${n * 55 + 60}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* backdrop: faded on the left so the list stays crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-60"
          style={{
            maskImage: "linear-gradient(to right, transparent 15%, black 60%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 15%, black 60%)",
          }}
        >
          <SafeGL>
            <CareerPath count={n} progress={progress} />
          </SafeGL>
        </div>

        <div className="container-x relative grid h-full grid-cols-12 items-center gap-10 pb-8 pt-24">
          {/* left: heading + role list */}
          <div className="col-span-5 flex max-h-full min-h-0 flex-col">
            <Eyebrow className="self-start">Experience</Eyebrow>
            <h2 className={cn("mt-4", TITLE_CLASS)}>
              Career <span className={ACCENT_CLASS}>journey</span>
            </h2>
            <p className="mt-3 max-w-md text-muted">{SUBTITLE}</p>

            <ol className="relative mt-8 min-h-0 space-y-1 overflow-y-auto pr-2" data-lenis-prevent>
              {experienceRoles.map((r, i) => {
                const isActive = i === active;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors duration-300",
                        isActive ? "bg-surface shadow-[0_14px_40px_-24px_rgba(11,20,16,0.45)]" : "hover:bg-surface/60",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="career-bar"
                          className="absolute inset-y-3 left-0 w-1 rounded-full bg-green"
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        />
                      )}
                      <Logo role={r} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate font-display font-semibold tracking-tight", isActive ? "text-ink" : "text-ink-soft")}>
                          {r.title}
                        </span>
                        <span className="block truncate text-sm text-muted">{r.company}</span>
                      </span>
                      <span className={cn("shrink-0 text-xs", isActive ? "font-medium text-green-dark" : "text-muted")}>
                        {r.period.split("–").pop()?.trim()}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 flex items-center gap-4">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                <motion.div style={{ scaleX: progress }} className="h-full origin-left rounded-full bg-gradient-to-r from-green-dark to-green" />
              </div>
              <a
                href={resumePdfUrl}
                download={resumeDownloadName}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg transition-colors hover:bg-green-dark"
              >
                <Download className="h-4 w-4" /> Résumé
              </a>
            </div>
          </div>

          {/* right: details */}
          <div className="col-span-7 min-h-0">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.article
                key={role.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="card max-h-[calc(100svh-9rem)] overflow-y-auto p-8 shadow-[0_40px_100px_-60px_rgba(21,128,61,0.45)]"
                data-lenis-prevent
              >
                <div className="flex items-start gap-4">
                  <Logo role={role} />
                  <div className="min-w-0">
                    {role.isCurrent && <Eyebrow className="mb-2">Current role</Eyebrow>}
                    <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink">{role.title}</h3>
                    <p className="text-muted">{role.company}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Meta role={role} />
                </div>
                <div className="my-6 h-px bg-line" />
                <RoleBody role={role} />
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phones & tablets: a simple list; tap a role for details.            */
/* ------------------------------------------------------------------ */
function MobileJourney() {
  const [open, setOpen] = useState<string | null>(experienceRoles[0]?.id ?? null);
  return (
    <div className="container-x py-24">
      <Eyebrow>Experience</Eyebrow>
      <h2 className={cn("mt-4", TITLE_CLASS)}>
        Career <span className={ACCENT_CLASS}>journey</span>
      </h2>
      <p className="mt-3 text-muted">{SUBTITLE}</p>

      <ol className="mt-8 space-y-3">
        {experienceRoles.map((role, i) => {
          const isOpen = open === role.id;
          return (
            <li key={role.id}>
              <Reveal delay={Math.min(i, 3) * 0.05} y={20} className={cn("card overflow-hidden transition-colors", isOpen && "border-green/30")}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : role.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <Logo role={role} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-semibold leading-tight tracking-tight text-ink">{role.title}</span>
                    <span className="block truncate text-sm text-muted">{role.company}</span>
                    <span className="block text-xs text-muted">{role.period}</span>
                  </span>
                  <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted transition-transform duration-300", isOpen && "rotate-180")} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-line p-4">
                        <Meta role={role} />
                        <div className="mt-4">
                          <RoleBody role={role} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            </li>
          );
        })}
      </ol>
      <a
        href={resumePdfUrl}
        download={resumeDownloadName}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg"
      >
        <Download className="h-4 w-4" /> Download résumé
      </a>
    </div>
  );
}

export function Experience() {
  const desktop = useIsDesktop();
  return (
    <section id="experience" aria-label="Career journey" className="relative z-10">
      {desktop ? <DesktopJourney /> : <MobileJourney />}
    </section>
  );
}
