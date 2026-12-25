import React, { useEffect } from 'react';
import { HomePage } from '@/pages/HomePage';
import { useSmoothScroll } from '@/lib/smooth-scroll';
import { Cursor } from '@/components/cursor/Cursor';

export const App: React.FC = () => {
  useSmoothScroll();

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <HomePage />
      <Cursor />
    </>
  );
};

export default App;
