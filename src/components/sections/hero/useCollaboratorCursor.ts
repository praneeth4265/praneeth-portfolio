import { useEffect } from 'react';
import type { RefObject } from 'react';
import type { useAnimate } from 'motion/react';

type Animate = ReturnType<typeof useAnimate>[1];

export interface CursorStop {
  /** Where the cursor tip should land, in px relative to the hero's top-left. */
  point: () => { x: number; y: number } | null;
  onArrive?: () => void;
  onLeave?: () => void;
  /** How long to linger at this stop (ms). */
  hold?: number;
}

const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * A Figma-style "collaborator" cursor that keeps the hero alive after the intro:
 * it wanders between a few meaningful stops (the name, the CTA, the silhouette).
 * Runs only while the hero is on screen and the tab is visible, on fine pointers,
 * and never under reduced motion.
 */
export const useCollaboratorCursor = (
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  cursorRef: RefObject<HTMLElement | null>,
  stops: CursorStop[],
  animate: Animate,
) => {
  useEffect(() => {
    const root = rootRef.current;
    const cursor = cursorRef.current;
    if (!enabled || !root || !cursor) return;
    if (!window.matchMedia('(pointer: fine) and (min-width: 768px)').matches) return;

    let alive = true;
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { threshold: 0.35 });
    io.observe(root);

    (async () => {
      // Enter from just off the right edge.
      cursor.style.transform = `translate(${root.clientWidth + 40}px, ${root.clientHeight * 0.55}px)`;
      await sleep(900);
      if (!alive) return;
      await animate(cursor, { opacity: [0, 1] }, { duration: 0.25 });
      let i = 0;
      while (alive) {
        if (!onScreen || document.hidden) {
          await sleep(600);
          continue;
        }
        const stop = stops[i % stops.length];
        i += 1;
        const p = stop.point();
        if (!p) continue;
        await animate(cursor, { transform: `translate(${p.x}px, ${p.y}px)` }, { duration: 1.5, ease: EASE_IN_OUT });
        if (!alive) return;
        stop.onArrive?.();
        await sleep(stop.hold ?? 2200);
        stop.onLeave?.();
      }
    })();

    return () => {
      alive = false;
      io.disconnect();
      stops.forEach((s) => s.onLeave?.());
    };
    // stops are rebuilt each render but read refs lazily; restart only when enabled flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
};
