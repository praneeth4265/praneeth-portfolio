import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Product scroll: back in edit mode, the real kifahome.store scrolls inside a frame while
 * numbered comment pins mark what each part of the page was built to do. Pieces of the
 * page lift off the canvas as detached layers.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const PAGE = { src: '/images/kifa/kifa-page.webp', w: 1200, h: 5833 };

interface Pin {
  /** Where on the page the pin sits, 0..1 of its height. */
  at: number;
  /** Horizontal position on the page, 0..1. */
  x: number;
  big: string;
  small: string;
}

// Every figure is from the store itself or the resume.
const PINS: Pin[] = [
  { at: 0.045, x: 0.36, big: '₹149', small: 'entry price, set in the first line' },
  { at: 0.165, x: 0.62, big: '27', small: 'products, picked for one problem each' },
  { at: 0.36, x: 0.5, big: '8', small: 'smart collections, sorted by room' },
  { at: 0.565, x: 0.3, big: '4', small: 'bundles that cost less than their parts' },
  { at: 0.745, x: 0.55, big: '0', small: 'accounts needed to check out' },
  { at: 0.81, x: 0.32, big: '6', small: 'objections answered before they are asked' },
];

// Each layer drifts through an empty part of the stage: under the head, or above the comment.
const LAYERS = [
  { src: '/images/kifa/kifa-card.webp', w: 300, h: 470, pos: { left: '6%', top: '63%' }, from: 0.06, rot: -5, speed: 70 },
  { src: '/images/kifa/kifa-room.webp', w: 400, h: 540, pos: { right: '5%', top: '5%' }, from: 0.3, rot: 4, speed: 40 },
  { src: '/images/kifa/kifa-bundle.webp', w: 300, h: 560, pos: { left: '17%', top: '60%' }, from: 0.55, rot: 3, speed: 70 },
] as const;

