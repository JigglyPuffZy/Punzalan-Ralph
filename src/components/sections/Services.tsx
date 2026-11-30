import { motion, useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Check, Code2, Database, Globe2, Layers3, MousePointer2, Play, ShieldCheck } from "lucide-react";
import { scrollToTarget } from "../../lib/scroll";
import { ACCENT_CLASS, EASE, Eyebrow, Reveal, SplitText, TITLE_CLASS } from "../fx/Motion";
import "./services.css";

const services = [
  {
    id: "build", label: "01 / Development", title: "Web apps that support your business.",
    description: "I build web applications around the way your team and customers work, with clear interfaces, connected data, and room to grow.",
    tags: ["Full-stack applications", "APIs & authentication", "Dashboards"],
    tools: "React / Next.js / Node.js / Supabase", action: "Let's build your app",
  },
  {
    id: "design", label: "02 / UI & UX", title: "Clarity in every click.",
    description: "I help make complex products easier to use, from early wireframes to detailed designs your development team can work with.",
    tags: ["Web & mobile design", "Prototypes", "Design systems"],
    tools: "Figma / User flows / Interactive prototypes", action: "Let's shape your idea",
  },
  {
    id: "cms", label: "03 / Websites & CMS", title: "A website that feels like your brand.",
    description: "I create responsive business websites that introduce your brand clearly, help visitors find what they need, and make content updates manageable for your team.",
    tags: ["Business websites", "Landing pages", "Content management"],
    tools: "WordPress / Elementor / Divi", action: "Let's create your website",
  },
  {
    id: "video", label: "04 / Video & motion", title: "Tell your story with purpose.",
    description: "I edit brand, product, and social videos with a focus on your message, combining thoughtful pacing, sound, and motion to connect with your audience.",
    tags: ["Brand & product videos", "Reels", "Motion graphics"],
    tools: "Premiere Pro / DaVinci Resolve / CapCut", action: "Let's tell your story",
  },
] as const;

function BrowserBar({ label }: { label: string }) {
  return <div className="svc-browser-bar"><span className="svc-dots"><i /><i /><i /></span><span>{label}</span><Globe2 size={11} /></div>;
}

/** Decorative product scenes drawn in code; these are illustrations, not controls. */
function ServiceVisual({ kind }: { kind: typeof services[number]["id"] }) {
  return (
    <div className={`svc-scene svc-scene-${kind}`} aria-hidden="true">
      <div className="svc-grid" />
      {kind === "build" && <>
        <div className="svc-window svc-app">
          <BrowserBar label="Your next big thing" />
          <div className="svc-dashboard">
            <div className="svc-sidebar"><Layers3 size={16} /><i /><i /><i /><i /></div>
            <div className="svc-dashboard-body">
              <div className="svc-mini-heading"><span>Overview</span><span className="svc-live" /></div>
              <div className="svc-stat"><div><small>Total activity</small><strong>Let’s grow.</strong></div><span>↗</span></div>
              <div className="svc-chart">{[32, 50, 39, 67, 51, 78, 64, 91, 75, 100].map((h, i) => <i key={i} style={{ height: `${h}%`, "--i": i } as CSSProperties} />)}</div>
              <div className="svc-axis"><span>IDEA</span><span>LAUNCH</span></div>
            </div>
          </div>
        </div>
        <span className="svc-float svc-code"><Code2 size={15} /> Clean code. Real impact.</span>
        <span className="svc-float svc-db"><Database size={16} /><span>Connected<small>Frontend ↔ Backend</small></span><span className="svc-live" /></span>
      </>}
      {kind === "design" && <>
        <div className="svc-board">
          <div className="svc-board-label"><Layers3 size={12} /> THE DESIGN CANVAS <span>↗</span></div>
          <div className="svc-wireframe"><span /><span /><div><i /><i /><i /></div><span /></div>
          <div className="svc-design-card"><span className="svc-eyebrow">MADE FOR PEOPLE</span><strong>A little less friction.<br />A lot more possibility.</strong><div className="svc-swatches"><i /><i /><i /><i /></div><span className="svc-prototype">Explore the possibilities <ArrowUpRight size={12} /></span></div>
          <div className="svc-selection"><i /><i /><i /><i /></div>
        </div>
        <span className="svc-cursor"><MousePointer2 size={24} fill="currentColor" /><span>Ralph</span></span>
        <span className="svc-float svc-design-float">Thoughtful by design</span>
      </>}
      {kind === "cms" && <>
        <div className="svc-window svc-site">
          <BrowserBar label="A space that's yours" />
          <div className="svc-site-nav"><strong>studio<sup>®</sup></strong><span>About &nbsp; Work &nbsp; Contact</span></div>
          <div className="svc-site-body"><div><span className="svc-eyebrow">A FRESH PERSPECTIVE</span><strong>Stand out.<br />Stay you.</strong><span className="svc-site-button">Discover more <ArrowUpRight size={11} /></span></div><div className="svc-sculpture"><i /><i /><i /></div></div>
          <div className="svc-site-strip"><span>DESIGNED TO CONNECT</span><span>BUILT TO LAST ↗</span></div>
        </div>
        <div className="svc-cms-controls"><span><Layers3 size={13} /> Your content, your control</span><div><span>New chapter</span><span className="svc-publish"><Check size={11} /> Published</span></div></div>
      </>}
      {kind === "video" && <>
        <div className="svc-video-frame"><span className="svc-video-label"><i /> THE NEXT FRAME</span><div className="svc-film-art"><i /><i /><i /></div><strong>Stories.<br /><span>In motion.</span></strong><span className="svc-play"><Play size={19} fill="currentColor" /></span><span className="svc-timecode" /></div>
        <div className="svc-timeline"><div className="svc-ruler"><span>00:00</span><span>00:05</span><span>00:10</span><span>00:15</span></div><div className="svc-video-track"><i /><i /><i /><i /></div><div className="svc-audio-track">{Array.from({ length: 38 }, (_, i) => <i key={i} style={{ height: `${25 + ((i * 17) % 70)}%`, "--i": i } as CSSProperties} />)}</div><span className="svc-playhead" /></div>
      </>}
    </div>
  );
}

