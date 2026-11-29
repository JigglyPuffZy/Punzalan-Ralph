import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Clapperboard, Code2, LayoutTemplate, MessagesSquare, PenTool, Timer, Workflow, type LucideIcon } from "lucide-react";
import { type PointerEvent } from "react";
import { scrollToTarget } from "../../lib/scroll";
import { cn } from "../../lib/utils";
import { ACCENT_CLASS, EASE, Eyebrow, Reveal, SplitText, TITLE_CLASS } from "../fx/Motion";

interface Service {
  icon: LucideIcon;
  title: string;
  blurb: string;
  deliverables: string[];
  stack: string;
}

const SERVICES: Service[] = [
  {
    icon: Code2,
    title: "Full-stack web development",
    blurb: "Complete web applications with responsive interfaces, backend APIs, authentication and database integration.",
    deliverables: ["Dashboards & web apps", "Backend APIs & authentication", "Database design & integration", "Deployment on Vercel"],
    stack: "React · Next.js · TypeScript · Node.js · Supabase",
  },
  {
    icon: PenTool,
    title: "UI/UX design",
    blurb: "Interfaces that are easy to use and good to look at, from first wireframe to a clickable prototype.",
    deliverables: ["Wireframes & user flows", "High-fidelity UI in Figma", "Clickable prototypes", "Reusable design systems"],
    stack: "Figma · Prototyping · Design systems",
  },
  {
    icon: LayoutTemplate,
    title: "CMS & website builds",
    blurb: "Sites your team can update without a developer, set up properly and styled to match your brand.",
    deliverables: ["WordPress & Elementor sites", "Divi and theme customisation", "Content structure & SEO basics", "Hand-off and training"],
    stack: "WordPress · Elementor · Divi",
  },
  {
    icon: Clapperboard,
    title: "Video editing",
    blurb: "Edits with rhythm and clarity for brands, programmes and social channels, cut, coloured and mixed.",
    deliverables: ["Promos & explainer videos", "Reels and short-form content", "Motion titles & transitions", "Colour and sound polish"],
    stack: "Premiere Pro · DaVinci Resolve · CapCut",
  },
];

const PROMISES: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Workflow, title: "Design + build in one", body: "No hand-off gaps between designer and developer." },
  { icon: MessagesSquare, title: "Clear communication", body: "Regular updates and a shared plan from day one." },
  { icon: Timer, title: "Shipped on schedule", body: "Scoped milestones so you always know what's next." },
];

function ServiceCard({ s, i }: { s: Service; i: number }) {
  const Icon = s.icon;
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 160, damping: 18 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay: (i % 2) * 0.12 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className="card group relative flex flex-col overflow-hidden p-7 transition-shadow duration-500 hover:shadow-[0_40px_80px_-45px_rgba(21,128,61,0.6)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(460px circle at var(--mx,50%) var(--my,0%), rgba(34,197,94,0.12), transparent 45%)" }}
      />
      <span aria-hidden="true" className="text-outline pointer-events-none absolute right-7 top-7 font-display text-[3.5rem] font-semibold leading-none tracking-[-0.04em] sm:right-8 sm:top-8">
        0{i + 1}
      </span>
      <div className="relative flex flex-1 flex-col">
        <motion.span
          initial={{ scale: 0.4, rotate: -40 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.2 + (i % 2) * 0.12 }}
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-green shadow-[0_12px_28px_-12px_rgba(34,197,94,0.7)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
        >
          <Icon className="h-6 w-6" />
        </motion.span>
        <h3 className="mt-7 font-display text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-[1.7rem]">{s.title}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.blurb}</p>
        <ul className="mb-6 mt-5 grid gap-2 sm:grid-cols-2">
          {s.deliverables.map((d, k) => (
            <motion.li
              key={d}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.3 + k * 0.06 }}
              className="flex gap-2 text-sm text-ink-soft"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" strokeWidth={3} /> {d}
            </motion.li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-5">
          <span className="text-xs font-medium text-muted">{s.stack}</span>
          <button
            type="button"
            onClick={() => scrollToTarget("#contact")}
            aria-label={`Ask about ${s.title}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-all duration-300 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-bg"
          >
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/** Services — what I can do for a client, plus a call to action. */
export function Services() {
  return (
    <section id="services" aria-label="Services" className="relative z-10 overflow-x-clip bg-bg py-28 sm:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_30%_at_10%_20%,rgba(190,242,100,0.10),transparent_70%)]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal y={12}>
              <Eyebrow>Services</Eyebrow>
            </Reveal>
            <SplitText as="h2" className={cn("mt-5", TITLE_CLASS)} segments={[{ text: "How I can" }, { text: "help.", className: ACCENT_CLASS }]} />
          </div>
          <Reveal delay={0.15} className="max-w-md">
            <p className="text-lg leading-relaxed text-muted">
              Need a site, an app, a design or an edit? Pick what you need, or bundle them and get one person who owns it end to end.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 sm:mt-20 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.title} s={s} i={i} />
          ))}
        </div>

        {/* why work with me */}
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {PROMISES.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: EASE, delay: i * 0.1 }}
                className="flex gap-4 rounded-3xl border border-line bg-surface/60 p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold text-ink">{p.title}</span>
                  <span className="block text-sm text-muted">{p.body}</span>
                </span>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
