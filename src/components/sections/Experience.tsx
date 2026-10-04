import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  BarChart3,
  Check,
  Code2,
  Layers,
  MapPin,
  Palette,
  Plus,
  Rocket,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl, sectionHeaders } from "../../data/site";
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

export function Experience() {
  const h = sectionHeaders.experience;
  const [openId, setOpenId] = useState<string | null>(experienceRoles[0]?.id ?? null);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.7", "end 0.6"] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });

  return (
    <section id="experience" className="relative z-10 py-28 sm:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeader
              index="02"
              eyebrow={h.eyebrow}
              lead={h.titleLead}
              accent={h.titleAccent}
              subtitle={`${experienceRoles.length} roles across government, agencies, and client teams — open any role for responsibilities, tools, and outcomes.`}
            />
            <Reveal delay={0.3} className="mt-8 flex flex-wrap gap-3">
              <a
                href={resumePdfUrl}
                download={resumeDownloadName}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-green/40"
              >
                Full résumé (PDF)
              </a>
            </Reveal>
          </div>
        </div>

        <div className="relative min-w-0 lg:col-span-8">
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
