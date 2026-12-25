/** Shared drum state and math. Kept apart from Drum.tsx so the section can use it without loading three.js. */

export interface DrumState {
  /** User-controlled rotation (drag, throw, click-to-focus), radians. */
  angle: number;
  /** Angular velocity of `angle`, rad/s. */
  vel: number;
  /** Spring target for `angle`, or null when free. */
  target: number | null;
  dragging: boolean;
  /** Scroll-driven rotation, radians, added to `angle`. */
  scroll: number;
  /** 0 → 1 as the section arrives (camera dolly + drum wind-in). */
  intro: number;
  /** Pointer position, -1..1, for a small camera drift. */
  px: number;
  py: number;
  /** Pixels moved since pointerdown: separates a click from a drag. */
  moved: number;
}

export const createDrumState = (): DrumState => ({
  angle: 0,
  vel: 0,
  target: null,
  dragging: false,
  scroll: 0,
  intro: 0,
  px: 0,
  py: 0,
  moved: 0,
});

export const REPEAT = 2;
export const R = 4;
export const GAP = 0.84;

export const drumStep = (count: number) => (Math.PI * 2) / (count * REPEAT);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Rotation delta that brings panel `panel` to the front, the short way round. */
export const deltaToFront = (panel: number, total: number, step: number) => -wrap(panel * step + total);

/** Front-most panel for a total rotation. */
export const frontPanel = (total: number, step: number, panels: number) =>
  ((Math.round(-total / step) % panels) + panels) % panels;

