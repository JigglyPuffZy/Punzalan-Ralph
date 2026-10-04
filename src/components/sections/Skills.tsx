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

/** A slowly turning 3D globe of tools. Drag-free: it leans toward the cursor and spins faster as you scroll. */
function SkillSphere() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const state = useRef({ ax: -0.3, ay: 0, vx: 0.0012, vy: 0.0035, tx: 0, ty: 0, hover: false });
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const R = 155;
  const P = 620;

  const points = useRef(
    allSkills.map((_, i) => {
      // Fibonacci sphere: evenly spaced points
      const n = allSkills.length;
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    }),
  );

  useAnimationFrame((_, delta) => {
    const st = state.current;
    const dt = Math.min(delta, 50) / 16.7;
    const boost = Math.min(Math.abs(scrollVelocity.get()) / 4000, 0.03);
    const targetVy = st.hover ? st.tx * 0.012 : 0.0035 + boost;
    const targetVx = st.hover ? -st.ty * 0.01 : 0.0012;
    st.vy += (targetVy - st.vy) * 0.06;
    st.vx += (targetVx - st.vx) * 0.06;
    st.ay += st.vy * dt;
    st.ax += st.vx * dt;
    const [sx, cx, sy, cy] = [Math.sin(st.ax), Math.cos(st.ax), Math.sin(st.ay), Math.cos(st.ay)];
    points.current.forEach((pt, i) => {
      const el = itemRefs.current[i];
      if (!el) return;
      // rotate around Y then X
      const x1 = pt.x * cy + pt.z * sy;
      const z1 = -pt.x * sy + pt.z * cy;
      const y2 = pt.y * cx - z1 * sx;
      const z2 = pt.y * sx + z1 * cx;
      const scale = P / (P - z2 * R);
      const depth = (z2 + 1) / 2; // 0 back → 1 front
      el.style.transform = `translate(-50%, -50%) translate3d(${x1 * R * scale}px, ${y2 * R * scale}px, 0) scale(${0.62 + scale * 0.38})`;
      el.style.opacity = String(0.18 + depth * 0.82);
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.filter = depth < 0.35 ? "blur(1.5px)" : "none";
    });
  });

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative mx-auto hidden h-[460px] w-[460px] shrink-0 select-none lg:block"
      onPointerMove={(e) => {
        const r = wrapRef.current!.getBoundingClientRect();
        state.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        state.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        state.current.hover = true;
      }}
      onPointerLeave={() => (state.current.hover = false)}
    >
      <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.9),rgba(187,247,208,0.55)_45%,rgba(34,197,94,0.18)_75%,transparent_76%)] blur-[1px]" />
      <div className="absolute inset-[10%] rounded-full border border-green/20" />
      <div className="absolute inset-[10%] rotate-[70deg] scale-y-[0.35] rounded-full border border-green/25" />
      {allSkills.map((skill, i) => (
        <span
          key={skill}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className="absolute left-1/2 top-1/2 flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface/90 px-3 py-1.5 text-sm font-medium text-ink shadow-[0_10px_24px_-14px_rgba(11,20,16,0.45)] will-change-transform"
        >
          <SkillLogo skill={skill} className="h-4 w-4" />
          {skill}
        </span>
      ))}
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
      <div className="container-x flex flex-col items-center gap-10 lg:flex-row lg:justify-between">
        <SectionHeader
          index="04"
          eyebrow={h.eyebrow}
          lead={h.titleLead}
          accent={`${h.titleAccent}.`}
          subtitle={h.subtitle}
          className="w-full lg:max-w-xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotate: -20 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1.4, ease: EASE }}
        >
          <SkillSphere />
        </motion.div>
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
