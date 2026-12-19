import { useCallback, useEffect, useRef, useState } from 'react';

import { GlassToaster } from '@/components/liquid-glass/glass-toast';

import { Hero, type Photo } from './Hero';
import { Nav, SECTIONS, type CvLink, type SectionId } from './Nav';
import { Wallpaper } from './Wallpaper';
import { About, Code, Contact, Footer, More, Papers, Path } from './sections';

interface SiteProps {
  photos: { wide: Photo; tall: Photo; wideQuery: string; portrait: Photo };
  avatar: string;
  /** CV editions with content-versioned links; computed at build time from the PDFs. */
  cv: readonly CvLink[];
  buildDate: string;
}

/** How long a tap on the bar owns the selection before scrolling may move it again. */
const NAVIGATION_LOCK_MS = 900;

/**
 * The whole page, as one tree. It is rendered to HTML at build time, so it reads
 * completely without JavaScript; hydration is what wakes the glass.
 */
export default function Site({ photos, avatar, cv, buildDate }: SiteProps) {
  const [active, setActive] = useState<SectionId | null>(null);
  const lockedUntil = useRef(0);

  // Scroll-spy: the lens in the bar follows whichever section holds the reading
  // line, a third of the way down the viewport.
  useEffect(() => {
    let frame = 0;

    const read = (): void => {
      frame = 0;
      if (performance.now() < lockedUntil.current) return;

      const line = window.innerHeight * 0.35;
      let current: SectionId | null = null;
      for (const { value } of SECTIONS) {
        const top = document.getElementById(value)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = value;
      }
      setActive(current);
    };

    const onScroll = (): void => {
      if (frame === 0) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const navigate = useCallback((section: SectionId) => {
    // Hold the selection where the visitor put it while the page travels there;
    // otherwise the lens would visit every section on the way.
    lockedUntil.current = performance.now() + NAVIGATION_LOCK_MS;
    setActive(section);
    document.getElementById(section)?.scrollIntoView({ block: 'start' });
    history.replaceState(null, '', `#${section}`);
  }, []);

  return (
    <>
      <Nav avatar={avatar} cv={cv} active={active} onNavigate={navigate} />

      <main id="main" className="relative isolate">
        <Wallpaper />
        <Hero wide={photos.wide} tall={photos.tall} wideQuery={photos.wideQuery} />
        <About portrait={photos.portrait} />
        <Papers />
        <Path />
        <More />
        <Code />
        <Contact cv={cv} />
      </main>

      <Footer buildDate={buildDate} />

      <GlassToaster aria-label="Notifications" />
    </>
  );
}
