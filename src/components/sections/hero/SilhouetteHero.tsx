import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  stagger,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import type { AnimationPlaybackControls } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';
import { siteConfig } from '@/data/site-config';
import { SILHOUETTE_PATH, SILHOUETTE_VIEWBOX } from './silhouettePath';
import { useScramble } from './useScramble';
import { useCollaboratorCursor } from './useCollaboratorCursor';
import type { CursorStop } from './useCollaboratorCursor';
import { scrollToId } from '@/lib/smooth-scroll';
import './silhouette-hero.css';

/**
 * Hero — "design canvas" intro (refs: Yasir Ali reel, Aswin layered-name hero).
 *
 * Intro (one motion sequence → WAAPI, smooth while the page is still loading):
 *   guides draw → cursor arrives → HELLO types under a slow camera push-in →
 *   cursor drags a selection → HARD CUT → pen traces the silhouette while the
 *   camera dollies back → fill floods up → name whips in with horizontal motion
 *   blur → camera thump on landing → copy settles.
 * After it lands: a "collaborator" cursor wanders the canvas, the name can be
 * selected Figma-style, layers separate in depth with the pointer, and scrolling
 * pushes the camera in as you leave.
 * Plays once per session; click / Skip jumps to the end. Reduced motion: static.
 */

type Mode = 'waiting' | 'intro' | 'settled';

const INK = '#09090F';
const INDIGO = '#4F46E5';
// mix-blend-difference: white text reads as ink on the light canvas and white on the
// silhouette. The period needs the colour that "differences" to indigo on the canvas.
const PERIOD_ON_DIFFERENCE = '#A1AA0F';

const FIRST_NAME = siteConfig.name.split(' ')[0].toUpperCase();
const CURSOR_LABEL = FIRST_NAME[0] + FIRST_NAME.slice(1).toLowerCase();
const SESSION_KEY = 'hero-intro-played';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
const POP = { type: 'spring' as const, duration: 0.45, bounce: 0.3 };
const THUMP = { type: 'spring' as const, duration: 0.5, bounce: 0.2 };

const NAME_TYPE = 'font-black leading-[0.8] tracking-[-0.055em] text-[clamp(4rem,16.4vw,17rem)] whitespace-nowrap';
const IM_TYPE = 'font-black tracking-[-0.02em] text-[clamp(0.9rem,1.6vw,1.5rem)]';
const NAME_BLOCK = 'absolute inset-x-0 top-[38svh] md:top-[34%] px-[4vw] md:px-[6vw]';

const useIstClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
};

