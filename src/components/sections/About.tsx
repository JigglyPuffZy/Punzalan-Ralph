import { motion, useScroll, useTransform } from "framer-motion";
import { MapPin, Quote } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { aboutModes, aboutPrinciples, aboutQuote, aboutStats } from "../../data/about";
import { profileImage, sectionHeaders } from "../../data/site";
import { cn } from "../../lib/utils";
import { Counter, EASE, ScrubWords, SectionHeader, TiltCard } from "../fx/Motion";

/** Bento tile that rises and tips up in 3D when it enters. */
function Tile({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: 14, transformPerspective: 1200 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1200 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, ease: EASE, delay }}
      className={cn("min-w-0", className)}
    >
      {children}
    </motion.div>
  );
}

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <TiltCard max={8} className="group h-full rounded-[2rem]">
      <div ref={ref} className="relative h-full min-h-[26rem] overflow-hidden rounded-[2rem] bg-green-pale">
        <motion.img
          src={profileImage.src}
          alt={profileImage.alt}
          style={{ y: imgY }}
          className="absolute inset-0 h-full w-full scale-[1.15] object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.2]"
          loading="lazy"
          onError={(e) => ((e.currentTarget as HTMLImageElement).src = profileImage.fallback)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
        <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="pulse-ring absolute inset-0 rounded-full bg-green" />
            <span className="relative h-2 w-2 rounded-full bg-green" />
          </span>
          Open to work
        </span>
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="font-display text-2xl font-semibold tracking-tight">R4lph Matthew Punzalan</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
            <MapPin className="h-3.5 w-3.5" /> Isabela, Philippines
          </p>
        </div>
      </div>
    </TiltCard>
  );
}

function ServiceCard({ mode, index }: { mode: (typeof aboutModes)[number]; index: number }) {
  const Icon = mode.icon;
  return (
    <Tile delay={0.1 + index * 0.1} className="h-full">
      <div className="card group relative flex h-full flex-col overflow-hidden p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-green/30 hover:shadow-[0_40px_80px_-50px_rgba(21,128,61,0.55)]">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-green/10 blur-3xl transition-transform duration-700 group-hover:scale-150"
        />
        <div className="relative flex items-center justify-between">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-green transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
            <Icon className="h-5 w-5" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-green-dark">I {mode.verb}</span>
        </div>
        <h3 className="relative mt-6 font-display text-2xl font-semibold leading-tight tracking-tight text-ink">
          {mode.headline}
        </h3>
        <p className="relative mt-3 flex-1 leading-relaxed text-muted">{mode.body}</p>
        <ul className="relative mt-6 flex flex-wrap gap-2">
          {mode.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-green/25 bg-green-pale px-3 py-1 text-xs font-medium text-green-dark">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </Tile>
  );
}

function PrinciplesBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "0%"]);
  const row = [...aboutPrinciples, ...aboutPrinciples, ...aboutPrinciples];

  return (
    <div ref={ref} className="relative mt-28 select-none overflow-hidden py-6" aria-label={aboutPrinciples.join(", ")}>
      {[x1, x2].map((x, r) => (
        <motion.div key={r} style={{ x }} className="flex w-max items-center gap-10 whitespace-nowrap py-2" aria-hidden="true">
          {row.map((p, i) => (
            <span key={i} className="flex items-center gap-10">
              <span
                className={cn(
                  "font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-none tracking-[-0.04em]",
                  (i + r) % 2 === 0 ? "text-ink" : "text-outline font-serif-accent",
                )}
              >
                {p}
              </span>
              <span className="text-[clamp(1.5rem,4vw,3rem)] text-green">✦</span>
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

export function About() {
  const h = sectionHeaders.about;
  return (
    <section id="about" className="relative z-10 py-28 sm:py-40">
      <div className="container-x">
        <SectionHeader index="01" eyebrow={h.eyebrow} lead={h.titleLead} accent={`${h.titleAccent}.`} />

        {/* Bento: portrait | story + numbers */}
        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          <Tile className="lg:col-span-4 lg:row-span-2">
            <Portrait />
          </Tile>

          <Tile delay={0.08} className="lg:col-span-8">
            <div className="card relative h-full overflow-hidden p-7 sm:p-10">
              <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-40" />
              <ScrubWords
                className="relative font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium leading-[1.22] tracking-[-0.02em] text-ink"
                segments={[
                  { text: "Front-end developer, UI/UX designer and video editor based in" },
                  { text: "Isabela, Philippines.", className: "font-serif-accent text-green-dark" },
                  { text: "I build interfaces that are fast and accessible, design flows that feel obvious, and cut stories people" },
                  { text: "finish watching.", className: "font-serif-accent text-green-dark" },
                ]}
              />
              <div className="relative mt-8 flex items-start gap-3 border-t border-line pt-6">
                <Quote className="mt-1 h-5 w-5 shrink-0 text-green" />
                <p className="font-serif-accent text-xl leading-snug text-ink-soft sm:text-2xl">{aboutQuote}</p>
              </div>
            </div>
          </Tile>

          <div className="grid grid-cols-3 gap-4 lg:col-span-8">
            {aboutStats.map((stat, i) => (
              <Tile key={stat.label} delay={0.16 + i * 0.08}>
                <div className="card group relative h-full overflow-hidden p-5 sm:p-7">
                  <Counter
                    value={stat.value}
                    className="block font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl"
                  />
                  <span className="mt-2 block text-xs font-medium uppercase tracking-[0.12em] text-muted sm:text-sm sm:normal-case sm:tracking-normal">
                    {stat.label}
                  </span>
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 origin-left bg-gradient-to-r from-green-dark to-green"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.6, ease: EASE, delay: 0.4 + i * 0.12 }}
                  />
                </div>
              </Tile>
            ))}
          </div>
        </div>

        {/* What I do — all three visible, no tabs to click through */}
        <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            What I <span className="font-serif-accent text-green-dark">do</span>
          </h3>
          <p className="max-w-sm text-muted">Three disciplines, one person — so design, build and video stay consistent.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {aboutModes.map((mode, i) => (
            <ServiceCard key={mode.id} mode={mode} index={i} />
          ))}
        </div>
      </div>

      <PrinciplesBand />
    </section>
  );
}
