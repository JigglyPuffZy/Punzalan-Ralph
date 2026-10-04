import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * Page-to-page transition for a section.
 * - Entering: the section rises, scales up from 0.94 and its corners tighten — like the next page sliding in.
 * - Leaving: it eases back and dims slightly as the following section takes over.
 * `sheet` gives the section its own surface so the hand-off reads as a new page.
 */
export function SectionFrame({
  children,
  sheet = false,
  exit = true,
  className,
}: {
  children: ReactNode;
  sheet?: boolean;
  exit?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start 0.25"] });
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ["end 0.85", "end start"] });
  const e = useSpring(enter, { stiffness: 140, damping: 30, mass: 0.4 });
  const l = useSpring(leave, { stiffness: 140, damping: 30, mass: 0.4 });

  const scaleIn = useTransform(e, [0, 1], [sheet ? 0.92 : 0.97, 1]);
  const scaleOut = useTransform(l, [0, 1], [1, exit ? 0.95 : 1]);
  const scale = useTransform([scaleIn, scaleOut] as never, ([a, b]: number[]) => a * b);
  const y = useTransform(e, [0, 1], [sheet ? 120 : 70, 0]);
  const opacityIn = useTransform(e, [0, 0.6], [0.35, 1]);
  const opacityOut = useTransform(l, [0, 1], [1, exit ? 0.55 : 1]);
  const opacity = useTransform([opacityIn, opacityOut] as never, ([a, b]: number[]) => a * b);
  const radius = useTransform(e, [0, 1], [96, 40]);
  // the page tips back in 3D and stands up as it arrives
  const rotateX = useTransform(e, [0, 1], [sheet ? -16 : -9, 0]);

  if (reduce) {
    return (
      <div ref={ref} className={cn("relative z-10", sheet && "sheet mx-2 rounded-[2.5rem] sm:mx-4", className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{ scale, y, opacity, rotateX, transformPerspective: 1400, borderRadius: sheet ? radius : undefined }}
      className={cn(
        "relative z-10 origin-top will-change-transform",
        sheet && "sheet mx-2 overflow-clip sm:mx-4",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
