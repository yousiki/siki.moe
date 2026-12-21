import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { profile } from '../../src/data/profile';

/**
 * Cloudflare applies `public/_redirects`. The local `bun run serve` ignores it.
 * Check section ids here because a missing anchor still redirects successfully
 * and silently leaves visitors at the top of the page.
 */
const source = readFileSync('public/_redirects', 'utf8');

interface Rule {
  readonly from: string;
  readonly to: string;
  readonly status: string;
}

const rules: readonly Rule[] = source
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line.length > 0 && !line.startsWith('#'))
  .map((line) => {
    const [from, to, status] = line.split(/\s+/);
    if (!from || !to || !status) throw new Error(`unparsable redirect: ${line}`);
    return { from, to, status };
  });

/** Where the page's sections are written. */
const SECTIONS_DIR = 'src/components/site';

/** Every `id` a section on the page actually declares. */
const sectionIds = new Set(
  readdirSync(SECTIONS_DIR)
    .flatMap((file) => [
      ...readFileSync(join(SECTIONS_DIR, file), 'utf8').matchAll(/<section[^>]*\sid="([^"]+)"/g),
    ])
    .map((match) => match[1] as string),
);

describe('legacy redirects', () => {
  it('redirects exactly the three former CV paths to their matching editions', () => {
    const downloads = rules.filter((rule) => rule.from.startsWith('/cv/'));
    expect(downloads).toHaveLength(profile.cv.length);
    for (const { id, href } of profile.cv) {
      expect(downloads).toContainEqual({
        from: `/cv/siqi-yang-cv-${id}.pdf`,
        to: href,
        status: '301',
      });
    }
  });

  it('sends every other legacy path somewhere that exists on the page', () => {
    const pages = rules.filter((rule) => !rule.from.startsWith('/cv/'));
    expect(pages.length).toBeGreaterThan(0);
    for (const rule of pages) {
      const anchor = rule.to.startsWith('/#') ? rule.to.slice(2) : null;
      if (anchor === null) {
        // The only non-anchor destination is the page itself.
        expect(rule.to, `${rule.from} points outside the site`).toBe('/');
        continue;
      }
      expect(sectionIds, `${rule.from} points at #${anchor}, which no section declares`).toContain(
        anchor,
      );
    }
  });

  it('moves everything permanently', () => {
    // These pages are not coming back. A 302 would leave crawlers holding both
    // URLs, which is the state this file exists to end.
    for (const rule of rules) expect(rule.status, rule.from).toBe('301');
  });

  it('catches the trailing slash on every path it catches bare', () => {
    // The old build emitted directory URLs, so `/about/` is at least as likely
    // to be the link someone saved as `/about`. The splat covers it — and the
    // collection entries under it — but only if it was not forgotten.
    const splats = new Set(
      rules.filter((r) => r.from.endsWith('/*')).map((r) => r.from.slice(0, -2)),
    );
    for (const rule of rules) {
      if (rule.from.endsWith('/*') || rule.from.includes('.')) continue;
      expect(splats, `${rule.from} has no ${rule.from}/* companion`).toContain(rule.from);
    }
  });

  it('stays inside the Cloudflare budget for dynamic rules', () => {
    // Static redirects are cheap (2,000 allowed); anything with a splat or a
    // placeholder in it comes out of a pool of 100, and the whole file is
    // dropped rather than truncated when a deploy exceeds it.
    const dynamic = rules.filter((r) => r.from.includes('*') || r.from.includes(':'));
    expect(dynamic.length).toBeLessThan(100);
  });
});
