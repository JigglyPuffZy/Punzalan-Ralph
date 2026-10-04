import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { brandLogo, contactEmail, navLinks, socialLinks } from "../../data/site";
import { stopScroll } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { EASE, Magnetic } from "../fx/Motion";
import { ThemeToggle } from "../ThemeToggle";

const sectionIds = [...navLinks.map((l) => l.href.slice(1)), "workflow"];

function useActiveSection() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return active === "workflow" ? "skills" : active;
}

export function Navbar() {
  const active = useActiveSection();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 320 && !open);
  });

  useEffect(() => {
    stopScroll(open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <nav
          aria-label="Primary"
          className={cn(
            "flex w-full max-w-5xl items-center justify-between gap-3 rounded-full py-2 pl-3 pr-2 transition-all duration-500",
            scrolled ? "glass shadow-[0_10px_40px_-18px_rgba(11,20,16,0.25)]" : "border border-transparent",
          )}
        >
          <a href="#home" className="flex items-center gap-2.5 rounded-full pr-2" aria-label="Back to top">
            <img src={brandLogo.src} alt="" className="h-8 w-8 rounded-full object-cover" />
            <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
              Ralph<span className="text-green">.</span>
            </span>
          </a>

          <ul className="relative hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const id = link.href.slice(1);
              const isActive = active === id;
              return (
                <li key={link.href} className="relative">
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <a
                    href={link.href}
                    className={cn(
                      "relative z-10 block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                      isActive ? "text-bg" : "text-muted hover:text-ink",
                    )}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle className="!h-10 !w-10 !rounded-full !border-line !bg-surface/80" />
            <Magnetic strength={0.25} className="hidden sm:inline-block">
              <a
                href="#contact"
                className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-green transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
                <span className="relative">Let&apos;s talk</span>
                <ArrowUpRight className="relative h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-line bg-surface/80 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <span className="h-px w-4 bg-ink" />
              <span className="h-px w-4 bg-ink" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex flex-col bg-ink text-bg"
            initial={{ clipPath: "circle(0% at 95% 4%)" }}
            animate={{ clipPath: "circle(150% at 95% 4%)" }}
            exit={{ clipPath: "circle(0% at 95% 4%)" }}
            transition={{ duration: 0.8, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between px-6 pt-6">
              <span className="text-xs uppercase tracking-[0.22em] text-bg/50">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-bg/20"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-10 flex flex-1 flex-col gap-1 px-6">
              {navLinks.map((link, i) => (
                <li key={link.href} className="overflow-hidden">
                  <motion.a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 py-1 font-display text-[clamp(2.6rem,11vw,4.5rem)] font-semibold leading-none tracking-tight"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.15 + i * 0.06 }}
                  >
                    <span className="text-sm font-medium tabular-nums text-green">0{i + 1}</span>
                    <span className={active === link.href.slice(1) ? "font-serif-accent text-green" : ""}>
                      {link.label}
                    </span>
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="flex flex-wrap gap-x-6 gap-y-2 px-6 pb-10 text-sm text-bg/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              exit={{ opacity: 0 }}
            >
              <a href={`mailto:${contactEmail}`} className="text-bg">
                {contactEmail}
              </a>
              {socialLinks.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
