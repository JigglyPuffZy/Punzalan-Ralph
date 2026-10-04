import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../../lib/utils";

export const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Reveal — fade/blur/rise when entering the viewport                  */
/* ------------------------------------------------------------------ */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  once = true,
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  style?: CSSProperties;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* SplitText — words rise out of a mask                                */
/* ------------------------------------------------------------------ */
export interface TextSegment {
  text: string;
  className?: string;
  /** force a line break after this segment */
  br?: boolean;
}

export function SplitText({
  segments,
  className,
  delay = 0,
  stagger = 0.045,
  immediate = false,
  play,
  as: Tag = "span",
}: {
  segments: TextSegment[];
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  /** when given, controls playback directly (e.g. wait for the splash screen) */
  play?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = play ?? (immediate || inView);
  let index = 0;

  return (
    <Tag ref={ref as never} className={className}>
      <span className="sr-only">{segments.map((s) => s.text).join(" ")}</span>
      <span aria-hidden="true">
        {segments.map((segment, si) => (
          <span key={si}>
            {segment.text.split(" ").filter(Boolean).map((word, wi) => {
              const i = index++;
              return (
                <span
                  key={wi}
                  className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
                >
                  <motion.span
                    className={cn("inline-block will-change-transform", segment.className)}
                    initial={{ y: "115%", rotate: 4 }}
                    animate={show ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ duration: 1, ease: EASE, delay: delay + i * stagger }}
                  >
                    {word}
                  </motion.span>
                  {" "}
                </span>
              );
            })}
            {segment.br && <br />}
          </span>
        ))}
      </span>
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* ScrubWords — paragraph lights up word-by-word with scroll           */
/* ------------------------------------------------------------------ */
function ScrubWord({
  word,
  progress,
  range,
  className,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  className?: string;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className={cn("inline-block", className)}>
      {word}
      {" "}
    </motion.span>
  );
}

export function ScrubWords({
  segments,
  className,
}: {
  segments: TextSegment[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.45"] });
  const words = segments.flatMap((s) =>
    s.text.split(" ").filter(Boolean).map((w) => ({ w, className: s.className })),
  );
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{segments.map((s) => s.text).join(" ")}</span>
      <span aria-hidden="true">
        {words.map((item, i) => {
          const start = i / words.length;
          return (
            <ScrubWord
              key={i}
              word={item.w}
              className={item.className}
              progress={scrollYProgress}
              range={[start, Math.min(1, start + 1.5 / words.length + 0.04)]}
            />
          );
        })}
      </span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic — element leans toward the cursor                          */
/* ------------------------------------------------------------------ */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 180, damping: 14, mass: 0.4 });
  const y = useSpring(0, { stiffness: 180, damping: 14, mass: 0.4 });

  return (
    <motion.div
      ref={ref}
      className={className ?? "inline-block"}
      style={{ x, y }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* TiltCard — 3D tilt with moving glare                               */
/* ------------------------------------------------------------------ */
export function TiltCard({
  children,
  className,
  max = 7,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useTransform(
    [gx, gy] as MotionValue<number>[],
    ([x, y]: number[]) =>
      `radial-gradient(600px circle at ${x}% ${y}%, rgba(255,255,255,0.35), transparent 40%)`,
  );

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      className={cn("relative [transform-style:preserve-3d]", className)}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const px = (event.clientX - r.left) / r.width;
        const py = (event.clientY - r.top) / r.height;
        ry.set((px - 0.5) * max * 2);
        rx.set(-(py - 0.5) * max * 2);
        gx.set(px * 100);
        gy.set(py * 100);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: glare }}
      />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Counter — counts up when visible ("20+" → 0…20 +)                  */
/* ------------------------------------------------------------------ */
export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : value;
  const [display, setDisplay] = useState(match ? 0 : value);

  useEffect(() => {
    if (!inView || !match) return;
    const controls = animate(0, target, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, target]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
      {match ? suffix : ""}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Section header                                                      */
/* ------------------------------------------------------------------ */
export function SectionHeader({
  index,
  eyebrow,
  lead,
  accent,
  trailing,
  subtitle,
  align = "left",
  className,
}: {
  index: string;
  eyebrow: string;
  lead: string;
  accent: string;
  trailing?: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [36, -36]);
  const ghostX = useTransform(scrollYProgress, [0, 1], ["18%", "-12%"]);
  const ghostOpacity = useTransform(scrollYProgress, [0, 0.35, 0.8, 1], [0, 1, 1, 0]);
  return (
    <div ref={ref} className={cn("relative", centered && "mx-auto text-center", className)}>
      {!centered && (
        <motion.span
          aria-hidden="true"
          style={{ x: ghostX, opacity: ghostOpacity }}
          className="text-outline pointer-events-none absolute -top-10 left-[55%] hidden select-none font-display text-[13rem] font-semibold leading-none tracking-[-0.06em] lg:block"
        >
          {index}
        </motion.span>
      )}
      <Reveal className={cn("mb-6 flex items-center gap-3", centered && "justify-center")} y={12}>
        <span className="font-display text-xs font-semibold tabular-nums text-green-dark">{index}</span>
        <motion.span
          className="h-px w-10 origin-left bg-green/60"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        />
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">{eyebrow}</span>
      </Reveal>
      <motion.div style={{ y: titleY }}>
      <SplitText
        as="h2"
        className={cn(
          "font-display text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink text-balance",
          centered && "mx-auto",
        )}
        segments={[
          { text: lead },
          { text: accent, className: "font-serif-accent text-gradient pr-1" },
          ...(trailing ? [{ text: trailing }] : []),
        ]}
      />
      </motion.div>
      {subtitle && (
        <Reveal delay={0.25} className={cn("mt-6 max-w-xl", centered && "mx-auto")}>
          <p className="text-lg leading-relaxed text-muted text-pretty">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
