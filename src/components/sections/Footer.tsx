import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { brandLogo, contactEmail, heroCopy, navLinks, socialLinks } from "../../data/site";
import { scrollToTarget } from "../../lib/scroll";
import { EASE } from "../fx/Motion";

const WORD = "Punzalan";

export function Footer() {
  return (
    <footer id="footer" className="relative z-10 overflow-hidden pt-20">
      <div className="container-x">
        <div className="grid gap-10 border-t border-line pt-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img src={brandLogo.src} alt="" className="h-10 w-10 rounded-full object-cover" />
              <span className="font-display text-lg font-semibold tracking-tight text-ink">
                Ralph<span className="text-green">.</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{heroCopy.tagline}</p>
            <a href={`mailto:${contactEmail}`} className="mt-4 inline-block text-sm font-medium text-ink underline-offset-4 hover:underline">
              {contactEmail}
            </a>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Navigate</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-ink-soft transition-colors hover:text-green-dark">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Connect</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="text-ink-soft transition-colors hover:text-green-dark">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex md:col-span-1 md:justify-end">
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              aria-label="Back to top"
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              <ArrowUp className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-1" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-16 select-none" aria-hidden="true">
        <div className="flex justify-center overflow-hidden">
          {WORD.split("").map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: "100%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true, margin: "0px 0px -5% 0px" }}
              transition={{ duration: 1.1, ease: EASE, delay: i * 0.05 }}
              className="text-gradient inline-block font-display text-[21vw] font-semibold leading-[0.78] tracking-[-0.06em]"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted sm:flex-row">
        <span>© {new Date().getFullYear()} R4lph Matthew Punzalan. All rights reserved.</span>
        <span>Designed &amp; built in Isabela, PH</span>
      </div>
    </footer>
  );
}
