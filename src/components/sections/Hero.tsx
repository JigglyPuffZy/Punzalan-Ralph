import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { useRef } from "react";
import { experienceRoles } from "../../data/experience";
import { contactEmail, heroCopy, profileImage, resumeDownloadName, resumePdfUrl, socialLinks } from "../../data/site";
import { EASE, Magnetic, SplitText } from "../fx/Motion";
import { SocialIcon, platformFromLabel } from "../ui/SocialIcon";

const roles = heroCopy.tagline.split("·").map((r) => r.trim());
const current = experienceRoles.find((r) => r.isCurrent) ?? experienceRoles[0];
const heroSocials = [
  ...socialLinks.filter((s) => ["LinkedIn", "GitHub"].includes(s.label)),
  { label: "Email", href: `mailto:${contactEmail}` },
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1, ease: EASE, delay },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -260]);

  return (
    <section ref={ref} id="home" className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-24">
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

      <motion.div style={{ y, opacity, scale }} className="container-x relative">
        <div className="max-w-[60rem]">
          <motion.div {...fadeUp(0.05)} className="mb-8 flex flex-wrap items-center gap-3">
            <span className="glass inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-sm text-ink-soft">
              <span className="relative flex h-2.5 w-2.5">
                <span className="pulse-ring absolute inset-0 rounded-full bg-green" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-green" />
              </span>
              Available for new projects
            </span>
            <span className="text-sm text-muted">Isabela, Philippines</span>
          </motion.div>

          <SplitText
            as="h1"
            immediate
            delay={0.12}
            stagger={0.05}
            className="font-display text-[clamp(2.75rem,7.4vw,6.4rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-ink text-balance"
            segments={[
              { text: "Building digital products that" },
              { text: "look refined", className: "font-serif-accent text-gradient pr-[0.06em]" },
              { text: "and work seamlessly." },
            ]}
          />

          <motion.ul {...fadeUp(0.55)} className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-3" aria-label="Roles">
            {roles.map((role, i) => (
              <li key={role} className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.16em] text-green-dark sm:text-sm">
                {i > 0 && <span className="hidden h-1 w-1 rounded-full bg-green/50 sm:block" aria-hidden="true" />}
                {role}
              </li>
            ))}
          </motion.ul>

          <motion.p {...fadeUp(0.65)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted text-pretty sm:text-xl">
            {heroCopy.description}
          </motion.p>

          <motion.div {...fadeUp(0.8)} className="mt-10 flex flex-wrap items-center gap-3">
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
            <div className="ml-1 flex items-center gap-2">
              {heroSocials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface/70 text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-green/40 hover:text-green-dark"
                >
                  <SocialIcon platform={platformFromLabel(s.label)} />
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* floating profile card (desktop) */}
      <motion.div
        style={{ y: cardY }}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay: 1 }}
        className="absolute bottom-[18%] right-[6%] hidden xl:block"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="glass flex items-center gap-3 rounded-2xl p-3 pr-5 shadow-[0_20px_60px_-30px_rgba(11,20,16,0.35)]"
        >
          <img
            src={profileImage.src}
            alt=""
            className="h-12 w-12 rounded-xl object-cover"
            onError={(e) => ((e.currentTarget as HTMLImageElement).src = profileImage.fallback)}
          />
          <div>
            <p className="text-sm font-semibold text-ink">Currently</p>
            <p className="max-w-[15rem] truncate text-xs text-muted">
              {current.title} · {current.company}
            </p>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        {...fadeUp(1.1)}
        className="container-x absolute inset-x-0 bottom-8 flex items-end justify-between"
      >
        <a href="#about" className="group flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-muted">
          <span className="relative h-12 w-px overflow-hidden bg-line">
            <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-green-dark" />
          </span>
          Scroll to explore
          <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
        </a>
        <span className="hidden text-xs uppercase tracking-[0.22em] text-muted sm:block">Portfolio © {new Date().getFullYear()}</span>
      </motion.div>
    </section>
  );
}
