import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { scrollToId } from '@/lib/smooth-scroll';

/**
 * The story, told the way a recruiter reads it: who is he, where did he study, and what does
 * he want next. Certifications have their own section after skills. Two parts, from the reference reels:
 *  1. The file: a tilted polaroid with hand-drawn notes pointing at the facts (Neev's arrows).
 *  2. The route: a dotted flight path down the page (Aswin's timeline). The indigo dot, the
 *     site's travelling motif, flies along it as you scroll and lights each dated stop.
 * Every date comes from the resume. Entries the resume gives no date for say so.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface Note {
  label: string;
  fact: string;
  /** Where the note sits around the photo, and where its arrow lands on it. */
  side: 'left' | 'right';
  top: string;
  /** The arrow dips down to the photo from a high note, or climbs to it from a low one. */
  low?: boolean;
}

const NOTES: Note[] = [
  { label: 'the engineer', fact: 'B.E. in CSE, AI and ML, CBIT. 7.7 CGPA', side: 'left', top: '8%' },
  { label: 'the marketer', fact: 'PGP in Digital Marketing and GenAI, Digital Nest, 300+ hours', side: 'right', top: '14%' },
  { label: 'home base', fact: 'Hyderabad, India', side: 'left', top: '66%', low: true },
  { label: 'looking for', fact: 'Growth, performance marketing and GTM engineering roles', side: 'right', top: '64%', low: true },
];

interface Stop {
  when: string;
  title: string;
  detail: string;
  line: 'eng' | 'mkt';
  stat: string;
}

const STOPS: Stop[] = [
  {
    when: 'May 2019 to Jun 2021',
    title: 'Sri Gayatri Junior College',
    detail: 'Class XII. Set the bar early, then spent the next five years climbing over it.',
    stat: '96%',
    line: 'eng',
  },
  {
    when: 'Nov 2022 to May 2026',
    title: 'CBIT, B.E. in CSE (AI and ML)',
    detail: 'Taught machines to think. Got curious about why people click.',
    stat: '7.7 CGPA',
    line: 'eng',
  },
  {
    when: 'May 2026 to now',
    title: 'Digital Nest, PGP in Digital Marketing and GenAI',
    detail: 'Meta Ads, GA4 and WordPress done, e-commerce in progress. Turns out people are the hardest system to debug.',
    stat: '300+ hours',
    line: 'mkt',
  },
];

export const RecruiterFile: React.FC = () => (
  <section id="story" aria-labelledby="story-title" className="relative bg-paper text-ink">
    <Grid />
    <File />
    <Route />
  </section>
);

const Grid: React.FC = () => (
  <div
    className="pointer-events-none absolute inset-0 opacity-60"
    aria-hidden="true"
    style={{
      backgroundImage:
        'linear-gradient(to right, var(--color-rule) 1px, transparent 1px), linear-gradient(to bottom, var(--color-rule) 1px, transparent 1px)',
      backgroundSize: '96px 96px',
    }}
  />
);

/* ---------- part 1: the file ---------- */

