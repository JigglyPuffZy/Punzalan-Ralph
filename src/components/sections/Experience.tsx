import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Code2,
  Layers,
  MapPin,
  Palette,
  Plus,
  Rocket,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl, sectionHeaders } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE, Reveal, SectionHeader } from "../fx/Motion";

const achievementIcons: Record<ExperienceAchievement["icon"], LucideIcon> = {
  chart: BarChart3,
  rocket: Rocket,
  layers: Layers,
  video: Video,
  design: Palette,
  code: Code2,
};

function Logo({ role }: { role: ExperienceRole }) {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white">
      {role.logoSrc ? (
        <img src={role.logoSrc} alt="" className="h-full w-full object-contain p-1.5" loading="lazy" />
      ) : (
        <span className="text-sm font-semibold text-green-dark">{role.initials}</span>
      )}
    </span>
  );
}

function RoleItem({ role, open, onToggle, index }: { role: ExperienceRole; open: boolean; onToggle: () => void; index: number }) {
  return (
    <motion.li
      className="relative min-w-0 pl-10 sm:pl-14"
      initial={{ opacity: 0, y: 50, x: 40, rotateY: -8, transformPerspective: 1200 }}
      whileInView={{ opacity: 1, y: 0, x: 0, rotateY: 0, transformPerspective: 1200 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay: Math.min(index * 0.04, 0.2) }}
    >
      {/* timeline node */}
      <motion.span
        aria-hidden="true"
        className="absolute left-[7px] top-9 flex h-4 w-4 items-center justify-center rounded-full border-2 border-line bg-bg sm:left-[15px]"
        whileInView={{ borderColor: "#22c55e", scale: [1, 1.35, 1] }}
        viewport={{ margin: "0px 0px -50% 0px" }}
        transition={{ duration: 0.6 }}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", role.isCurrent ? "bg-green" : "bg-green/60")} />
      </motion.span>

      <div
        className={cn(
          "card overflow-hidden transition-[box-shadow,border-color] duration-500",
          open ? "border-green/30 shadow-[0_30px_80px_-40px_rgba(21,128,61,0.45)]" : "hover:border-green/25",
        )}
      >
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="group flex w-full items-center gap-4 p-5 text-left sm:p-6"
        >
          <Logo role={role} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-semibold tracking-tight text-ink sm:text-xl">{role.title}</span>
              {role.isCurrent && (
                <span className="rounded-full bg-green-pale px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-green-dark">
                  Current
                </span>
              )}
            </span>
            <span className="mt-0.5 block truncate text-sm text-muted">{role.company}</span>
          </span>
          <span className="hidden text-right text-sm sm:block">
            <span className="block font-medium text-ink-soft">{role.period}</span>
            <span className="text-muted">
              {role.employmentType} · {role.duration}
            </span>
          </span>
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-500",
              open ? "rotate-45 border-ink bg-ink text-bg" : "text-ink group-hover:border-green/40",
            )}
          >
            <Plus className="h-4 w-4" />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="border-t border-line px-5 pb-6 pt-5 sm:px-6">
                <p className="text-sm text-muted sm:hidden">
                  {role.period} · {role.employmentType} · {role.duration}
                </p>
                <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft sm:mt-0">{role.summary}</p>
                <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {role.location}
                </p>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Responsibilities</h4>
                    <ul className="mt-3 space-y-2.5">
                      {role.responsibilities.map((item, i) => (
                        <motion.li
                          key={item}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + i * 0.05, ease: EASE, duration: 0.5 }}
                          className="flex gap-2.5 text-sm leading-relaxed text-ink-soft"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" /> {item}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Highlights</h4>
                    <ul className="mt-3 space-y-2.5">
                      {role.achievements.map((a, i) => {
                        const Icon = achievementIcons[a.icon] ?? Rocket;
                        return (
                          <motion.li
                            key={a.title}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.06, ease: EASE, duration: 0.5 }}
                            className="flex gap-3 rounded-2xl bg-bg p-3"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-ink">{a.title}</span>
                              <span className="block text-sm leading-relaxed text-muted">{a.description}</span>
                            </span>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[...role.focusAreas, ...role.technologies].map((t, i) => (
                    <span
                      key={`${t}-${i}`}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium",
                        i < role.focusAreas.length
                          ? "bg-green-pale text-green-dark"
                          : "border border-line text-ink-soft",
                      )}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop: scroll through the timeline on the left; the card on the   */
/* right follows the role in the middle of the screen.                  */
/* ------------------------------------------------------------------ */
function RoleDetail({ role, index, total, onGo }: { role: ExperienceRole; index: number; total: number; onGo: (i: number) => void }) {
  return (
    <motion.article
      key={role.id}
      initial={{ opacity: 0.4, y: 24, rotateX: -8, transformPerspective: 1200 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1200 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="card relative overflow-hidden p-8 shadow-[0_40px_100px_-60px_rgba(21,128,61,0.5)]"
    >
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-green/10 blur-3xl" />
      <div className="relative flex items-start gap-4">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white">
          {role.logoSrc ? (
            <img src={role.logoSrc} alt="" className="h-full w-full object-contain p-2" />
          ) : (
            <span className="font-semibold text-green-dark">{role.initials}</span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            {role.isCurrent && (
              <span className="rounded-full bg-green px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink">
                Current
              </span>
            )}
            <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {role.employmentType}
            </span>
            <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {role.duration}
            </span>
          </div>
          <h3 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink">{role.title}</h3>
          <p className="mt-1 text-muted">{role.company}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="h-3.5 w-3.5" /> {role.location} · {role.period}
          </p>
        </div>
      </div>

      <p className="relative mt-6 leading-relaxed text-ink-soft">{role.summary}</p>

      <div className="relative mt-6 grid gap-6 xl:grid-cols-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">What I did</h4>
          <ul className="mt-3 space-y-2.5">
            {role.responsibilities.map((item, i) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.05, duration: 0.4, ease: EASE }}
                className="flex gap-2.5 text-sm leading-relaxed text-ink-soft"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" /> {item}
              </motion.li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Highlights</h4>
          <ul className="mt-3 space-y-2">
            {role.achievements.map((a, i) => {
              const Icon = achievementIcons[a.icon] ?? Rocket;
              return (
                <motion.li
                  key={a.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.4, ease: EASE }}
                  className="flex gap-3 rounded-2xl bg-bg p-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{a.title}</span>
                    <span className="block text-sm leading-relaxed text-muted">{a.description}</span>
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap gap-2">
        {[...role.focusAreas, ...role.technologies].map((t, i) => (
          <span
            key={`${t}-${i}`}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              i < role.focusAreas.length ? "bg-green-pale text-green-dark" : "border border-line text-ink-soft",
            )}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="relative mt-8 flex items-center justify-between border-t border-line pt-5">
        <span className="text-sm tabular-nums text-muted">
          Role <span className="font-semibold text-ink">{index + 1}</span> of {total}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onGo(index - 1)}
            disabled={index === 0}
            aria-label="Previous role"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink disabled:opacity-30"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onGo(index + 1)}
            disabled={index === total - 1}
            aria-label="Next role"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-bg transition-colors hover:bg-green-dark disabled:opacity-30"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function DesktopTimeline() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.55", "end 0.55"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const go = (i: number) => {
    const el = itemRefs.current[i];
    if (!el) return;
    const offset = -(window.innerHeight / 2 - el.offsetHeight / 2);
    scrollToTarget(el, offset);
  };

  return (
    <div className="mt-16 hidden gap-12 lg:grid lg:grid-cols-12">
      <ol ref={listRef} className="relative col-span-5">
        <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-line" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: lineScale }}
          className="absolute bottom-0 left-[11px] top-0 w-px origin-top bg-gradient-to-b from-green to-green-dark"
        />
        {experienceRoles.map((role, i) => {
          const isActive = i === active;
          return (
            <li
              key={role.id}
              data-index={i}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className="relative flex min-h-[30vh] items-center pl-12"
            >
              <motion.span
                aria-hidden="true"
                className="absolute left-0 top-1/2 flex h-[23px] w-[23px] -translate-y-1/2 items-center justify-center rounded-full border-2 bg-bg"
                animate={{
                  borderColor: i <= active ? "#22c55e" : "var(--color-line)",
                  scale: isActive ? 1.15 : 1,
                }}
                transition={{ duration: 0.4 }}
              >
                <span className={cn("h-2 w-2 rounded-full transition-colors", i <= active ? "bg-green" : "bg-line")} />
              </motion.span>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={isActive ? "step" : undefined}
                className="group w-full text-left"
              >
                <span className={cn("block text-sm font-medium tabular-nums transition-colors", isActive ? "text-green-dark" : "text-muted")}>
                  {role.period}
                </span>
                <span
                  className={cn(
                    "mt-1 block font-display font-semibold leading-tight tracking-tight transition-all duration-500",
                    isActive ? "text-3xl text-ink" : "text-2xl text-ink/35 group-hover:text-ink/60",
                  )}
                >
                  {role.title}
                </span>
                <span className={cn("mt-1 block transition-colors", isActive ? "text-ink-soft" : "text-muted/70")}>
                  {role.company}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="col-span-7">
        <div className="sticky top-28" style={{ perspective: 1200 }}>
          {/* keyed remount = fresh entrance on every role change (no exit wait, never gets stuck) */}
          <RoleDetail
            key={experienceRoles[active].id}
            role={experienceRoles[active]}
            index={active}
            total={experienceRoles.length}
            onGo={go}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
export function Experience() {
  const h = sectionHeaders.experience;
  const [openId, setOpenId] = useState<string | null>(experienceRoles[0]?.id ?? null);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.7", "end 0.6"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const toolCount = new Set(experienceRoles.flatMap((r) => r.technologies)).size;

  return (
    <section id="experience" className="relative z-10 py-28 sm:py-40">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="02"
            eyebrow={h.eyebrow}
            lead={h.titleLead}
            accent={h.titleAccent}
            subtitle="Government, agency and client work — scroll through each role to see what I did and what came out of it."
          />
          <Reveal delay={0.2} className="flex shrink-0 flex-wrap items-center gap-3">
            <span className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted">
              <span className="font-semibold text-ink">{experienceRoles.length}</span> roles
            </span>
            <span className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted">
              <span className="font-semibold text-ink">{toolCount}</span> tools used
            </span>
            <a
              href={resumePdfUrl}
              download={resumeDownloadName}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-green-dark"
            >
              <Download className="h-4 w-4" /> Résumé
            </a>
          </Reveal>
        </div>

        <DesktopTimeline />

        {/* Phones & tablets: tap a role to expand it */}
        <div className="relative mt-12 min-w-0 lg:hidden">
          <span aria-hidden="true" className="absolute bottom-6 left-[14px] top-6 w-px bg-line sm:left-[22px]" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: lineScale }}
            className="absolute bottom-6 left-[14px] top-6 w-px origin-top bg-gradient-to-b from-green via-green-dark to-green sm:left-[22px]"
          />
          <ol ref={listRef} className="relative space-y-4">
            {experienceRoles.map((role, i) => (
              <RoleItem
                key={role.id}
                role={role}
                index={i}
                open={openId === role.id}
                onToggle={() => setOpenId((cur) => (cur === role.id ? null : role.id))}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
