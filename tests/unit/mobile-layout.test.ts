import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const globalCss = readFileSync('src/styles/global.css', 'utf8');
const nav = readFileSync('src/components/site/Nav.tsx', 'utf8');

const rule = (selector: string): string =>
  new RegExp(`\\n${selector.replace('.', '\\.')}\\s*\\{([\\s\\S]*?)\\n\\}`).exec(globalCss)?.[1] ??
  '';

const containerPage = /@utility container-page\s*\{([\s\S]*?)\n\}/.exec(globalCss)?.[1] ?? '';

describe('mobile viewport contracts', () => {
  it('keeps the floating bar below the top cutout', () => {
    expect(nav).toMatch(/<header className="site-bar /);
    expect(rule('.site-bar')).toContain('padding-top: env(safe-area-inset-top)');
  });

  it('keeps the hero clear of the floating bar and the cutout', () => {
    expect(rule('.hero__inner')).toMatch(
      /padding-top:\s*calc\([\d.]+rem \+ env\(safe-area-inset-top\)\)/,
    );
  });

  it('keeps page content inside both landscape safe edges', () => {
    expect(containerPage).toContain('env(safe-area-inset-left)');
    expect(containerPage).toContain('env(safe-area-inset-right)');
    expect(containerPage.match(/max\(/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  it('keeps the section dock above the home indicator', () => {
    expect(nav).toMatch(/className="site-dock [^"]*md:hidden/);
    expect(rule('.site-dock')).toContain('env(safe-area-inset-bottom)');
  });

  it('leaves room under the footer for the dock that covers it', () => {
    expect(rule('.site-footer')).toMatch(
      /padding-bottom:\s*calc\([\d.]+rem \+ env\(safe-area-inset-bottom/,
    );
  });

  it('names both copies of the section navigation', () => {
    // The bar and the dock are the same control at two sizes; each is a
    // landmark, and each group of options needs a name of its own.
    expect(nav.match(/aria-label="Sections"/g)?.length).toBe(2);
    expect(nav.match(/aria-label="Jump to section"/g)?.length).toBe(2);
  });

  it('clips accidental page-wide horizontal overflow', () => {
    expect(globalCss).toMatch(/\n\s*body\s*\{[^}]*overflow-x:\s*clip/s);
  });
});
