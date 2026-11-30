import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BarChart3, Code2, Download, Globe2, Home, Layers, MapPin, Palette, Rocket, Video, type LucideIcon } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import "./experience.css";
import { careerPlaces, HOME } from "../../data/careerMap";
import type { GlobeStop } from "../webgl/CareerGlobe";
import { SafeGL } from "../webgl/SafeGL";

const CareerGlobe = lazy(() => import("../webgl/CareerGlobe"));
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl } from "../../data/site";
import { cn } from "../../lib/utils";
import { ACCENT_CLASS, Counter, EASE, Eyebrow, Reveal, SplitText, TITLE_CLASS } from "../fx/Motion";

const achievementIcons: Record<ExperienceAchievement["icon"], LucideIcon> = {
  chart: BarChart3,
  rocket: Rocket,
  layers: Layers,
  video: Video,
  design: Palette,
  code: Code2,
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const shortPeriod = (period: string) =>
  period.replace(/([A-Z][a-z]+)/g, (m) => (MONTHS.includes(m.slice(0, 3).toLowerCase()) ? m.slice(0, 3) : m));
const shortCompany = (c: string) => c.replace("Department of Science and Technology", "DOST").replace(" / Client Projects", "");

function careerMonths() {
  const stamps = experienceRoles.flatMap((r) =>
    [...r.period.matchAll(/([A-Za-z]+)\s+(\d{4})/g)].map(([, m, y]) => Number(y) * 12 + MONTHS.indexOf(m.slice(0, 3).toLowerCase())),
  );
  return Math.max(...stamps) - Math.min(...stamps) + 1;
}
const STATS = [
  { value: String(experienceRoles.length), label: "Roles" },
  { value: `${Math.floor(careerMonths() / 12)}+`, label: "Years" },
  { value: String(new Set(experienceRoles.flatMap((r) => r.technologies)).size), label: "Tools" },
];

const workShots = (id: string) => (careerPlaces[id]?.photos ?? []).filter((p) => p.kind === "work");

function Logo({ role, size = "h-10 w-10" }: { role: ExperienceRole; size?: string }) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white", size)}>
      {role.logoSrc ? <img src={role.logoSrc} alt="" className="h-full w-full object-contain p-1" /> : <span className="text-xs font-semibold text-green-dark">{role.initials}</span>}
    </span>
  );
}

