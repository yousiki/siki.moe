import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'siki-theme';

/*
 * The colour the browser paints its own chrome in, per theme. Kept beside the
 * switch rather than read back from CSS, because during the sweep the old page
 * is still on screen and `getComputedStyle` answers for whichever one it is.
 */
const PAPER: Record<Theme, string> = { light: '#f7f1f1', dark: '#0e0b13' };

/**
 * The page turning from one theme to the other, as the kit's own docs site does
 * it: a quick lean with no blow, a narrow band, a soft edge between the light
 * page and the dark one. The numbers are the documented ones for this turn.
 */
const TURN = {
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
};

/** Cherry blossom, from the back of the band's wake to its front. */
const BLOSSOM = ['#a61e4d', '#f06595', '#fcc2d7', '#fff0f6'];

const readStored = (): Theme | null => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

const current = (): Theme =>
  document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark';

const apply = (theme: Theme): void => {
  document.documentElement.dataset['theme'] = theme;
  document
    .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    ?.setAttribute('content', PAPER[theme]);
  window.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }));
};

/**
 * The theme as React sees it. The attribute on `<html>` stays the source of
 * truth — an inline script in BaseHead sets it before first paint — so this
 * starts as `null` on the server and learns the real value after mount.
 */
export function useTheme(): { theme: Theme | null; toggle: (control: Element) => void } {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(current());

    const onChange = (): void => setTheme(current());
    window.addEventListener('themechange', onChange);

    // Follow the OS only while the visitor has not made an explicit choice.
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onSystem = (): void => {
      if (readStored() === null) apply(media.matches ? 'light' : 'dark');
    };
    media.addEventListener('change', onSystem);

    return () => {
      window.removeEventListener('themechange', onChange);
      media.removeEventListener('change', onSystem);
    };
  }, []);

  const toggle = useCallback((control: Element) => {
    const next: Theme = current() === 'light' ? 'dark' : 'light';
    const change = (): void => {
      apply(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode — the in-memory theme still applies */
      }
    };

    // The sweep is the largest file in the kit and only this button needs it,
    // so it is fetched when the button is first pressed.
    void import('@/components/liquid-glass/glass-sweep')
      .then(({ sweepFrom, sweepPage }) => {
        const played = sweepPage({
          ...sweepFrom(control, 'top'),
          tune: TURN,
          colors: BLOSSOM,
          work: Promise.resolve(),
          change,
        });
        // `false`: reduced motion, no WebGL2 or no view transitions — nothing
        // played and `change` was not called.
        if (!played) change();
      })
      .catch(change);
  }, []);

  return { theme, toggle };
}
