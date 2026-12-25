import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { CanvasBackdrop } from '../CanvasBackdrop';
import { workFrames } from './work-model';
import { tokenHex } from '@/lib/css-color';
import { createDrumState, deltaToFront, drumStep } from './drum-math';

const Drum = lazy(() => import('./Drum'));

/**
 * Work, in present mode. The hero is the design file being edited; here the file is
 * presented: the six project frames sit on a drum that scrolling turns, a drag throws,
 * and a click (or the layers list) brings forward.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const COUNT = workFrames.length;
const STEP = drumStep(COUNT);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pad = (n: number) => String(n).padStart(2, '0');

export const WorkDrum: React.FC = () => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const state = useRef(createDrumState());
  const [active, setActive] = useState(0);
  // One palette for every project: the drum plays under the site's indigo throughout
  const gradeId = 'work';
  // Each frame plays under its own light; the stage, the ring and the accent follow it.
  const gradeVars = {
    '--grade': 'var(--color-accent)',
    // The stage is the hero's canvas; the light that grades it is the deeper on-paper indigo
    '--grade-deep': 'var(--color-paper)',
  } as React.CSSProperties;
  const running = useInView(sectionRef, { margin: '200px 0px' });
  const frame = workFrames[active];

  // Scroll turns the drum one frame per ~half screen while the stage is pinned.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const { scrollYProgress: arrive } = useScroll({ target: sectionRef, offset: ['start end', 'start start'] });
  // Present mode: the stage rises as a card and opens to the full screen as it arrives.
  const reveal = useTransform(arrive, [0, 0.85], ['inset(9% 4% 0% 4% round 28px)', 'inset(0% 0% 0% 0% round 0px)']);

  useEffect(() => {
    const s = state.current;
    // Each frame holds the front for a stretch of scroll, then the drum turns to the next.
    const toScroll = (p: number) => {
      const f = clamp01((p - 0.04) / 0.9) * (COUNT - 1);
      const i = Math.min(Math.floor(f), COUNT - 2);
      const t = clamp01((f - i - 0.3) / 0.4);
      const eased = t * t * (3 - 2 * t);
      s.scroll = -(i + eased) * STEP;
    };
    const toIntro = (p: number) => {
      s.intro = 1 - Math.pow(1 - clamp01(p), 3);
    };
    toScroll(scrollYProgress.get());
    toIntro(arrive.get());
    const a = scrollYProgress.on('change', toScroll);
    const b = arrive.on('change', toIntro);
    return () => {
      a();
      b();
    };
  }, [scrollYProgress, arrive]);

  // Drag to spin, release to throw: the spring lands on the nearest frame.
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = state.current;
    const width = stageRef.current?.clientWidth ?? window.innerWidth;
    s.dragging = true;
    s.target = null;
    s.moved = 0;
    let lastX = e.clientX;
    let lastT = performance.now();
    s.vel = 0;

    const move = (ev: PointerEvent) => {
      const now = performance.now();
      const dx = ev.clientX - lastX;
      const dt = Math.max((now - lastT) / 1000, 1 / 240);
      const rad = (dx / width) * Math.PI * 0.7;
      s.angle += rad;
      s.moved += Math.abs(dx);
      s.vel = s.vel * 0.55 + (rad / dt) * 0.45;
      lastX = ev.clientX;
      lastT = now;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      s.dragging = false;
      // A stale velocity (held still before letting go) should not throw.
      if (performance.now() - lastT > 90) s.vel = 0;
      s.vel = Math.max(-9, Math.min(9, s.vel));
      const total = s.angle + s.scroll;
      // Project the throw a short way ahead, never past half the drum (a full project lap).
      const ahead = Math.max(-2.5 * STEP, Math.min(2.5 * STEP, s.vel * 0.16));
      s.target = Math.round((total + ahead) / STEP) * STEP - s.scroll;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const s = state.current;
    s.px = (e.clientX / window.innerWidth) * 2 - 1;
    s.py = (e.clientY / window.innerHeight) * 2 - 1;
  };

  // Click a frame (or a layer): a spring with momentum brings it to the front.
  const pickPanel = (panel: number) => {
    const s = state.current;
    s.target = s.angle + deltaToFront(panel, s.angle + s.scroll, STEP);
  };
  const pickProject = (project: number) => {
    if (reduce) {
      setActive(project);
      return;
    }
    const s = state.current;
    const total = s.angle + s.scroll;
    const a = deltaToFront(project, total, STEP);
    const b = deltaToFront(project + COUNT, total, STEP);
    s.target = s.angle + (Math.abs(a) <= Math.abs(b) ? a : b);
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-title"
      className="canvas-act relative text-on-stage"
      style={{ height: reduce ? 'auto' : '360svh' }}
    >
      <motion.div
        className={reduce ? 'work-stage relative isolate' : 'work-stage sticky top-0 isolate h-[100svh] overflow-hidden'}
        style={{ ...gradeVars, ...(reduce ? null : { clipPath: reveal }) }}
      >
        <CanvasBackdrop />
        {/* The drum */}
        {!reduce && (
          <div
            ref={stageRef}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            data-cursor="drag"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            aria-hidden="true"
          >
            <Suspense fallback={null}>
              <Drum
                running={running}
                images={workFrames.map((f) => f.image)}
                state={state}
                onActive={(panel) => setActive(panel % COUNT)}
                ringColor={tokenHex(`--color-grade-${gradeId}`)}
                backColor={tokenHex("--color-rule")}
                onPick={pickPanel}
              />
            </Suspense>
          </div>
        )}

        {/* Copy and controls over the stage */}
        <div
          className={`pointer-events-none relative mx-auto grid h-full max-w-[var(--container)] grid-cols-1 grid-rows-[auto_1fr_auto] px-[var(--gutter)] ${
            reduce ? 'gap-10 py-24' : 'py-[clamp(1.5rem,5svh,3.5rem)]'
          }`}
        >
          <header className="flex items-start justify-between gap-8">
            <h2
              id="work-title"
              className="max-w-[22ch] min-w-0 text-[clamp(1.75rem,3.2vw,3rem)] font-black leading-[1.04] tracking-[-0.035em] [overflow-wrap:break-word]"
            >
              <motion.span
                className="block"
                initial={reduce ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.15 }}
              >
                Six projects. One very busy toolbelt.
              </motion.span>
            </h2>
            <p className="hidden shrink-0 pt-2 font-mono text-[13px] text-on-stage-muted sm:block" aria-live="polite">
              frame {pad(active + 1)} of {pad(COUNT)}
            </p>
          </header>

          {reduce ? (
            <img src={frame.image} alt="" className="aspect-[16/10] w-full max-w-3xl rounded-sm object-cover" />
          ) : (
            <div aria-hidden="true" />
          )}

          <footer className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="min-h-[12rem] max-w-[34rem]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={frame.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: EASE_OUT }}
                >
                  <p className="text-[15px] text-on-stage-muted">
                    {frame.role}
                  </p>
                  <h3 className="mt-1 text-[clamp(2.25rem,4.6vw,4.25rem)] font-black leading-[0.95] tracking-[-0.045em]">
                    {frame.name}
                    <span className="text-grade">.</span>
                  </h3>
                  {frame.metrics.length > 0 && (
                    <dl className="mt-5 flex gap-8">
                      {frame.metrics.map((m) => (
                        <div key={m.label}>
                          <dd className="text-[1.75rem] font-black leading-none tracking-[-0.03em]">{m.value}</dd>
                          <dt className="mt-1.5 text-[13px] text-on-stage-muted">{m.label.toLowerCase()}</dt>
                        </div>
                      ))}
                    </dl>
                  )}
                  {frame.liveUrl && (
                    <a
                      href={frame.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="visit"
                  className="pointer-events-auto mt-6 inline-flex rounded-full bg-on-stage px-5 py-2.5 text-sm font-semibold text-stage transition-transform duration-150 active:scale-[0.97]"
                    >
                      Visit the live store
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-col items-start gap-4 md:items-end">
                {/* Layers panel: the index, and the keyboard path through the work */}
                <nav aria-label="Projects" className="pointer-events-auto hidden md:block">
                  <ol className="w-[15rem] border-t border-stage-rule">
                    {workFrames.map((f, i) => (
                      <li key={f.id} className="border-b border-stage-rule">
                        <button
                          type="button"
                          onClick={() => pickProject(i)}
                          aria-current={i === active ? 'true' : undefined}
                          className={`group flex w-full items-baseline gap-3 py-2.5 text-left text-[15px] transition-colors duration-200 ${
                            i === active ? 'text-on-stage' : 'text-on-stage-muted hover:text-on-stage'
                          }`}
                        >
                          <span className={`font-mono text-[12px] ${i === active ? 'text-grade' : ''}`}>{pad(i + 1)}</span>
                          <span className="truncate">{f.name}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </nav>

              {!reduce && (
                <p className="font-mono text-[12px] text-on-stage-muted">drag or swipe to spin, tap a frame to bring it forward</p>
              )}
            </div>
          </footer>
        </div>
      </motion.div>
    </section>
  );
};
