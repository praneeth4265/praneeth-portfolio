import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { certifications, type Certification } from '@/data/certifications';

/**
 * The certificates, framed and pinned to the canvas like the tilted polaroids in the
 * reference reels. They drop onto the board when it scrolls in; pointing at one straightens
 * it. Marketing comes first; each has a seal in its track's colour, indigo for marketing and
 * ink for engineering.
 */

const TILT = [-4, 3, -2, 5, -5, 2, -3];
const DROP = [-1.5, 1, -0.5, 2, -2, 1.5, -1];

export const CertWall: React.FC = () => (
  <section id="certs" aria-labelledby="certs-title" className="relative overflow-x-clip bg-paper py-[clamp(5rem,14svh,9rem)] text-ink">
    <div
      className="pointer-events-none absolute inset-0 opacity-60"
      aria-hidden="true"
      style={{
        backgroundImage:
          'linear-gradient(to right, var(--color-rule) 1px, transparent 1px), linear-gradient(to bottom, var(--color-rule) 1px, transparent 1px)',
        backgroundSize: '96px 96px',
      }}
    />
    <div className="relative mx-auto max-w-[var(--container)] px-[var(--gutter)]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <p className="font-mono text-[13px] text-accent">the paperwork</p>
          <h2
            id="certs-title"
            className="mt-1 min-w-0 max-w-[18ch] text-[clamp(2rem,4.4vw,4rem)] font-black leading-[0.98] tracking-[-0.045em] [overflow-wrap:break-word]"
          >
            Seven certificates, for whoever asks for paperwork<span className="text-accent">.</span>
          </h2>
        </div>
        <ul className="flex gap-5 text-[14px] text-body" aria-hidden="true">
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-accent" />
            marketing
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-ink" />
            engineering
          </li>
        </ul>
      </div>

      <ol className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-8 md:gap-y-12">
        {certifications.map((c, i) => (
          <Frame key={c.title} cert={c} index={i} />
        ))}
      </ol>
    </div>
  </section>
);

const Frame: React.FC<{ cert: Certification; index: number }> = ({ cert, index }) => {
  const reduce = useReducedMotion();
  const tilt = TILT[index % TILT.length];
  const eng = cert.track === 'engineering';
  return (
    <motion.li
      className={`relative ${index % 2 ? 'md:translate-y-8' : ''}`}
      initial={reduce ? false : { opacity: 0, y: -70, rotate: tilt * 3 + DROP[index] * 4 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={reduce ? undefined : { rotate: 0, scale: 1.04, transition: { type: 'spring', duration: 0.35, bounce: 0.2 } }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', duration: 0.8, bounce: 0.3, delay: index * 0.07 }}
    >
      {/* The pin */}
      <span
        className={`absolute -top-2 left-1/2 z-10 h-4 w-4 -translate-x-1/2 rounded-full shadow-[0_3px_6px_-2px_var(--color-ink)] ring-2 ring-paper ${
          eng ? 'bg-ink' : 'bg-accent'
        }`}
        aria-hidden="true"
      />
      <article className="flex aspect-[4/3] flex-col rounded-[3px] bg-paper p-1.5 shadow-[0_24px_40px_-24px_var(--color-ink)] ring-1 ring-rule">
        {/* A certificate face: a double rule, the issuer, the title, a seal */}
        <div className="flex flex-1 flex-col justify-between rounded-[2px] p-[clamp(0.6rem,1.4vw,1rem)] ring-1 ring-rule">
          <p className="font-mono text-[11px] text-muted">{cert.issuer}</p>
          <h3 className="text-[clamp(0.85rem,1.25vw,1.05rem)] font-bold leading-snug tracking-[-0.01em]">{cert.title}</h3>
          <div className="flex items-end justify-between gap-2">
            <p className="font-mono text-[11px] text-muted">{cert.date ?? 'with the PGP'}</p>
            <Seal mark={cert.mark} eng={eng} />
          </div>
        </div>
      </article>
    </motion.li>
  );
};

const Seal: React.FC<{ mark: string; eng: boolean }> = ({ mark, eng }) => {
  const points = Array.from({ length: 32 }, (_, k) => {
    const r = k % 2 ? 20 : 23.5;
    const a = (k / 32) * Math.PI * 2;
    return `${24 + r * Math.cos(a)},${24 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 48 48" className="h-[clamp(2.1rem,3.4vw,2.9rem)] w-[clamp(2.1rem,3.4vw,2.9rem)] shrink-0" aria-hidden="true">
      <polygon points={points} className={eng ? 'fill-ink' : 'fill-accent'} />
      <circle cx="24" cy="24" r="15.5" className="fill-none stroke-paper" strokeWidth="1" />
      <text x="24" y="28" textAnchor="middle" className="fill-paper text-[11px] font-black">
        {mark}
      </text>
    </svg>
  );
};
