import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { siteConfig } from '@/data/site-config';

/**
 * The ending: the file closes back to the canvas. The name is set at the full width of the
 * page and rises into place; the email is the one action.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const FIRST = 'Praneeth';

export const Ending: React.FC = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const nameY = useTransform(scrollYProgress, [0, 1], ['18%', '0%']);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${siteConfig.email}`;
    }
  };

  const links = siteConfig.socials.filter((s) => s.name !== 'Email');

  return (
    <footer id="contact" ref={ref} aria-labelledby="contact-title" className="relative overflow-x-clip bg-stage text-on-stage">
      <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)] pt-[clamp(5rem,16svh,11rem)]">
        <h2
          id="contact-title"
          className="min-w-0 max-w-[18ch] text-[clamp(2rem,4.4vw,4rem)] font-black leading-[0.98] tracking-[-0.045em] [overflow-wrap:break-word]"
        >
          Got a problem that&apos;s half code, half customer<span className="text-accent-on-stage">?</span>
        </h2>
        <p className="mt-4 max-w-[40ch] text-balance text-[clamp(1rem,1.4vw,1.15rem)] leading-snug text-on-stage-muted">
          Theory of constraints: a system only moves as fast as its bottleneck. Most growth stalls in the seam between the build and the pitch. I work both sides of it.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="write"
            className="rounded-full bg-on-stage px-6 py-3.5 text-[clamp(1rem,1.6vw,1.25rem)] font-bold text-stage transition-transform duration-150 active:scale-[0.97]"
          >
            {siteConfig.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="rounded-full px-5 py-3.5 text-[15px] font-semibold text-on-stage ring-1 ring-stage-rule transition-[background-color] duration-200 hover:bg-stage-2 active:scale-[0.97]"
          >
            <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
          </button>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-on-stage-muted">
          {links.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noreferrer" className="underline-offset-4 transition-colors duration-200 hover:text-on-stage hover:underline">
                {s.name}
              </a>
            </li>
          ))}
          <li>{siteConfig.location.split(',')[0]}</li>
        </ul>
      </div>

      {/* The name, full bleed, rising into place */}
      <div className="relative mt-[clamp(3rem,10svh,7rem)] select-none pb-[1.6vw]" aria-hidden="true">
        <motion.p
          className="whitespace-nowrap text-center font-black leading-[0.78] tracking-[-0.065em] text-on-stage"
          style={{ fontSize: 'clamp(4.5rem, 21vw, 27rem)', y: reduce ? 0 : nameY }}
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          {FIRST}
          <span className="text-accent-on-stage">.</span>
        </motion.p>
      </div>

      <div className="mx-auto flex max-w-[var(--container)] flex-wrap justify-between gap-4 border-t border-stage-rule px-[var(--gutter)] py-6 text-[13px] text-on-stage-muted">
        <span>{siteConfig.name}, {new Date().getFullYear()}</span>
        <span>Built by hand in React and three.js, no templates harmed</span>
      </div>
    </footer>
  );
};