const File: React.FC = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto max-w-[var(--container)] px-[var(--gutter)] pb-[clamp(3rem,8svh,6rem)] pt-[clamp(6rem,16svh,10rem)]">
      <div className="text-center">
        <p className="font-mono text-[13px] text-accent">for the recruiter in a hurry</p>
        <h2
          id="story-title"
          className="mx-auto mt-1 min-w-0 max-w-[16ch] text-[clamp(2.4rem,6vw,5.5rem)] font-black leading-[0.95] tracking-[-0.05em] [overflow-wrap:break-word]"
        >
          Who is Praneeth<span className="text-accent">?</span>
        </h2>
        <p className="mx-auto mt-4 max-w-[38ch] text-[clamp(1rem,1.4vw,1.15rem)] leading-snug text-body">
          Short version: engineer by degree, marketer by choice, nerd by default.
        </p>
      </div>

      {/* The polaroid with its notes */}
      <div className="relative mx-auto mt-12 grid max-w-[64rem] grid-cols-1 items-center gap-6 md:mt-16 md:block md:h-[clamp(30rem,46vw,36rem)]">
        <motion.figure
          className="relative z-10 mx-auto w-[min(78vw,20rem)] rounded-[4px] bg-paper p-3 pb-12 shadow-[0_30px_60px_-28px_var(--color-ink)] ring-1 ring-rule md:absolute md:left-1/2 md:top-1/2 md:w-[clamp(15rem,24vw,19rem)] md:-translate-x-1/2 md:-translate-y-1/2"
          initial={reduce ? false : { opacity: 0, rotate: -14, y: 60 }}
          whileInView={{ opacity: 1, rotate: -4, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ type: 'spring', duration: 0.9, bounce: 0.3 }}
        >
          <img src="/images/me/praneeth-desk.webp" alt="Praneeth at his desk, against an indigo-lit wall" className="aspect-[4/5] w-full object-cover" loading="lazy" />
          <figcaption className="absolute inset-x-3 bottom-3 flex items-baseline justify-between text-[14px] font-bold">
            Praneeth Chintala
            <span className="font-mono text-[11px] font-normal text-muted">hyd, 2026</span>
          </figcaption>
          {/* Tape */}
          <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-3 bg-accent/25" aria-hidden="true" />
        </motion.figure>

        {NOTES.map((n, i) => (
          <NoteEl key={n.label} note={n} index={i} />
        ))}
      </div>
    </div>
  );
};

const NoteEl: React.FC<{ note: Note; index: number }> = ({ note, index }) => {
  const reduce = useReducedMotion();
  const left = note.side === 'left';
  // Drawn for a note on the left, pointing right; mirrored for the right-hand notes
  const curve = note.low ? 'M6 78 C 50 86, 100 70, 146 30' : 'M6 26 C 50 14, 104 30, 146 78';
  const head = note.low ? 'M128 32 L146 30 L142 48' : 'M128 78 L146 78 L140 61';
  return (
    <motion.div
      className={`relative md:absolute md:top-[var(--note-top)] md:w-[clamp(12rem,22vw,16.5rem)] ${left ? 'md:left-0 md:text-right' : 'md:right-0'}`}
      style={{ ['--note-top' as string]: note.top }}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.35 + index * 0.12 }}
    >
      <p className="font-mono text-[12px] text-accent">{note.label}</p>
      <p className="mt-0.5 text-[clamp(1rem,1.5vw,1.2rem)] font-bold leading-snug">{note.fact}</p>
      {/* The hand-drawn arrow toward the photo */}
      <svg
        viewBox="0 0 152 100"
        className={`pointer-events-none absolute hidden h-[6.5rem] w-[clamp(5rem,9vw,9.5rem)] overflow-visible md:block ${
          note.low ? 'bottom-1/2' : 'top-1/3'
        } ${left ? 'left-full ml-2' : 'right-full mr-2 -scale-x-100'}`}
        aria-hidden="true"
      >
        {[curve, head].map((d, k) => (
          <motion.path
            key={k}
            d={d}
            className="fill-none stroke-accent"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: k ? 0.2 : 0.6, ease: EASE_OUT, delay: 0.55 + index * 0.12 + k * 0.55 }}
          />
        ))}
      </svg>
    </motion.div>
  );
};

/* ---------- part 2: the route ---------- */

