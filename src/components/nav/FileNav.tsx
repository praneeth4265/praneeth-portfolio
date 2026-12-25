import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { scrollToId } from '@/lib/smooth-scroll';

/**
 * The nav arrives once the hero has gone: a small pill of the file's pages, with the one
 * in view marked. The hero carries its own actions, so nothing shows above it.
 */

const PAGES = [
  { id: 'story', label: 'Story' },
  { id: 'process', label: 'Process' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'certs', label: 'Certs' },
  { id: 'store', label: 'Store' },
];

export const FileNav: React.FC = () => {
  const { scrollY } = useScroll();
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  useMotionValueEvent(scrollY, 'change', (y) => setShown(y > window.innerHeight * 0.85));

  useEffect(() => {
    const els = [...PAGES.map((p) => p.id), 'contact']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <AnimatePresence>
      {shown && (
        <motion.nav
          aria-label="Sections"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-x-0 top-4 z-40 flex justify-center px-4"
        >
          <div className="flex items-center gap-1 rounded-full bg-ink/85 p-1.5 text-paper shadow-[0_12px_40px_-12px_oklch(14.5%_0.012_286/0.5)] ring-1 ring-on-stage/10 backdrop-blur-md">
            <a href="#hero" onClick={go('hero')} className="rounded-full px-3 py-1.5 text-[14px] font-black tracking-[-0.03em]">
              PC<span className="text-accent-on-stage">.</span>
            </a>
            <ul className="hidden items-center gap-0.5 md:flex">
              {PAGES.map((p) => {
                const on = p.id === current;
                return (
                  <li key={p.id}>
                    <a
                      href={`#${p.id}`}
                      onClick={go(p.id)}
                      aria-current={on ? 'true' : undefined}
                      className={`block rounded-full px-3 py-1.5 text-[14px] transition-[background-color,color] duration-200 ${
                        on ? 'bg-on-stage/12 text-paper' : 'text-on-stage-muted hover:text-paper'
                      }`}
                    >
                      {p.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href="#contact"
              onClick={go('contact')}
              className="rounded-full bg-paper px-4 py-1.5 text-[14px] font-semibold text-ink transition-transform duration-150 active:scale-[0.97]"
            >
              Say hello
            </a>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
};