function CurrentDot() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-green-dark">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green" />
      </span>
      Now
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Expanded details                                                    */
/* ------------------------------------------------------------------ */
function Details({ role }: { role: ExperienceRole }) {
  const shots = workShots(role.id);
  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -8, opacity: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="overflow-hidden"
    >
      <div className="experience-details">
        <div className="experience-overview">
          <div className="experience-kicker">The role</div>
          <p className="experience-summary">{role.summary}</p>
          <div className="experience-meta"><span>{role.duration}</span>{role.focusAreas.map(area => <span key={area}>{area}</span>)}</div>
        </div>

        <div className="experience-section-heading">
          <h3>Selected contributions</h3>
          <span>{String(role.achievements.length).padStart(2, "0")} highlights</span>
        </div>
        <div className="experience-contributions">
          {role.achievements.map((achievement, index) => {
            const Icon = achievementIcons[achievement.icon] ?? Rocket;
            return (
              <motion.article
                key={achievement.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE, delay: 0.1 + index * 0.05 }}
                className="experience-contribution"
              >
                <div className="experience-contribution-top">
                  <span className="experience-contribution-icon"><Icon size={18} strokeWidth={1.6} /></span>
                  <span className="experience-contribution-number">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h4>{achievement.title}</h4>
                <p>{achievement.description}</p>
              </motion.article>
            );
          })}
        </div>

        <div className="experience-approach">
          <h3>How I contributed</h3>
          <ul>
            {role.responsibilities.map((responsibility) => (
              <li key={responsibility}><span aria-hidden="true" />{responsibility}</li>
            ))}
          </ul>
        </div>
        <div className="experience-toolbox">
          <h3>Tools used</h3>
          <div>{role.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        </div>
        {shots.length > 0 && (
          <div className="experience-gallery" data-lenis-prevent>
            {shots.map((photo) => (
              <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* WebGL career globe                                                  */
/* ------------------------------------------------------------------ */
const PLACE_LABEL: Record<string, string> = {
  dost: "Tuguegarao",
  "one-over-zero": "Makati",
  va4u: "Melbourne",
  "caribbean-led": "Trinidad",
  dilg: "Santo Tomas",
  "lgu-sto-tomas": "Santo Tomas",
  freelance: "Santo Tomas",
};

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}°${v >= 0 ? pos : neg}`;

function GlobePanel({ active, className }: { active: string | null; className?: string }) {
  const stops: GlobeStop[] = useMemo(
    () =>
      experienceRoles.map((r) => {
        const p = careerPlaces[r.id];
        const [lng, lat] = p?.coords ?? HOME.coords;
        return { id: r.id, lng, lat, label: PLACE_LABEL[r.id] ?? r.location, remote: p?.remote };
      }),
    [],
  );
  const role = experienceRoles.find((r) => r.id === active);
  const place = role ? careerPlaces[role.id] : undefined;
  const [lng, lat] = place?.coords ?? HOME.coords;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: EASE }}
      className={cn("relative overflow-hidden rounded-[2rem] bg-[#030705] text-[#f8fafc] shadow-[0_40px_120px_-36px_rgba(22,163,74,0.55)] ring-1 ring-[#ffffff]/10", className)}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_48%_at_50%_42%,rgba(74,222,128,0.22),transparent_68%)]" />
      <SafeGL fallback={<div className="absolute inset-0 grid place-items-center text-sm text-[#cbd5e1]">3D view unavailable</div>}>
        <CareerGlobe stops={stops} home={{ lng: HOME.coords[0], lat: HOME.coords[1] }} active={active} />
      </SafeGL>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(0,0,0,0.42)_100%)]" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-5 top-5 flex items-start justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[#cbd5e1] sm:inset-x-6 sm:top-6">
        <span className="flex items-center gap-1.5">
          <Globe2 className="h-3.5 w-3.5 text-green" /> Career map
        </span>
        <span className="text-right tabular-nums">
          {fmt(lat, "N", "S")}
          <br />
          {fmt(lng, "E", "W")}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active ?? "home"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="rounded-2xl border border-[#ffffff]/15 bg-[#030705]/90 p-4 text-[#f8fafc] backdrop-blur-md"
          >
            {role ? (
              <>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-green-light">
                  <MapPin className="h-3 w-3" /> {place?.remote ? "Remote client" : "On site"}
                </p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug tracking-tight">{shortCompany(role.company)}</p>
                <p className="text-[13px] leading-relaxed text-[#cbd5e1]">{place?.place ?? role.location}</p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-green-light">
                  <Home className="h-3 w-3" /> Home base
                </p>
                <p className="mt-1 font-display text-lg font-semibold tracking-tight">Santo Tomas, Isabela</p>
                <p className="text-[13px] text-[#cbd5e1]">Open a role to see its location</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/**
 * Experience — a compact career selector and a dedicated detail panel.
 * Selecting a role updates the details and its location on the career globe.
 */
export function Experience() {
  const [active, setActive] = useState(experienceRoles[0]?.id ?? "");
  const selectedRole = experienceRoles.find((role) => role.id === active) ?? experienceRoles[0];

  return (
    <section id="experience" aria-label="Experience" className="relative z-10 overflow-x-clip bg-bg py-28 sm:py-36">
      <div className="container-x relative">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal y={12}>
              <Eyebrow>Experience</Eyebrow>
            </Reveal>
            <SplitText as="h2" className={cn("mt-5", TITLE_CLASS)} segments={[{ text: "Where I've" }, { text: "worked.", className: ACCENT_CLASS }]} />
            <Reveal delay={0.15} className="mt-4 max-w-md">
              <p className="text-lg leading-relaxed text-muted">From local government teams to international clients, each role has shaped how I solve problems, collaborate, and deliver work.</p>
            </Reveal>
          </div>
          <Reveal delay={0.2} className="flex flex-wrap items-end gap-8">
            <div className="flex items-stretch">
              {STATS.map((s, i) => {
                const match = s.value.match(/^(\d+)(.*)$/);
                const digits = match?.[1] ?? s.value;
                const suffix = match?.[2] ?? "";
                return (
                  <div key={s.label} className={cn("min-w-[4.25rem]", i > 0 && "ml-5 border-l border-line pl-5 sm:ml-7 sm:pl-7")}>
                    <span className="flex items-baseline font-display text-[clamp(2.6rem,4vw,3.25rem)] font-semibold leading-none tracking-[-0.04em] text-ink">
                      <Counter value={digits} />
                      {suffix && <span className="ml-0.5 text-[0.62em] font-semibold text-green">{suffix}</span>}
                    </span>
                    <span className="mt-2 block text-[11px] font-medium uppercase tracking-[0.18em] text-muted">{s.label}</span>
                  </div>
                );
              })}
            </div>
            <a
              href={resumePdfUrl}
              download={resumeDownloadName}
              className="group inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-semibold text-bg"
            >
              <Download className="h-4 w-4" /> Résumé
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          </Reveal>
        </div>

        <div className="experience-globe-stage">
          <GlobePanel active={active} className="experience-workspace-globe" />
        </div>
        <div className="experience-workspace">
          <aside className="experience-sidebar">
            <div className="experience-selector">
              <div className="experience-selector-heading"><span>Career chapters</span><span>{String(experienceRoles.length).padStart(2, "0")}</span></div>
              <ul aria-label="Choose an experience">
                {experienceRoles.map((role, index) => (
                  <li key={role.id}>
                    <button type="button" aria-pressed={active === role.id} aria-controls="experience-role-panel" onClick={() => setActive(role.id)} className={cn("experience-choice", active === role.id && "experience-choice--active")}>
                      <Logo role={role} size="h-10 w-10" />
                      <span className="experience-choice-copy"><strong>{shortCompany(role.company)}</strong><span>{role.title}</span><small>{shortPeriod(role.period)}</small></span>
                      <span className="experience-choice-index">{active === role.id ? <ArrowUpRight size={15} /> : String(index + 1).padStart(2, "0")}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
          {selectedRole && <div id="experience-role-panel" role="region" aria-labelledby="experience-role-title" className="experience-role-panel">
            <div className="experience-role-header">
              <div className="experience-role-header-top"><span className="experience-kicker">Selected experience / {String(experienceRoles.findIndex(r => r.id === active) + 1).padStart(2, "0")}</span>{selectedRole.isCurrent && <CurrentDot />}</div>
              <div className="experience-role-identity"><Logo role={selectedRole} size="h-14 w-14" /><div><h3 id="experience-role-title">{shortCompany(selectedRole.company)}</h3><p>{selectedRole.title}</p></div></div>
              <div className="experience-role-facts"><span>{shortPeriod(selectedRole.period)}</span><span>{selectedRole.employmentType}</span><span><MapPin size={12} />{selectedRole.location}</span></div>
            </div>
            <AnimatePresence mode="wait" initial={false}><Details key={selectedRole.id} role={selectedRole} /></AnimatePresence>
          </div>}
        </div>
      </div>
    </section>
  );
}
