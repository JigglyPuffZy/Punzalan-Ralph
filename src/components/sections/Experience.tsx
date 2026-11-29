import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BarChart3, Check, Code2, Download, Globe2, Home, Layers, MapPin, Palette, Plus, Rocket, Video, type LucideIcon } from "lucide-react";
import { lazy, useMemo, useState, type ReactNode } from "react";
import { careerPlaces, HOME } from "../../data/careerMap";
import type { GlobeStop } from "../webgl/CareerGlobe";
import { SafeGL } from "../webgl/SafeGL";

const CareerGlobe = lazy(() => import("../webgl/CareerGlobe"));
import { experienceRoles, type ExperienceAchievement, type ExperienceRole } from "../../data/experience";
import { resumeDownloadName, resumePdfUrl } from "../../data/site";
import { useIsDesktop } from "../../lib/useMedia";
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

/** text that slides up out of a mask when the row enters */
function Mask({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={cn("block overflow-hidden", className)}>
      <motion.span className="block" variants={{ hidden: { y: "105%" }, show: { y: "0%", transition: { duration: 0.8, ease: EASE, delay } } }}>
        {children}
      </motion.span>
    </span>
  );
}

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
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="overflow-hidden"
    >
      <div className="pb-10 pt-2 lg:pl-[3.75rem]">
        <div className="grid gap-8 2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] 2xl:gap-10">
          <div>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }} className="text-[17px] leading-relaxed text-ink-soft text-pretty">
              {role.summary}
            </motion.p>
            <ul className="mt-5 space-y-2.5">
              {role.responsibilities.map((r, i) => (
                <motion.li
                  key={r}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, ease: EASE, delay: 0.18 + i * 0.06 }}
                  className="flex gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" strokeWidth={3} /> {r}
                </motion.li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {role.technologies.map((t, i) => (
                <motion.span
                  key={t}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.3 + i * 0.04 }}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-soft"
                >
                  {t}
                </motion.span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {role.achievements.map((a, i) => {
              const Icon = achievementIcons[a.icon] ?? Rocket;
              return (
                <motion.div
                  key={a.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.08 }}
                  className="flex gap-3 rounded-2xl border border-line bg-surface p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-green">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{a.title}</span>
                    <span className="block text-[13px] leading-snug text-muted">{a.description}</span>
                  </span>
                </motion.div>
              );
            })}
            {shots.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.45 }}
                data-lenis-prevent
                className="hide-scrollbar flex snap-x gap-2.5 overflow-x-auto pt-1"
              >
                {shots.map((p) => (
                  <img key={p.src} src={p.src} alt={p.alt} loading="lazy" className="aspect-[16/10] w-[70%] shrink-0 snap-start rounded-xl border border-line object-cover object-top lg:w-[48%]" />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* One row                                                             */
/* ------------------------------------------------------------------ */
function Row({
  role,
  index,
  open,
  desktop,
  onToggle,
}: {
  role: ExperienceRole;
  index: number;
  open: boolean;
  desktop: boolean;
  onToggle: () => void;
}) {
  const d = Math.min(index, 3) * 0.06;
  return (
    <li className="relative">
      {/* divider draws in */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ duration: 1.1, ease: EASE, delay: d }}
        className="absolute inset-x-0 top-0 h-px origin-left bg-line"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group relative block w-full overflow-hidden text-left"
      >
        {/* fill rises on hover / when open */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 origin-bottom bg-green-pale transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            open ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100",
          )}
        />
        {desktop ? (
          <motion.span
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            className="relative grid grid-cols-[minmax(0,1fr)_auto_40px] items-center gap-5 py-6 pr-4 transition-transform duration-500 group-hover:translate-x-3"
          >
            <span className="flex min-w-0 items-center gap-4">
              <motion.span initial={{ scale: 0, rotate: -30 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 220, damping: 16, delay: d + 0.1 }}>
                <Logo role={role} size="h-11 w-11" />
              </motion.span>
              <span className="min-w-0">
                <Mask delay={d + 0.05}>
                  <span className="flex items-center gap-2.5">
                    <span className="truncate font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-ink">{shortCompany(role.company)}</span>
                    {role.isCurrent && <CurrentDot />}
                  </span>
                </Mask>
                <Mask delay={d + 0.1} className="text-sm text-muted">
                  {role.title} · {role.employmentType}
                </Mask>
              </span>
            </span>
            <Mask delay={d} className="text-right text-sm font-medium tabular-nums text-muted">
              {shortPeriod(role.period)}
            </Mask>
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500",
                open ? "rotate-45 border-ink bg-ink text-bg" : "border-line text-ink group-hover:border-ink",
              )}
            >
              <Plus className="h-4 w-4" />
            </span>
          </motion.span>
        ) : (
          <motion.span
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ type: "spring", stiffness: 140, damping: 20, delay: d }}
            className="relative flex items-center gap-3.5 py-5"
          >
            <Logo role={role} size="h-12 w-12" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                {shortPeriod(role.period)} {role.isCurrent && <CurrentDot />}
              </span>
              <span className="mt-0.5 block truncate font-display text-xl font-semibold tracking-[-0.02em] text-ink">{shortCompany(role.company)}</span>
              <span className="block truncate text-[13px] text-ink-soft">{role.title}</span>
            </span>
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                open ? "rotate-45 border-ink bg-ink text-bg" : "border-line text-ink",
              )}
            >
              <Plus className="h-4 w-4" />
            </span>
          </motion.span>
        )}
      </button>
      <AnimatePresence initial={false}>{open && <Details key="d" role={role} />}</AnimatePresence>
    </li>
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
      className={cn("relative overflow-hidden rounded-[2rem] bg-[#030705] text-white shadow-[0_40px_120px_-36px_rgba(22,163,74,0.55)] ring-1 ring-white/10", className)}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_48%_at_50%_42%,rgba(74,222,128,0.22),transparent_68%)]" />
      <SafeGL fallback={<div className="absolute inset-0 grid place-items-center text-sm text-white/50">3D view unavailable</div>}>
        <CareerGlobe stops={stops} home={{ lng: HOME.coords[0], lat: HOME.coords[1] }} active={active} />
      </SafeGL>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(0,0,0,0.42)_100%)]" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-5 top-5 flex items-start justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 sm:inset-x-6 sm:top-6">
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
            className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md"
          >
            {role ? (
              <>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-green-light">
                  <MapPin className="h-3 w-3" /> {place?.remote ? "Remote client" : "On site"}
                </p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug tracking-tight">{shortCompany(role.company)}</p>
                <p className="truncate text-[13px] text-white/60">{place?.place ?? role.location}</p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-green-light">
                  <Home className="h-3 w-3" /> Home base
                </p>
                <p className="mt-1 font-display text-lg font-semibold tracking-tight">Santo Tomas, Isabela</p>
                <p className="text-[13px] text-white/60">Open a role to see its location</p>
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
 * Experience — a clean, editorial list of roles.
 * Opening a role turns the globe to that place and shows only its name.
 */
export function Experience() {
  const desktop = useIsDesktop();
  const [open, setOpen] = useState<string | null>(experienceRoles[0]?.id ?? null);
  const active = open;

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
              <p className="text-lg leading-relaxed text-muted">Offices in Tuguegarao, Santo Tomas, and Makati, with remote clients in Melbourne and Trinidad and Tobago.</p>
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

        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-10 sm:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div className={cn(desktop && "sticky top-24 self-start")}>
            <GlobePanel active={active} className={desktop ? "aspect-[4/5]" : "aspect-square"} />
          </div>
          <ul className="relative self-start">
            {experienceRoles.map((role, i) => (
              <Row
                key={role.id}
                role={role}
                index={i}
                open={open === role.id}
                desktop={desktop}
                onToggle={() => setOpen(open === role.id ? null : role.id)}
              />
            ))}
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: EASE }}
              className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
            />
          </ul>
        </div>
      </div>
    </section>
  );
}
