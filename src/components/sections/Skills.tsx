import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useRef, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { sectionHeaders, skillGroups } from "../../data/site";
import { getSkillBrand, getSkillInitials } from "../../data/skillIcons";
import { cn } from "../../lib/utils";
import { EASE, SectionHeader } from "../fx/Motion";

const groupDescriptions: Record<string, string> = {
  design: "Design systems, interfaces, and creative tooling.",
  frontend: "Interfaces and experiences shipped to production.",
  backend: "APIs, databases, and deployment workflows.",
  platforms: "CMS platforms and no-code / low-code builds.",
  video: "Editing, motion, and post-production tools.",
};

const allSkills = Array.from(new Set(skillGroups.flatMap((g) => g.skills)));

function SkillLogo({ skill, className }: { skill: string; className?: string }) {
  const { theme } = useTheme();
  const brand = getSkillBrand(skill, theme === "dark");
  const [failed, setFailed] = useState(false);
  if (!brand || failed) {
    return (
      <span className={cn("flex items-center justify-center rounded-md bg-green-pale text-[10px] font-bold text-green-dark", className)}>
        {getSkillInitials(skill)}
      </span>
    );
  }
  return (
    <img
      src={brand.icon}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("object-contain", className)}
    />
  );
}

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/** A row that drifts on its own and speeds up / reverses with scroll velocity. */
function VelocityRow({ items, baseVelocity }: { items: string[]; baseVelocity: number }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    moveBy += direction.current * moveBy * f;
    baseX.set(baseX.get() + moveBy);
  });

  const doubled = [...items, ...items];
  return (
    <div className="flex overflow-hidden whitespace-nowrap py-2 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      <motion.div style={{ x }} className="flex shrink-0 gap-3">
        {doubled.map((skill, i) => (
          <span
            key={`${skill}-${i}`}
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-3.5 font-display text-lg font-medium tracking-tight text-ink shadow-[0_8px_30px_-22px_rgba(11,20,16,0.4)]"
          >
            <SkillLogo skill={skill} className="h-6 w-6" />
            {skill}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function SkillChip({ skill, index }: { skill: string; index: number }) {
  const brand = getSkillBrand(skill);
  return (
    <motion.li
      initial={{ opacity: 0, y: 14, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.15 + index * 0.035 }}
    >
      <a
        href={brand?.url}
        target="_blank"
        rel="noreferrer"
        style={{ ["--brand" as string]: brand?.accent ?? "#22c55e" }}
        className="group/chip flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-sm font-medium text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-[color:var(--brand)] hover:bg-[color-mix(in_oklab,var(--brand)_8%,transparent)] hover:text-ink"
      >
        <SkillLogo skill={skill} className="h-4 w-4 transition-transform duration-300 group-hover/chip:scale-110" />
        {skill}
      </a>
    </motion.li>
  );
}

export function Skills() {
  const h = sectionHeaders.skills;
  const half = Math.ceil(allSkills.length / 2);

  return (
    <section id="skills" className="relative z-10 py-28 sm:py-40">
      <div className="container-x">
        <SectionHeader index="04" eyebrow={h.eyebrow} lead={h.titleLead} accent={`${h.titleAccent}.`} subtitle={h.subtitle} />
      </div>

      <div className="mt-16 space-y-3" aria-hidden="true">
        <VelocityRow items={allSkills.slice(0, half)} baseVelocity={-2.2} />
        <VelocityRow items={allSkills.slice(half)} baseVelocity={2.2} />
      </div>

      <div className="container-x mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {skillGroups.map((group, gi) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 60, rotateX: 22, transformPerspective: 1100 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1100 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.9, ease: EASE, delay: (gi % 3) * 0.08 }}
            className={cn(
              "card group relative overflow-hidden p-6 sm:p-7",
              gi < 2 ? "lg:col-span-3" : "lg:col-span-2",
            )}
          >
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-green/10 blur-3xl transition-transform duration-700 group-hover:scale-150"
            />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tabular-nums text-green-dark">0{gi + 1}</span>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">{group.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{groupDescriptions[group.id]}</p>
              </div>
              <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted">
                {group.skills.length} tools
              </span>
            </div>
            <ul className="relative mt-6 flex flex-wrap gap-2">
              {group.skills.map((skill, i) => (
                <SkillChip key={skill} skill={skill} index={i} />
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
