import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { pageSections, useActiveSection } from "../../lib/sections";
import { cn } from "../../lib/utils";

/** Fixed side navigation (desktop): shows where you are and jumps to any section. */
export function SectionDots() {
  const active = useActiveSection();
  const [hovered, setHovered] = useState<string | null>(null);
  const activeIndex = pageSections.findIndex((s) => s.id === active);

  return (
    <nav
      aria-label="Page sections"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
    >
      <ol className="flex flex-col items-end gap-3">
        {pageSections.map((section, i) => {
          const isActive = section.id === active;
          const passed = i < activeIndex;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-label={section.label}
                aria-current={isActive ? "true" : undefined}
                onMouseEnter={() => setHovered(section.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(section.id)}
                onBlur={() => setHovered(null)}
                className="group flex items-center gap-3 py-0.5"
              >
                <AnimatePresence>
                  {hovered === section.id && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.25 }}
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
                        isActive ? "bg-ink text-bg" : "glass text-ink-soft",
                      )}
                    >
                      {section.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.span
                  className={cn(
                    "block rounded-full",
                    isActive ? "bg-green" : passed ? "bg-green/50" : "bg-ink/20",
                  )}
                  animate={{ height: isActive ? 22 : 8, width: 8 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
