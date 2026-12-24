import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

/**
 * Decodes `text` from random glyphs, left to right, when `run` turns true.
 * Spaces and punctuation stay put so the line keeps its shape while it resolves.
 */
export const useScramble = (text: string, run: boolean, duration = 700) => {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    let last = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      if (now - last > 40 || t === 1) {
        last = now;
        const revealed = Math.floor(t * text.length);
        setOut(
          text
            .split('')
            .map((ch, i) =>
              i < revealed || ch === ' ' || ch === '·' || ch === '/'
                ? ch
                : GLYPHS[(Math.random() * GLYPHS.length) | 0],
            )
            .join(''),
        );
      }
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, run, duration]);

  return out;
};
