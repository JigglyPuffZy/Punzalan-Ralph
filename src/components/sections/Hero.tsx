import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { useRef } from "react";
import { resumeDownloadName, resumePdfUrl } from "../../data/site";
import { useIntroDone } from "../../lib/intro";
import { EASE, Magnetic, SplitText } from "../fx/Motion";

const fadeUp = (delay: number, play: boolean) => ({
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: play ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined,
  transition: { duration: 1, ease: EASE, delay },
});

/**
 * Hero: one status line, one headline, one plain-language sentence, two actions.
 * Everything else (socials, current role, stats) lives further down the page.
 */
export function Hero() {
  const ready = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  return (
    <section ref={ref} id="home" className="hero-section relative isolate flex flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-grid absolute inset-0 -z-10 opacity-70"
        style={{
          maskImage: "radial-gradient(ellipse 50% 60% at 18% 45%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 50% 60% at 18% 45%, black 20%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -left-40 top-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-green/10 blur-[120px]"
      />

      <motion.div style={{ y, opacity, scale }} className="container-x relative flex flex-1 items-center">
        <div className="w-full max-w-[62rem]">
          <motion.p
            {...fadeUp(0.05, ready)}
            className="hero-status glass inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-sm text-ink-soft"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="pulse-ring absolute inset-0 rounded-full bg-green" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-green" />
            </span>
            Available for new projects<span className="hidden sm:inline"> · Isabela, Philippines</span>
          </motion.p>

          <SplitText
            as="h1"
            play={ready}
            delay={0.25}
            stagger={0.05}
            className="hero-title font-display font-semibold leading-[1.02] tracking-[-0.045em] text-ink text-balance"
            segments={[
              { text: "Thoughtful design." },
              { text: "Reliable development.", className: "text-gradient" },
              { text: "Ideas brought to life." },
            ]}
          />

          <motion.p {...fadeUp(0.6, ready)} className="hero-description max-w-2xl leading-relaxed text-muted text-pretty">
            I&apos;m Ralph, a <span className="font-medium text-ink">full-stack developer</span>,{" "}
            <span className="font-medium text-ink">UI/UX designer</span> and{" "}
            <span className="font-medium text-ink">video editor</span>. I help businesses turn ideas into websites,
            apps, and videos that connect with their audience. From the first sketch to launch, I bring design and development together.
          </motion.p>

          <motion.div {...fadeUp(0.75, ready)} className="hero-actions flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#projects"
                data-cursor="Work"
                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-ink py-2 pl-6 pr-2 text-[15px] font-semibold text-bg shadow-[0_18px_40px_-18px_rgba(11,20,16,0.6)]"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-green-dark transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
                <span className="relative">View my work</span>
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-green text-ink transition-transform duration-500 group-hover:rotate-45 group-hover:bg-bg">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </a>
            </Magnetic>
            <Magnetic strength={0.2}>
              <a
                href={resumePdfUrl}
                download={resumeDownloadName}
                className="glass group inline-flex items-center gap-2 rounded-full px-6 py-4 text-[15px] font-semibold text-ink transition-colors hover:border-green/40"
              >
                <Download className="h-4 w-4 transition-transform duration-500 group-hover:translate-y-0.5" />
                Download résumé
              </a>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>

      <motion.a
        {...fadeUp(1.1, ready)}
        href="#about"
        className="hero-scroll container-x group flex shrink-0 items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-muted"
      >
        <span className="relative h-6 w-px overflow-hidden bg-line">
          <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-green-dark" />
        </span>
        Scroll to explore
        <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
      </motion.a>
    </section>
  );
}
