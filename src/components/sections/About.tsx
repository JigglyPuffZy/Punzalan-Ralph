import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Award, Download, GraduationCap, MapPin } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { aboutAwards, aboutEducation, aboutImpact, aboutModes, aboutPrinciples, aboutStats, aboutSummary } from "../../data/about";
import { profileImage, resumeDownloadName, resumePdfUrl } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { Counter, EASE, Eyebrow, Reveal } from "../fx/Motion";
import { AboutDisciplineVisual } from "./AboutDisciplineVisual";

/* ------------------------------------------------------------------ */
/* 1. Statement — big type that lights up word by word as you scroll,  */
/*    with a tiny portrait pill tucked into the sentence.             */
/* ------------------------------------------------------------------ */
type Token = { w: string; accent?: boolean } | { pill: true };
const STATEMENT: Token[] = [
  { w: "Hi," },
  { w: "I'm" },
  { w: "Ralph,", accent: true },
  { pill: true },
  { w: "a" },
  { w: "developer," },
  { w: "designer" },
  { w: "and" },
  { w: "editor" },
  { w: "who" },
  { w: "cares" },
  { w: "about" },
  { w: "the" },
  { w: "details" },
  { w: "and" },
  { w: "the" },
  { w: "people", accent: true },
  { w: "behind", accent: true },
  { w: "them.", accent: true },
];

function Word({ children, progress, range, accent }: { children: ReactNode; progress: MotionValue<number>; range: [number, number]; accent?: boolean }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, [10, 0]);
  return (
    <motion.span style={{ opacity, y }} className={cn("inline-block", accent && "text-gradient")}>
      {children}
    </motion.span>
  );
}

function Pill({ progress, range }: { progress: MotionValue<number>; range: [number, number] }) {
  const scale = useTransform(progress, range, [0.3, 1]);
  const rotate = useTransform(progress, range, [-25, 0]);
  return (
    <motion.span
      style={{ scale, rotate }}
      className="relative mx-[0.08em] inline-block h-[0.82em] w-[1.6em] translate-y-[0.1em] overflow-hidden rounded-full align-baseline ring-2 ring-green/40"
    >
      <img src={profileImage.src} alt="" className="h-full w-full object-cover object-[50%_25%]" />
    </motion.span>
  );
}

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const n = STATEMENT.length;
  return (
    <p
      ref={ref}
      aria-label="Hi, I'm Ralph, a developer, designer and editor who cares about the details and the people behind them."
      className="max-w-5xl font-display text-[clamp(2rem,5.2vw,4.6rem)] font-semibold leading-[1.06] tracking-[-0.045em] text-ink"
    >
      <span aria-hidden="true" className="flex flex-wrap gap-x-[0.24em] gap-y-[0.05em]">
        {STATEMENT.map((t, i) => {
          const range: [number, number] = [i / n, Math.min(1, (i + 1.5) / n)];
          return "pill" in t ? (
            <Pill key={i} progress={scrollYProgress} range={range} />
          ) : (
            <Word key={i} progress={scrollYProgress} range={range} accent={t.accent}>
              {t.w}
            </Word>
          );
        })}
      </span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bento pieces                                                 */
/* ------------------------------------------------------------------ */
function Tile({ children, className, delay = 0, padded = true }: { children: ReactNode; className?: string; delay?: number; padded?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      className={cn(
        "card relative overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-green/30 hover:shadow-[0_30px_70px_-45px_rgba(21,128,61,0.5)]",
        padded && "p-6 sm:p-8",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">{children}</p>;
}

/* ------------------------------------------------------------------ */
/* 2. Portrait — opens like a shutter, then drifts with scroll         */
/* ------------------------------------------------------------------ */
function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: EASE }}
      className="group relative mx-auto aspect-[4/5] w-full max-w-[18rem] overflow-hidden rounded-[1.5rem] border border-line bg-green-pale lg:col-span-3 lg:max-w-none lg:self-center"
    >
      {/* shutter bars */}
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute inset-y-0 z-10 bg-bg"
          style={{ left: `${i * 25}%`, width: "25.5%", transformOrigin: "top" }}
          initial={{ scaleY: 1 }}
          whileInView={{ scaleY: 0 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.1 + i * 0.08 }}
        />
      ))}
      <motion.img
        src={profileImage.src}
        alt={profileImage.alt}
        style={{ y: imgY }}
        className="absolute inset-0 h-[116%] w-full -translate-y-[7%] object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.8 }}
        className="absolute inset-x-4 bottom-4 flex flex-col items-start gap-2 text-[#f8fafc]"
      >
        <div>
          <p className="font-display text-base font-semibold tracking-tight">R4lph Matthew Punzalan</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#f8fafc]/80">
            <MapPin className="h-3.5 w-3.5" /> Isabela, Philippines
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ffffff]/15 px-3 py-1 text-[10px] font-semibold backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
          </span>
          Available
        </span>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Intro — who I am, in a sentence and a paragraph, plus actions    */
/* ------------------------------------------------------------------ */
function Actions() {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => scrollToTarget("#contact")}
        className="group inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-5 pr-2 text-sm font-semibold text-bg"
      >
        Let&apos;s talk
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-ink transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </button>
      <a
        href={resumePdfUrl}
        download={resumeDownloadName}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-green/40"
      >
        <Download className="h-4 w-4" /> Résumé
      </a>
    </div>
  );
}

