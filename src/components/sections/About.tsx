import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { MapPin, Quote } from "lucide-react";
import { useRef, useState } from "react";
import { aboutModes, aboutPrinciples, aboutQuote, aboutStats, type ModeId } from "../../data/about";
import { profileImage, sectionHeaders } from "../../data/site";
import { cn } from "../../lib/utils";
import { Counter, EASE, Reveal, ScrubWords, SectionHeader, TiltCard } from "../fx/Motion";

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);

  return (
    <motion.div ref={ref} style={{ rotate }} className="relative mx-auto w-full max-w-md lg:sticky lg:top-28">
      <TiltCard max={10} className="group rounded-[2rem]">
      <motion.div
        className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-green-pale"
        initial={{ clipPath: "inset(100% 0% 0% 0% round 2rem)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <motion.img
          src={profileImage.src}
          alt={profileImage.alt}
          style={{ y: imgY }}
          className="absolute inset-0 h-full w-full scale-[1.18] object-cover"
          loading="lazy"
          onError={(e) => ((e.currentTarget as HTMLImageElement).src = profileImage.fallback)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-green-light" /> Open to work
          </span>
          <p className="font-display text-2xl font-semibold tracking-tight">R4lph Matthew Punzalan</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
            <MapPin className="h-3.5 w-3.5" /> Isabela, Philippines
          </p>
        </div>
      </motion.div>
      </TiltCard>
      <motion.div
        aria-hidden="true"
        className="absolute -right-4 -top-4 -z-10 h-full w-full rounded-[2rem] border border-green/30"
        initial={{ opacity: 0, x: -16, y: 16 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
      />
    </motion.div>
  );
}

function ModeSwitcher() {
  const [activeId, setActiveId] = useState<ModeId>("build");
  const active = aboutModes.find((m) => m.id === activeId)!;

  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-display text-xl font-semibold tracking-tight text-ink">
          I{" "}
          <span className="relative inline-block min-w-[3.2ch] overflow-hidden align-bottom">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={active.verb}
                className="font-serif-accent inline-block text-2xl text-green-dark"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {active.verb}
              </motion.span>
            </AnimatePresence>
          </span>{" "}
          digital products
        </p>
        <div role="tablist" aria-label="What I do" className="flex rounded-full border border-line bg-bg p-1">
          {aboutModes.map((mode) => {
            const Icon = mode.icon;
            const selected = mode.id === activeId;
            return (
              <button
                key={mode.id}
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(mode.id)}
                className={cn(
                  "relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  selected ? "text-bg" : "text-muted hover:text-ink",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="mode-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          role="tabpanel"
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-8"
        >
          <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
            {active.headline}
          </h3>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">{active.body}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {active.tags.map((tag, i) => (
              <motion.li
                key={tag}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05, ease: EASE, duration: 0.5 }}
                className="rounded-full border border-green/25 bg-green-pale px-3.5 py-1.5 text-sm font-medium text-green-dark"
              >
                {tag}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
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

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <Portrait />
          </div>

          <div className="flex min-w-0 flex-col gap-10 lg:col-span-7">
            <ScrubWords
              className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-medium leading-[1.2] tracking-[-0.02em] text-ink"
              segments={[
                { text: "Front-end developer, UI/UX designer and video editor based in" },
                { text: "Isabela, Philippines.", className: "font-serif-accent text-green-dark" },
                { text: "I build interfaces that are fast and accessible, design flows that feel obvious, and cut stories people" },
                { text: "finish watching.", className: "font-serif-accent text-green-dark" },
              ]}
            />

            <Reveal>
              <ModeSwitcher />
            </Reveal>

            <div className="grid grid-cols-3 gap-3">
              {aboutStats.map((stat, i) => (
                <Reveal key={stat.label} delay={i * 0.1} className="card p-5 sm:p-6">
                  <Counter
                    value={stat.value}
                    className="block font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl"
                  />
                  <span className="mt-2 block text-xs font-medium uppercase tracking-[0.14em] text-muted sm:text-sm sm:normal-case sm:tracking-normal">
                    {stat.label}
                  </span>
                </Reveal>
              ))}
            </div>

            <Reveal className="flex gap-4 border-l-0 pl-0">
              <Quote className="h-8 w-8 shrink-0 text-green" />
              <p className="font-serif-accent text-2xl leading-snug text-ink-soft sm:text-3xl">{aboutQuote}</p>
            </Reveal>
          </div>
        </div>
      </div>

      <PrinciplesBand />
    </section>
  );
}