function ServiceCard({ service, index }: { service: typeof services[number]; index: number }) {
  const ref = useRef<HTMLElement>(null);
  // Scene motion only runs while the card is on screen.
  const live = useInView(ref, { margin: "-6% 0px -6% 0px" });
  return (
    <motion.article ref={ref} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.65, ease: EASE, delay: (index % 2) * 0.08 }} className={`svc-offering${live ? " is-live" : ""} group flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface`}>
      <ServiceVisual kind={service.id} />
          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-green-dark">{service.label}</p>
            <h3 className="mt-3 font-display text-[clamp(1.6rem,2.7vw,2.15rem)] font-semibold leading-tight tracking-[-0.035em] text-ink">{service.title}</h3>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-[15px]">{service.description}</p>
            <ul className="mb-7 mt-5 flex flex-wrap gap-2">{service.tags.map(tag => <li key={tag} className="rounded-full border border-line px-3 py-1.5 text-[11px] font-medium text-ink-soft">{tag}</li>)}</ul>
            <div className="mt-auto border-t border-line pt-5">
              <p className="text-[10px] leading-relaxed text-muted">{service.tools}</p>
              <button type="button" onClick={() => scrollToTarget("#contact")} className="mt-4 flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-ink">
                {service.action}<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-pale text-green-dark transition-colors group-hover:bg-green-dark group-hover:text-bg"><ArrowUpRight size={18} /></span>
              </button>
            </div>
          </div>
    </motion.article>
  );
}

export function Services() {
  return (
    <section id="services" aria-label="Services" className="relative z-10 overflow-hidden bg-bg py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div>
            <Reveal y={12}><Eyebrow>What we can create</Eyebrow></Reveal>
            <SplitText as="h2" className={`mt-5 ${TITLE_CLASS}`} segments={[{ text: "Good ideas." }, { text: "Made real.", className: ACCENT_CLASS }]} />
          </div>
          <Reveal className="max-w-sm" delay={0.1}><p className="text-lg leading-relaxed text-muted">Whether you need a website, an app, or a video, I’ll help you shape the idea and bring it to life with care.</p></Reveal>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 sm:mt-16 sm:gap-6">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>

        <Reveal className="mt-6" y={16}>
          <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-line bg-green-pale px-6 py-7 sm:px-8 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-green-dark/20 text-green-dark"><ShieldCheck size={22} /></span><div><p className="font-display text-xl font-semibold tracking-tight text-ink">One partner, from idea to launch.</p><p className="mt-1 text-sm text-muted">Clear communication, careful work, and a practical handover for your team.</p></div></div>
            <button type="button" onClick={() => scrollToTarget("#contact")} className="inline-flex shrink-0 items-center justify-center gap-4 self-start rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-bg lg:self-auto">Tell me what you have in mind <ArrowRight size={16} /></button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
