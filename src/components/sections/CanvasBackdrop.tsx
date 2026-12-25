import React from 'react';

/**
 * The hero's design canvas, for the sections that play on it: the same paper gradient and the
 * same dashed Figma-style guides, held still behind the content. Fills its nearest positioned
 * parent; pair the section with `canvas-act` so its stage tokens read as paper and ink.
 */
export const CanvasBackdrop: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
    <div
      className="absolute inset-0"
      style={{ background: 'linear-gradient(180deg, var(--color-paper) 0%, var(--color-paper-2) 58%, var(--color-paper-3) 100%)' }}
    />
    {['top-[34%]', 'top-[63%]'].map((pos) => (
      <div key={pos} className={`absolute left-0 right-0 ${pos} border-t border-dashed border-guide`} />
    ))}
    {['left-[8%]', 'right-[8%]'].map((pos) => (
      <div key={pos} className={`absolute top-0 bottom-0 ${pos} border-l border-dashed border-guide`} />
    ))}
  </div>
);