function Intro() {
  return (
    <Tile className="lg:col-span-9" delay={0.05}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-green/15 blur-3xl" />
      <div className="relative flex h-full flex-col">
        <Label>Introduction</Label>
        <p className="mt-4 max-w-2xl font-display text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-snug tracking-[-0.025em] text-ink text-pretty">
          I’m based in Isabela, Philippines, where I help teams bring their ideas to life through web development,
          UI/UX design, and video. I enjoy understanding what people need and making something that serves them well.
        </p>
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted text-pretty">{aboutSummary}</p>
        <div className="mt-8">
          <Actions />
        </div>
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Numbers — experience counters and measured results               */
/* ------------------------------------------------------------------ */
function Numbers() {
  return (
    <Tile className="lg:col-span-12" delay={0.1}>
      <Label>By the numbers</Label>
      <div className="mt-5 grid grid-cols-3">
        {aboutStats.map((s, i) => (
          <div key={s.label} className={cn("relative", i > 0 && "border-l border-line pl-4 sm:pl-8")}>
            <Counter value={s.value} className="block font-display text-[clamp(2.2rem,4.6vw,3.8rem)] font-semibold leading-none tracking-[-0.05em] text-ink" />
            <span className="mt-2 block text-xs text-muted sm:text-sm">{s.label}</span>
          </div>
        ))}
      </div>
      <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
        {aboutImpact.map((s) => (
          <li key={s.label}>
            <Counter value={s.value} className="block font-display text-2xl font-semibold leading-none tracking-[-0.04em] text-green-dark sm:text-3xl" />
            <span className="mt-2 block text-xs leading-snug text-muted sm:text-[13px]">{s.label}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Disciplines — build, design, edit side by side                   */
/* ------------------------------------------------------------------ */
function Disciplines() {
  return (
    <div className="grid gap-4 md:grid-cols-3 lg:col-span-12">
      {aboutModes.map((m, i) => {
        const Icon = m.icon;
        return (
          <Tile key={m.id} delay={i * 0.08} padded={false} className="group flex flex-col">
            <AboutDisciplineVisual mode={m.id} />
            <div className="flex flex-1 flex-col p-6 sm:p-7">
            <div className="flex items-start justify-between">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-green-dark">
                <Icon className="h-4 w-4" /> {m.verb}
              </span>
              <span className="font-display text-sm font-semibold tabular-nums text-muted">0{i + 1}</span>
            </div>
            <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">{m.label}</h3>
            <p className="mt-2 font-display text-lg font-medium leading-snug tracking-tight text-ink">{m.headline}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.body}</p>
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
              {m.tags.map((t) => (
                <li key={t} className="rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium text-ink-soft">
                  {t}
                </li>
              ))}
            </ul>
            </div>
          </Tile>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Education and awards                                             */
/* ------------------------------------------------------------------ */
function Credentials() {
  return (
    <div className="grid gap-4 lg:col-span-12 lg:grid-cols-[5fr_7fr]">
      <Tile className="flex flex-col">
        <Label>Education</Label>
        <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-pale text-green-dark">
          <GraduationCap className="h-5 w-5" />
        </span>
        <p className="mt-5 font-display text-2xl font-semibold leading-tight tracking-[-0.025em] text-ink">{aboutEducation.degree}</p>
        <p className="mt-1.5 text-[15px] text-muted">{aboutEducation.school}</p>
        <span className="mt-auto inline-flex w-fit pt-6">
          <span className="rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium tabular-nums text-ink-soft">{aboutEducation.period}</span>
        </span>
      </Tile>

      <Tile delay={0.08}>
        <Label>Certifications &amp; awards</Label>
        <ul className="mt-3 divide-y divide-line">
          {aboutAwards.map((a) => (
            <li key={a.title} className="flex items-center gap-4 py-4 first:pt-3 last:pb-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                <Award className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold tracking-tight text-ink">{a.title}</p>
                <p className="text-sm text-muted">{a.detail}</p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium tabular-nums text-ink-soft">{a.year}</span>
            </li>
          ))}
        </ul>
      </Tile>
    </div>
  );
}

/* ------------------------------------------------------------------ */
function PrinciplesBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const row = [...aboutPrinciples, ...aboutPrinciples, ...aboutPrinciples];
  return (
    <div ref={ref} className="relative z-10 select-none overflow-hidden bg-bg py-16" aria-label={aboutPrinciples.join(", ")}>
      {[x1, x2].map((x, r) => (
        <motion.div key={r} style={{ x }} className="flex w-max items-center gap-10 whitespace-nowrap py-2" aria-hidden="true">
          {row.map((p, i) => (
            <span key={i} className="flex items-center gap-10">
              <span
                className={cn(
                  "font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-[-0.04em]",
                  (i + r) % 2 === 0 ? "text-ink" : "text-outline",
                )}
              >
                {p}
              </span>
              <span className="flex h-[clamp(2rem,5vw,4rem)] w-[clamp(2rem,5vw,4rem)] shrink-0 items-center justify-center rounded-full border border-green/40 text-green">
                <ArrowUpRight className="h-1/2 w-1/2" strokeWidth={1.5} />
              </span>
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * About — a bento layout where everything is visible at once:
 * a scroll-lit statement, then portrait + intro + numbers, three disciplines,
 * and education with awards.
 */
export function About() {
  return (
    <>
      <section id="about" aria-label="About" className="relative z-10 overflow-x-clip bg-bg pb-10 pt-28 sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_30%_at_90%_5%,rgba(34,197,94,0.10),transparent_70%)]" />
        <div className="container-x relative">
          <Reveal y={12}>
            <Eyebrow>About me</Eyebrow>
          </Reveal>
          <div className="mt-6 sm:mt-8">
            <Statement />
          </div>

          <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-12">
            <Portrait />
            <Intro />
            <Numbers />
            <Disciplines />
            <Credentials />
          </div>
        </div>
      </section>
      <PrinciplesBand />
    </>
  );
}