export const ProductScroll: React.FC = () => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  // The page travels from its top to its bottom inside the frame.
  const travel = useTransform(scrollYProgress, [0.04, 0.96], [0, 1], { clamp: true });
  const pageY = useTransform(travel, (t) => {
    const frame = frameRef.current;
    if (!frame) return '0px';
    const shown = (frame.clientWidth / PAGE.w) * PAGE.h;
    return `${-t * Math.max(0, shown - frame.clientHeight)}px`;
  });

  useMotionValueEvent(travel, 'change', (t) => {
    const frame = frameRef.current;
    if (!frame) return;
    const shown = (frame.clientWidth / PAGE.w) * PAGE.h;
    const centre = (t * Math.max(0, shown - frame.clientHeight) + frame.clientHeight * 0.45) / shown;
    let next = 0;
    PINS.forEach((p, i) => {
      if (p.at <= centre) next = i;
    });
    setPin(next);
  });

  const current = PINS[pin];

  return (
    <section
      id="store"
      ref={sectionRef}
      aria-labelledby="store-title"
      className="relative bg-paper text-ink"
      style={{ height: reduce ? 'auto' : '420svh' }}
    >
      <div className={reduce ? 'relative py-24' : 'sticky top-0 h-[100svh] overflow-hidden'}>
        {/* Canvas grid, like the hero's */}
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--color-rule) 1px, transparent 1px), linear-gradient(to bottom, var(--color-rule) 1px, transparent 1px)',
            backgroundSize: '96px 96px',
          }}
        />

        <div className="relative mx-auto grid h-full max-w-[var(--container)] grid-cols-1 content-center items-center gap-5 px-[var(--gutter)] lg:gap-8 py-[clamp(1.5rem,5svh,3.5rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)]">
          {/* Head */}
          <div className="self-start lg:self-center">
            <p className="font-mono text-[13px] text-accent">skin in the game</p>
            <h2
              id="store-title"
              className="mt-1 min-w-0 text-[clamp(2rem,4.4vw,4rem)] font-black leading-[0.98] tracking-[-0.045em] [overflow-wrap:break-word]"
            >
              I built a whole store to test a persuasion theory<span className="text-accent">.</span>
            </h2>
            <a
              href="https://kifahome.store"
              target="_blank"
              rel="noreferrer"
              data-cursor="visit"
              className="mt-4 inline-flex rounded-full bg-ink px-5 py-2.5 lg:mt-6 text-sm font-semibold text-paper transition-transform duration-150 active:scale-[0.97]"
            >
              Open kifahome.store
            </a>
          </div>

          {/* The frame */}
          <div className="relative mx-auto w-full max-w-[34rem]">
            <p className="mb-2 font-mono text-[12px] text-muted">kifahome.store / desktop / 1440</p>
            <div
              ref={frameRef}
              className="relative h-[40svh] overflow-hidden lg:h-[min(62svh,40rem)] rounded-[6px] bg-paper shadow-[0_30px_80px_-30px_oklch(14.5%_0.012_286/0.35)] ring-1 ring-rule"
            >
              <motion.div className="absolute inset-x-0 top-0" style={reduce ? undefined : { y: pageY }}>
                <img src={PAGE.src} alt="The kifahome.store home page, from the offer down to the footer" className="block w-full" />
                {PINS.map((p, i) => (
                  <span
                    key={p.big + p.at}
                    className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full rounded-bl-none text-[12px] font-bold text-paper ring-2 ring-paper transition-transform duration-300 ${
                      i === pin ? 'scale-110 bg-accent' : 'scale-90 bg-ink'
                    }`}
                    style={{ top: `${p.at * 100}%`, left: `${p.x * 100}%` }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>

          {/* The comment for the current pin, set as a figure */}
          <div className="min-h-[7.5rem] lg:min-h-[9rem]" aria-live="polite">
            {reduce ? (
              <ol className="grid grid-cols-2 gap-6">
                {PINS.map((p, i) => (
                  <li key={p.small}>
                    <span className="block text-[2.5rem] font-black leading-none tracking-[-0.04em]">{p.big}</span>
                    <span className="mt-1 block text-[14px] text-muted">
                      {i + 1}. {p.small}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pin}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                >
                  <span className="flex items-center gap-2 font-mono text-[12px] text-accent">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full rounded-bl-none bg-accent text-[11px] font-bold text-paper">
                      {pin + 1}
                    </span>
                    comment {pin + 1} of {PINS.length}
                  </span>
                  <span className="mt-3 block text-[clamp(3.25rem,8vw,7.5rem)] font-black leading-[0.85] tracking-[-0.06em]">
                    {current.big}
                  </span>
                  <span className="mt-3 block max-w-[20ch] text-[17px] leading-snug text-body">{current.small}</span>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Detached layers: real pieces of the page lifting off the canvas */}
        {!reduce &&
          LAYERS.map((l) => (
            <DetachedLayer key={l.src} layer={l} progress={scrollYProgress} />
          ))}
      </div>
    </section>
  );
};

const DetachedLayer: React.FC<{
  layer: (typeof LAYERS)[number];
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
}> = ({ layer, progress }) => {
  const opacity = useTransform(progress, [layer.from, layer.from + 0.06, layer.from + 0.3, layer.from + 0.38], [0, 1, 1, 0]);
  const y = useTransform(progress, [layer.from, layer.from + 0.38], [layer.speed, -layer.speed]);
  const scale = useTransform(progress, [layer.from, layer.from + 0.08], [0.92, 1]);
  return (
    <motion.figure
      aria-hidden="true"
      className="pointer-events-none absolute hidden w-[clamp(8rem,10.5vw,11rem)] xl:block"
      style={{ ...layer.pos, opacity, y, scale, rotate: layer.rot }}
    >
      <img
        src={layer.src}
        alt=""
        width={layer.w}
        height={layer.h}
        className="block w-full rounded-[6px] bg-paper shadow-[0_24px_60px_-20px_oklch(14.5%_0.012_286/0.45)] ring-1 ring-rule"
      />
      <figcaption className="mt-1.5 font-mono text-[11px] text-accent">detached layer</figcaption>
    </motion.figure>
  );
};
