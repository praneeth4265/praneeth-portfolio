import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { getCursorOverride, subscribeCursor } from './cursor-store';

/**
 * The site cursor (fine pointers only): a dot that trails the pointer on a spring and
 * opens into a labelled ring over anything that does something. Elements opt in with
 * `data-cursor="label"`; WebGL hover sets a label through the cursor store.
 * mix-blend-difference keeps it readable on the light canvas and the dark stage.
 */

const FOLLOW = { stiffness: 520, damping: 40, mass: 0.6 };
const RING = { type: 'spring' as const, duration: 0.35, bounce: 0.15 };

export const Cursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [link, setLink] = useState(false);
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, FOLLOW);
  const sy = useSpring(y, FOLLOW);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    let domLabel: string | null = null;

    const resolve = () => setLabel(getCursorOverride() ?? domLabel);
    const read = (t: Element | null) => {
      const host = t?.closest?.('[data-cursor]');
      domLabel = host?.getAttribute('data-cursor') || null;
      setLink(Boolean(t?.closest?.('a, button, [role="switch"]')));
      resolve();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      read(e.target as Element | null);
    };
    // Scrolling moves the page under a still pointer: read what is under it now.
    let queued = false;
    const scroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        read(document.elementFromPoint(x.get(), y.get()));
      });
    };
    const leave = () => setVisible(false);
    const press = () => setDown(true);
    const release = () => setDown(false);
    const unsub = subscribeCursor(resolve);

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', scroll);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      unsub();
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  // One 84px circle, scaled: a dot, a ring over links, a labelled disc over controls.
  const scale = (label ? 1 : link ? 44 / 84 : 12 / 84) * (down ? 0.86 : 1);

  return (
    // The clip layer keeps the ring from widening the page at the screen's edge; it blends as one.
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] overflow-clip mix-blend-difference">
    <motion.div
      className="absolute left-0 top-0"
      style={{ x: sx, y: sy, opacity: visible ? 1 : 0 }}
    >
      <motion.div
        className="-ml-[42px] -mt-[42px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-white"
        initial={false}
        animate={{ scale }}
        transition={RING}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              className="text-[13px] font-semibold text-black"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
    </div>
  );
};