const Route: React.FC = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [phone, setPhone] = useState(false);
  const [size, setSize] = useState({ w: 1000, h: 2000 });
  const [p, setP] = useState(reduce ? 1 : 0);
  const [dot, setDot] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
      setPhone(el.clientWidth < 720);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => !reduce && setP(v));

  // The flight path: a wide S down the page, or a gentle wave down the left edge on a phone
  const { w, h } = size;
  const n = STOPS.length;
  const rowH = h / n;
  const xAt = (i: number) => (phone ? 18 : i % 2 === 0 ? w * 0.38 : w * 0.62);
  const yAt = (i: number) => rowH * (i + 0.5);
  let d = `M ${phone ? 18 : w / 2} 0`;
  for (let i = 0; i < n; i++) {
    const x = xAt(i);
    const y = yAt(i);
    const prevY = i === 0 ? 0 : yAt(i - 1);
    const prevX = i === 0 ? (phone ? 18 : w / 2) : xAt(i - 1);
    const mid = (prevY + y) / 2;
    d += ` C ${prevX} ${mid}, ${x} ${mid}, ${x} ${y}`;
  }
  d += ` C ${xAt(n - 1)} ${h - rowH * 0.25}, ${phone ? 18 : w / 2} ${h - rowH * 0.25}, ${phone ? 18 : w / 2} ${h}`;

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(len * Math.min(1, Math.max(0, p)));
    setDot({ x: pt.x, y: pt.y });
  }, [p, d]);

  const reached = (i: number) => dot.y >= yAt(i) - 4;

  return (
    <div className="relative mx-auto max-w-[var(--container)] px-[var(--gutter)] pb-[clamp(5rem,14svh,9rem)]">
      <p className="font-mono text-[13px] text-muted md:text-center">the education, abridged</p>
      <div ref={ref} className="relative mt-6" style={{ height: `${n * (phone ? 15 : 18)}rem` }}>
        <svg width={w} height={h} className="absolute inset-0 overflow-visible" aria-hidden="true">
          <path ref={pathRef} d={d} className="fill-none stroke-rule" strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round" />
          {/* The flown part */}
          <path
            d={d}
            className="fill-none stroke-accent"
            strokeWidth={2.5}
            strokeLinecap="round"
            pathLength={1}
            style={{ strokeDasharray: `${p} 1` }}
          />
          {STOPS.map((s, i) => (
            <circle
              key={s.title}
              cx={xAt(i)}
              cy={yAt(i)}
              r={reached(i) ? 9 : 6}
              className={`transition-[r,fill] duration-300 ${reached(i) ? (s.line === 'eng' ? 'fill-ink' : 'fill-accent') : 'fill-paper stroke-rule'}`}
              strokeWidth={2}
            />
          ))}
          {/* The dot, flying */}
          <g transform={`translate(${dot.x} ${dot.y})`}>
            <circle r={16} className="fill-accent/20" />
            <circle r={7} className="fill-accent" />
          </g>
        </svg>

        <ol className="absolute inset-0">
          {STOPS.map((s, i) => {
            const right = phone || i % 2 === 1;
            return (
              <li
                key={s.title}
                className="absolute"
                style={
                  phone
                    ? { left: 44, right: 0, top: yAt(i) - 30 }
                    : right
                      ? { left: xAt(i) + 36, width: Math.min(380, w * 0.34), top: yAt(i) - 34 }
                      : { right: w - xAt(i) + 36, width: Math.min(380, w * 0.34), top: yAt(i) - 34, textAlign: 'right' }
                }
              >
                <motion.div
                  initial={false}
                  animate={reached(i) ? { opacity: 1, x: 0 } : { opacity: 0.25, x: right ? -8 : 8 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                >
                  <p className={`text-[clamp(2.4rem,5vw,4.2rem)] font-black leading-none tracking-[-0.05em] ${s.line === 'eng' ? 'text-ink' : 'text-accent'}`}>
                    {s.stat}
                  </p>
                  <p className="mt-2 font-mono text-[12px] text-muted">{s.when}</p>
                  <p className="mt-0.5 text-[clamp(1.1rem,1.8vw,1.5rem)] font-black leading-tight tracking-[-0.02em]">{s.title}</p>
                  <p className="mt-1 max-w-[34ch] text-[15px] leading-snug text-body" style={right ? undefined : { marginLeft: 'auto' }}>
                    {s.detail}
                  </p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Where the route goes next */}
      <div className="relative mt-10 flex flex-col items-start gap-5 md:items-center md:text-center">
        <p className="max-w-[20ch] text-[clamp(1.8rem,3.6vw,3rem)] font-black leading-[1] tracking-[-0.04em]">
          Next stop: your team<span className="text-accent">.</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('contact');
            }}
            className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-transform duration-150 active:scale-[0.97]"
          >
            Say hello
          </a>
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('work');
            }}
            className="rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-rule transition-[box-shadow] duration-200 hover:ring-ink active:scale-[0.97]"
          >
            See the proof
          </a>
        </div>
      </div>
    </div>
  );
};
