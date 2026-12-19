import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

/**
 * The hero paragraph is the largest text on first paint, and for a visitor whose
 * photograph has not arrived yet it is the LCP element. Its entrance animation
 * is a large lever on LCP, and getting it wrong is invisible: the page looks
 * right, every other test passes, and LCP quietly moves by a second.
 *
 * Measured on the previous design (1638 kbps, 150 ms RTT, CPU 4×, median of
 * five loads):
 *
 *   JS-released reveal, 560 ms delay, 0.9 s fade   LCP 2664 ms
 *   CSS animation, opacity 0 → 1                   LCP 2504 ms
 *   CSS animation, opacity 0.35 → 1                LCP  = FCP     ← kept
 *
 * The penalty is a flat ~1100 ms for starting at `opacity: 0`, independent of
 * duration and delay, because Chrome will not accept a fully transparent element
 * as an LCP candidate.
 */
const hero = readFileSync('src/components/site/Hero.tsx', 'utf8');
const page = readFileSync('src/pages/index.astro', 'utf8');
const css = readFileSync('src/styles/global.css', 'utf8');

/** The wrapper around the hero paragraph. */
const introWrapper = /<div className="hero-intro[^"]*"([^>]*)>/.exec(hero);

describe('the hero paragraph', () => {
  it('is wrapped in .hero-intro', () => {
    // If this fails the class was renamed, and every assertion below is checking
    // markup that no longer exists — so fail here rather than pass vacuously.
    expect(introWrapper, 'no <div className="hero-intro"> in Hero.tsx').not.toBeNull();
  });

  it('does not wait for JS to become visible', () => {
    // The page is prerendered, so the paragraph is in the first response. An
    // inline `opacity` or a reveal attribute released after hydration would put
    // it back on the wrong side of the critical path.
    expect(introWrapper?.[1] ?? '').not.toMatch(/data-reveal|style=/);
  });

  it('never starts fully transparent', () => {
    /*
     * The load-bearing number. Chrome ignores an element with `opacity: 0` as an
     * LCP candidate, so a fade from zero defers LCP until the fade has run — a
     * flat ~1100 ms penalty regardless of how brief the fade is. Any value above
     * zero keeps the element eligible from its first paint.
     */
    const keyframes = /@keyframes hero-intro\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
    expect(keyframes, 'no @keyframes hero-intro in global.css').not.toBe('');

    const from = /from\s*\{([\s\S]*?)\}/.exec(keyframes)?.[1] ?? '';
    const opacity = Number(/opacity:\s*([\d.]+)/.exec(from)?.[1] ?? '1');

    expect(opacity, 'the hero paragraph must not fade in from zero').toBeGreaterThan(0);
  });

  it('still honours reduced motion', () => {
    const reduced = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1];
    expect(reduced).toContain('.hero-intro');
  });
});

describe('the hero photograph', () => {
  it('is requested from the first response, at high priority', () => {
    // It fills the viewport, so it is the LCP element once it arrives. Left to
    // be discovered in the markup it would queue behind the stylesheet.
    expect(page).toMatch(/rel="preload"\s+as="image"/);
    expect(page).toContain('fetchpriority="high"');
    expect(hero).toContain('fetchPriority="high"');
  });

  it('is never lazy', () => {
    expect(hero).not.toContain('loading="lazy"');
  });
});