/** Resolves once fonts are ready and no ancestor is still fading in (page transition). */
const waitUntilVisible = async (el: HTMLElement) => {
  await document.fonts.ready;
  const started = performance.now();
  await new Promise<void>((resolve) => {
    const check = () => {
      let node: HTMLElement | null = el;
      let visible = true;
      while (node && node !== document.body) {
        if (parseFloat(getComputedStyle(node).opacity) < 0.98) {
          visible = false;
          break;
        }
        node = node.parentElement;
      }
      if (visible || performance.now() - started > 2500) resolve();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
};

const Arrow: React.FC = () => (
  <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true" className="block">
    <path d="M1 1l13 7.2-5.8 1.3L5.6 16z" fill={INK} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

const PenNib: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="block">
    <path d="M1.5 1.5l9.6 3.4 2.4 5.6-3 3-5.6-2.4z" fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    <circle cx="6.6" cy="6.6" r="1.2" fill={INK} />
    <path d="M13.5 10.5l3 3-3 3-3-3" fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap" style={{ backgroundColor: INDIGO }}>
    {children}
  </span>
);

const Hud: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => (
  <div className={`absolute z-30 font-mono text-[10px] sm:text-[11px] text-muted ${className}`}>
    {children}
  </div>
);

export const SilhouetteHero: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLElement>();
  const clock = useIstClock();
  const traceRef = useRef<SVGPathElement>(null);
  const penRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const nameBoxRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const collabRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const traceProgress = useMotionValue(0);
  const [nameSelected, setNameSelected] = useState(false);

  const [mode, setMode] = useState<Mode>(() => {
    if (typeof window === 'undefined') return 'settled';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduce || sessionStorage.getItem(SESSION_KEY) ? 'settled' : 'waiting';
  });
  const playing = mode !== 'settled';
  const settled = mode === 'settled';

  // Pen trace: one progress value drives the stroke and the pen cursor riding its tip.
  useEffect(() => {
    const path = traceRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    path.style.strokeDasharray = `${total}`;
    const render = (v: number) => {
      path.style.strokeDashoffset = `${total * (1 - v)}`;
      const pen = penRef.current;
      const fig = figureRef.current;
      if (!pen || !fig) return;
      const pt = path.getPointAtLength(total * v);
      const s = fig.clientWidth / 1086;
      pen.style.transform = `translate(${pt.x * s}px, ${pt.y * s}px)`;
    };
    render(traceProgress.get());
    return traceProgress.on('change', render);
  }, [traceProgress, mode]);

  // ── The intro timeline — runs once on mount (later mode changes must not cancel it).
  const initialMode = useRef(mode);
  useEffect(() => {
    if (initialMode.current !== 'waiting' || !scope.current) return;
    let cancelled = false;

    waitUntilVisible(scope.current).then(() => {
      if (cancelled) return;
      setMode('intro');
      const CUT = 1.7; // HELLO → pen
      const LAND = 3.1; // name whip starts
      const controls = animate([
        // Canvas guides draw in.
        ['.sh-guide-h', { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 0.7, ease: EASE_OUT, at: 0 }],
        ['.sh-guide-v', { transform: ['scaleY(0)', 'scaleY(1)'] }, { duration: 0.7, ease: EASE_OUT, at: 0.06 }],
        // Slow camera push-in on the word (constant motion → linear).
        ['.sh-hello-cam', { transform: ['scale(1)', 'scale(1.07)'] }, { duration: CUT, ease: 'linear', at: 0 }],
        // Cursor arrives, HELLO types, period pops.
        ['.sh-cursor', { opacity: [0, 1], transform: ['translate(-150px, 120px)', 'translate(0px, 0px)'] }, { duration: 0.45, ease: EASE_OUT, at: 0.1 }],
        ['.sh-hello-char', { opacity: [0, 1] }, { duration: 0.001, delay: stagger(0.065), at: 0.5 }],
        ['.sh-hello-dot', { opacity: [0, 1], transform: ['scale(0.4)', 'scale(1)'] }, { ...POP, at: 0.88 }],
        // Cursor drags a selection around the word.
        ['.sh-drag', { transform: ['translate(-100%, -100%)', 'translate(0%, 0%)'] }, { duration: 0.35, ease: EASE_IN_OUT, at: 1.05 }],
        ['.sh-select', { clipPath: ['inset(0% 100% 100% 0%)', 'inset(0% 0% 0% 0%)'] }, { duration: 0.35, ease: EASE_IN_OUT, at: 1.05 }],
        ['.sh-select-dims', { opacity: [0, 1] }, { duration: 0.12, at: 1.4 }],
        // HARD CUT to the pen. Camera starts close and dollies back through the trace.
        ['.sh-hello', { opacity: 0 }, { duration: 0.001, at: CUT }],
        ['.sh-trace', { opacity: 1 }, { duration: 0.001, at: CUT }],
        ['.sh-stage', { transform: ['scale(1.12)', 'scale(1)'] }, { duration: 1.75, ease: EASE_IN_OUT, at: CUT }],
        [traceProgress, 1, { duration: 1.15, ease: EASE_IN_OUT, at: CUT }],
        // Fill floods up from the floor; outline and pen bow out.
        ['.sh-fill', { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] }, { duration: 0.35, ease: EASE_OUT, at: 2.82 }],
        ['.sh-trace', { opacity: 0 }, { duration: 0.2, at: 3.0 }],
        // Name whips in: a horizontally blurred copy leads, the sharp copy resolves under it.
        ['.sh-name-whip', { transform: ['translateX(-75vw)', 'translateX(0vw)'] }, { duration: 0.6, ease: EASE_OUT, at: LAND }],
        // Keyframes start at 0 so the blurred copy stays hidden until the whip begins.
        ['.sh-name-blur', { opacity: [0, 1, 0] }, { duration: 0.45, times: [0, 0.02, 1], ease: 'linear', at: LAND }],
        ['.sh-name-sharp', { opacity: [0, 1] }, { duration: 0.3, ease: 'linear', at: LAND + 0.1 }],
        ['.sh-im', { transform: ['translateY(110%)', 'translateY(0%)'] }, { duration: 0.45, ease: EASE_OUT, at: LAND + 0.22 }],
        // Landing: a small camera thump, then the period.
        ['.sh-stage', { transform: ['scale(1.018)', 'scale(1)'] }, { ...THUMP, at: LAND + 0.36 }],
        ['.sh-name-dot', { opacity: [0, 1], transform: ['scale(0.4)', 'scale(1)'] }, { ...POP, at: LAND + 0.38 }],
        // Copy settles; guides recede.
        ['.sh-meta', { opacity: [0, 1], transform: ['translateY(12px)', 'translateY(0px)'] }, { duration: 0.5, ease: EASE_OUT, delay: stagger(0.06), at: LAND + 0.35 }],
        ['.sh-guides', { opacity: [1, 0.45] }, { duration: 0.6, at: LAND + 0.35 }],
      ]);
      controlsRef.current = controls;
      controls.then(() => {
        if (cancelled) return;
        sessionStorage.setItem(SESSION_KEY, '1');
        setMode('settled');
      });
    });

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
    };
  }, [animate, scope, traceProgress]);

  const skipIntro = () => {
    if (mode === 'intro') controlsRef.current?.complete();
    else if (mode === 'waiting') {
      sessionStorage.setItem(SESSION_KEY, '1');
      setMode('settled');
    }
  };

  // ── After landing ────────────────────────────────────────────────
  const role = useScramble('digital marketer', settled && !reduceMotion, 650);
  const role2 = useScramble('cs engineer', settled && !reduceMotion, 650);

  const rel = (r: DOMRect) => {
    const root = scope.current!.getBoundingClientRect();
    return { x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height };
  };
  const stops: CursorStop[] = [
    {
      // Select the name, like a collaborator checking the type.
      point: () => {
        const el = nameBoxRef.current;
        if (!el) return null;
        const b = rel(el.getBoundingClientRect());
        return { x: b.x + b.w * 0.62, y: b.y + b.h * 0.55 };
      },
      onArrive: () => setNameSelected(true),
      onLeave: () => setNameSelected(false),
      hold: 2600,
    },
    {
      point: () => {
        const el = ctaRef.current;
        if (!el) return null;
        const b = rel(el.getBoundingClientRect());
        return { x: b.x + b.w * 0.7, y: b.y + b.h * 0.65 };
      },
      hold: 1800,
    },
    {
      // Rest beside his head.
      point: () => {
        const el = figureRef.current;
        if (!el) return null;
        const b = rel(el.getBoundingClientRect());
        return { x: b.x + b.w * 0.86, y: b.y + b.h * 0.16 };
      },
      hold: 2400,
    },
  ];
  useCollaboratorCursor(settled && !reduceMotion, scope, collabRef, stops, animate);

  // Scroll: camera pushes in, name sinks, silhouette rises, everything fades.
  const { scrollYProgress } = useScroll({ target: scope, offset: ['start start', 'end start'] });
  const camScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const nameScrollY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const silScrollY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const fadeOut = useTransform(scrollYProgress, [0, 0.42], [1, 0]);

  // Pointer depth (mouse only): silhouette and name drift in opposite directions.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const depth = { stiffness: 55, damping: 18 };
  const silX = useSpring(useTransform(px, [-1, 1], [14, -14]), depth);
  const silYp = useSpring(useTransform(py, [-1, 1], [8, -8]), depth);
  const nameX = useSpring(useTransform(px, [-1, 1], [-10, 10]), depth);
  const nameYp = useSpring(useTransform(py, [-1, 1], [-5, 5]), depth);
  const silY = useTransform(() => silScrollY.get() + silYp.get());
  const nameY = useTransform(() => nameScrollY.get() + nameYp.get());
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    px.set((e.clientX / window.innerWidth) * 2 - 1);
    py.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    scrollToId(id);
  };

  return (
    <section
      id="hero"
      ref={scope}
      data-state={mode}
      data-reduce={reduceMotion ? 'true' : undefined}
      onPointerMove={onPointerMove}
      onClick={skipIntro}
      className="sh-root relative isolate h-[100svh] min-h-[620px] w-full overflow-hidden select-none"
      aria-label={`${siteConfig.name} — introduction`}
    >
      {/* Horizontal-only blur for the name whip */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="sh-xblur" x="-30%" y="0" width="160%" height="100%">
          <feGaussianBlur stdDeviation="34 0" />
        </filter>
      </svg>

      {/* ── Stage: everything the camera moves. Canvas lives inside so the blended name
           has a backdrop in its own stacking context. ── */}
      <div className="sh-stage absolute inset-0 origin-[56%_42%]">
        <motion.div className="absolute inset-0 origin-[56%_40%]" style={{ scale: camScale }}>
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, var(--color-paper) 0%, var(--color-paper-2) 58%, var(--color-paper-3) 100%)' }}
          />

          {/* Figure: pen trace → silhouette */}
          <div className="absolute bottom-[24svh] md:bottom-0 left-1/2 h-[52svh] md:h-[90svh] max-h-[1080px] aspect-[1086/1448] -translate-x-[34%] md:-translate-x-[30%] [mask-image:linear-gradient(to_bottom,black_60%,transparent_96%)] md:[mask-image:none]">
            <motion.div ref={figureRef} className="absolute inset-0" style={{ x: silX, y: silY }}>
              {playing && (
                <div className="sh-trace absolute inset-0" aria-hidden="true">
                  <svg viewBox={SILHOUETTE_VIEWBOX} className="absolute inset-0 h-full w-full overflow-visible">
                    <path
                      ref={traceRef}
                      d={SILHOUETTE_PATH}
                      fill="none"
                      stroke={INDIGO}
                      strokeWidth={6}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div ref={penRef} className="absolute left-0 top-0 will-change-transform">
                    <div className="flex items-start gap-0.5 -translate-x-[2px] -translate-y-[2px]">
                      <PenNib />
                      <span className="mt-3.5 hidden sm:inline"><Tag>{CURSOR_LABEL}</Tag></span>
                    </div>
                  </div>
                  <span className="absolute left-[6%] top-[3%] rounded border border-hairline bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                    Vector · praneeth.svg
                  </span>
                </div>
              )}
              <img
                src="/images/hero/praneeth-silhouette.webp"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="sh-fill absolute inset-0 h-full w-full object-contain object-bottom"
              />
            </motion.div>
          </div>

          {/* Name, blended over the figure */}
          <motion.div
            className={`${NAME_BLOCK} pointer-events-none mix-blend-difference`}
            style={{ x: nameX, y: nameY, opacity: fadeOut }}
            aria-hidden="true"
          >
            <div className="sh-fade overflow-hidden mb-1 md:mb-2 ml-[0.4vw]">
              <div className={`sh-im text-white ${IM_TYPE}`}>I&apos;M</div>
            </div>
            <div className={`sh-fade sh-name-whip relative text-white ${NAME_TYPE}`}>
              <div className="sh-name-sharp">
                {FIRST_NAME}
                <span className="sh-name-dot inline-block origin-bottom" style={{ color: PERIOD_ON_DIFFERENCE }}>.</span>
              </div>
              {playing && (
                <div className="sh-name-blur absolute inset-0" style={{ filter: 'url(#sh-xblur)' }}>
                  {FIRST_NAME}.
                </div>
              )}
            </div>
          </motion.div>

          {/* Selection frame for the name (not blended, so the indigo stays true) */}
          <motion.div
            className={`${NAME_BLOCK} pointer-events-none`}
            style={{ x: nameX, y: nameY, opacity: fadeOut }}
            aria-hidden="true"
          >
            <div className={`invisible mb-1 md:mb-2 ${IM_TYPE}`}>I&apos;M</div>
            <span
              ref={nameBoxRef}
              data-selected={nameSelected ? 'true' : undefined}
              className={`sh-name-hit relative inline-block text-transparent ${settled ? 'pointer-events-auto' : ''} ${NAME_TYPE}`}
            >
              {FIRST_NAME}.
              <span className="sh-frame pointer-events-none absolute -inset-x-3 -inset-y-2 border" style={{ borderColor: INDIGO }}>
                {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((pos) => (
                  <span key={pos} className={`absolute ${pos} h-2 w-2 border bg-white`} style={{ borderColor: INDIGO }} />
                ))}
                <span className="absolute -bottom-7 left-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-normal tracking-normal text-white" style={{ backgroundColor: INDIGO }}>
                  Text · Outfit Black
                </span>
              </span>
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* Figma-style guides (outside the camera, so they hold still while it moves) */}
      <div className="sh-guides pointer-events-none absolute inset-0" aria-hidden="true">
        {['top-[34%]', 'top-[63%]'].map((pos) => (
          <div key={pos} className={`sh-guide-h absolute left-0 right-0 ${pos} border-t border-dashed border-guide origin-left`} />
        ))}
        {['left-[8%]', 'right-[8%]'].map((pos) => (
          <div key={pos} className={`sh-guide-v absolute top-0 bottom-0 ${pos} border-l border-dashed border-guide origin-top`} />
        ))}
      </div>

      {/* HUD corners */}
      <Hud className="hidden md:block top-7 left-[max(2rem,calc((100%_-_var(--container))/2_+_2rem))]">
        <span className="font-bold text-ink">{siteConfig.name.toLowerCase()}</span>
        <span style={{ color: INDIGO }}>.</span>
      </Hud>
      <Hud className="hidden xl:block top-7 right-[max(2rem,calc((100%_-_var(--container))/2_+_2rem))] text-right">growth × code</Hud>
      <Hud className="bottom-6 left-5 sm:left-[max(2rem,calc((100%_-_var(--container))/2_+_2rem))]">hyderabad {clock}</Hud>
      <Hud className="bottom-6 right-5 sm:right-[max(2rem,calc((100%_-_var(--container))/2_+_2rem))]">portfolio &apos;26</Hud>

      {/* ── Intro: HELLO. ─────────────────────────────── */}
      {playing && (
        <div className="sh-hello absolute inset-0 z-20 flex items-center justify-center" aria-hidden="true">
          <div className="sh-hello-cam relative">
            <div className="sh-select absolute -inset-x-5 -inset-y-3 border bg-accent/[0.06]" style={{ borderColor: INDIGO }}>
              <span className="sh-select-dims absolute -bottom-6 left-1/2 -translate-x-1/2 rounded px-1.5 py-0.5 font-mono text-[10px] text-white" style={{ backgroundColor: INDIGO }}>
                Hug × Hug
              </span>
            </div>
            <div className="relative font-black tracking-[-0.05em] leading-none text-[clamp(4rem,14vw,12rem)]" style={{ color: INK }}>
              {'HELLO'.split('').map((ch, i) => (
                <span key={i} className="sh-hello-char">{ch}</span>
              ))}
              <span className="sh-hello-dot inline-block origin-bottom" style={{ color: INDIGO }}>.</span>
            </div>
            <div className="sh-drag pointer-events-none absolute -inset-x-5 -inset-y-3">
              <div className="sh-cursor absolute left-full top-full flex items-start gap-0.5">
                <Arrow />
                <span className="mt-3"><Tag>{CURSOR_LABEL}</Tag></span>
              </div>
            </div>
          </div>
        </div>
      )}

      <h1 className="sr-only">{siteConfig.name}, digital marketer and computer science engineer</h1>

      {/* ── Role + CTA ─────────────────────────────────── */}
      <motion.div
        className="absolute inset-x-0 bottom-14 z-30 mx-auto flex w-full max-w-[var(--container)] flex-col gap-6 px-5 sm:bottom-16 sm:px-8 md:flex-row md:items-end md:justify-between"
        style={{ opacity: fadeOut }}
      >
        <div className="max-w-[19rem] sm:max-w-[21rem]">
          <p className="sh-meta sh-fade text-[15px] sm:text-base leading-relaxed text-body">
            Marketer by trade, engineer by degree. I run the ads, build the pages and wire the tracking that proves they worked. Yes, all three.
          </p>
          <div className="sh-meta sh-fade mt-5 flex items-center gap-3">
            <a
              ref={ctaRef}
              href="#work"
              onClick={scrollTo('work')}
              className="sh-btn group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
              style={{ backgroundColor: INK }}
            >
              See the work
              <ArrowDownRight size={16} className="sh-btn-icon" />
            </a>
            <a
              href="#contact"
              onClick={scrollTo('contact')}
              className="sh-btn rounded-full px-5 py-3 text-sm font-semibold text-ink ring-1 ring-guide hover:ring-ink"
            >
              Get in touch
            </a>
          </div>
        </div>
        <div className="sh-meta sh-fade hidden md:block text-right font-mono text-[11px] leading-6 text-muted">
          <div className="text-ink font-bold">
            {role}
            <span style={{ color: INDIGO }}> / </span>
            {role2}
          </div>
          <div>pgp, digital nest</div>
          <div>b.e., cbit</div>
        </div>
      </motion.div>

      {/* Scroll cue — the indigo dot travels down the line */}
      {settled && (
        <motion.div
          className="sh-fade pointer-events-none absolute bottom-5 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
          style={{ opacity: fadeOut }}
          aria-hidden="true"
        >
          <span className="font-mono text-[10px] text-muted">scroll</span>
          <span className="relative h-8 w-px overflow-hidden bg-guide">
            <span className="sh-scroll-dot absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full" style={{ backgroundColor: INDIGO }} />
          </span>
        </motion.div>
      )}

      {/* Collaborator cursor (after the intro) */}
      <motion.div className="pointer-events-none absolute inset-0 z-40" style={{ opacity: fadeOut }} aria-hidden="true">
      <div ref={collabRef} className="pointer-events-none absolute left-0 top-0 z-40 opacity-0 will-change-transform" aria-hidden="true">
        <div className="flex items-start gap-0.5">
          <Arrow />
          <span className="mt-3"><Tag>{CURSOR_LABEL}</Tag></span>
        </div>
      </div>
      </motion.div>

      {playing && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            skipIntro();
          }}
          className="absolute bottom-6 left-1/2 z-40 -translate-x-1/2 font-mono text-[10px] text-muted hover:text-ink"
        >
          skip intro
        </button>
      )}
    </section>
  );
};
