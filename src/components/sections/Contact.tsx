import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contactDetails } from "../../data/about";
import { contactEmail, contactQuotes, sectionHeaders, socialLinks } from "../../data/site";
import { EASE, Magnetic, Reveal, SectionHeader } from "../fx/Motion";
import { SocialIcon, platformFromLabel } from "../ui/SocialIcon";

function RotatingQuote() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % contactQuotes.length), 5200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="relative mx-auto mt-6 h-16 max-w-xl overflow-hidden sm:h-12">
      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="font-display text-xl font-medium tracking-tight text-muted sm:text-2xl"
        >
          “{contactQuotes[i]}”
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export function Contact() {
  const h = sectionHeaders.contact;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.25"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [80, 40]);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contactEmail}`;
    }
  };

  return (
    <section ref={ref} id="contact" className="relative z-10 px-3 py-24 sm:px-6 sm:py-32">
      <motion.div
        style={{ scale, borderRadius: radius }}
        className="glass relative mx-auto max-w-7xl overflow-hidden px-5 py-20 sm:px-12 sm:py-28"
      >
        <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />
        <div className="relative text-center">
          <SectionHeader
           
            eyebrow={h.eyebrow}
            lead={h.titleLead}
            accent={h.titleAccent}
            trailing={h.titleTrailing.trim()}
            align="center"
          />
          <RotatingQuote />

          <Reveal delay={0.2} className="mt-12 flex justify-center">
            <Magnetic strength={0.4}>
              <a
                href={`mailto:${contactEmail}`}
                data-cursor="Say hi"
                className="group relative flex h-44 w-44 items-center justify-center overflow-hidden rounded-full bg-ink text-bg shadow-[0_30px_80px_-30px_rgba(11,20,16,0.6)] sm:h-52 sm:w-52"
              >
                <span className="absolute inset-0 scale-0 rounded-full bg-green transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100" />
                <span className="relative flex flex-col items-center gap-1 font-display text-lg font-semibold leading-tight transition-colors duration-500 group-hover:text-ink">
                  <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:rotate-45" />
                  Let&apos;s work
                  <br />
                  together
                </span>
              </a>
            </Magnetic>
          </Reveal>

          <Reveal delay={0.3} className="mt-8 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted">
              <Clock className="h-4 w-4 text-green" /> {contactDetails.responseTime}
            </span>
          </Reveal>

          <div className="mx-auto mt-14 grid max-w-4xl gap-3 text-left md:grid-cols-3">
            <Reveal className="card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                <Mail className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Email</p>
                <a href={`mailto:${contactEmail}`} className="block truncate text-sm font-medium text-ink hover:text-green-dark">
                  {contactEmail}
                </a>
              </div>
              <button
                type="button"
                onClick={copy}
                aria-label="Copy email address"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-green/40 hover:text-green-dark"
              >
                {copied ? <Check className="h-4 w-4 text-green" /> : <Copy className="h-4 w-4" />}
              </button>
            </Reveal>
            <Reveal delay={0.08} className="card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Phone</p>
                <a href={contactDetails.phoneHref} className="text-sm font-medium text-ink hover:text-green-dark">
                  {contactDetails.phoneDisplay}
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.16} className="card flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-pale text-green-dark">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Location</p>
                <p className="text-sm font-medium text-ink">{contactDetails.location}</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="mt-8 flex flex-wrap justify-center gap-2">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-green/40 hover:text-ink"
              >
                <SocialIcon platform={platformFromLabel(s.label)} className="h-4 w-4" />
                {s.label}
              </a>
            ))}
          </Reveal>
        </div>
      </motion.div>
    </section>
  );
}
