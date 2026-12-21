import { describe, expect, it } from 'vitest';

import { profile, publicationsByYear, SELF } from '../../src/data/profile';

describe('profile identity', () => {
  it('exposes a mailto social that matches the canonical email', () => {
    const mail = profile.socials.find((s) => s.icon === 'mail');
    expect(mail?.href).toBe(`mailto:${profile.email}`);
  });
});

describe('location', () => {
  it('names a timezone the browser clock can actually format', () => {
    // `Intl` throws on an unknown zone, which would take the hero clock down.
    expect(() => new Intl.DateTimeFormat('en-GB', { timeZone: profile.timezone })).not.toThrow();
  });

  it('is a timezone in the same place the location claims', () => {
    const region = profile.location.split(',').pop()?.trim();
    const zoneCity = profile.timezone.split('/').pop()?.replace(/_/g, ' ');
    const city = profile.location.split(',')[0]?.trim();
    expect(region, 'location should read "City, Country"').toBeTruthy();
    // Not every IANA zone is named after its own city, but ours should be —
    // it is the pairing that goes stale when only one of the two is edited.
    expect(zoneCity).toBe(city);
  });
});

describe('links', () => {
  const hrefs = [
    ...profile.socials.map((s) => s.href),
    ...profile.timeline.flatMap((t) => (t.href ? [t.href] : [])),
    ...publicationsByYear.flatMap((p) => (p.href ? [p.href] : [])),
    ...profile.openSource.flatMap((entry) => [
      entry.href,
      ...(entry.links?.map((link) => link.href) ?? []),
    ]),
    profile.affiliationHref,
  ];

  it('are all absolute and parseable', () => {
    for (const href of hrefs) {
      expect(() => new URL(href)).not.toThrow();
    }
  });

  it('never fall back to plain http', () => {
    for (const href of hrefs) {
      expect(new URL(href).protocol).toMatch(/^(https|mailto):$/);
    }
  });
});

describe('cv editions', () => {
  it('links each menu label to its stable PDF in display order', () => {
    expect(profile.cv).toEqual([
      { id: 'en', label: 'English', href: 'https://resume.siki.moe/resume-en.pdf' },
      { id: 'zh', label: '中文', href: 'https://resume.siki.moe/resume-zh.pdf' },
      { id: 'en-zh', label: 'English + 中文', href: 'https://resume.siki.moe/resume-en-zh.pdf' },
    ]);
  });
});

describe('publications', () => {
  it('are sorted newest first', () => {
    const years = publicationsByYear.map((p) => p.year);
    expect([...years].sort((a, b) => b - a)).toEqual(years);
  });

  it('all list the author among their authors', () => {
    for (const publication of publicationsByYear) {
      const names = publication.authors.map((a) => a.replace(/\*+$/, ''));
      expect(names, publication.title).toContain(SELF);
    }
  });

  it('have unique titles, so the disclosure split cannot duplicate a row', () => {
    const titles = publicationsByYear.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('mark some but not all of themselves as selected', () => {
    // The disclosure only makes sense between the two extremes: nothing
    // selected renders an empty list, everything selected renders a toggle
    // that reveals nothing.
    const selected = publicationsByYear.filter((p) => p.selected);
    expect(selected.length).toBeGreaterThan(0);
    expect(selected.length).toBeLessThan(publicationsByYear.length);
  });

  it('note equal contribution whenever an author carries an asterisk', () => {
    for (const publication of publicationsByYear) {
      if (publication.authors.some((a) => a.endsWith('*'))) {
        expect(publication.note, publication.title).toMatch(/equal contribution/i);
      }
    }
  });
});

describe('timeline', () => {
  it('runs from most recent to least recent', () => {
    const starts = profile.timeline.map((t) => t.start);
    expect([...starts].sort().reverse()).toEqual(starts);
  });

  it('uses `YYYY.MM` for every bounded date', () => {
    for (const entry of profile.timeline) {
      expect(entry.start).toMatch(/^\d{4}\.\d{2}$/);
      expect(entry.end === 'Present' || /^\d{4}\.\d{2}$/.test(entry.end)).toBe(true);
    }
  });

  it('contains both education and experience', () => {
    const kinds = new Set(profile.timeline.map((t) => t.kind));
    expect(kinds).toEqual(new Set(['education', 'experience']));
  });
});

describe('interests', () => {
  it('are numbered consecutively from 01', () => {
    expect(profile.interests.map((i) => i.index)).toEqual(
      profile.interests.map((_, n) => String(n + 1).padStart(2, '0')),
    );
  });

  it('never stand in for the research areas', () => {
    // `interests` is hobbies and `researchAreas` is expertise. The social card
    // and schema.org/knowsAbout read the latter; an overlap would mean one of
    // them is pointed at the wrong list.
    const areas = new Set(profile.researchAreas.map((a) => a.toLowerCase()));
    for (const interest of profile.interests) {
      expect(areas.has(interest.title.toLowerCase()), interest.title).toBe(false);
    }
  });
});

describe('open source', () => {
  it('alternates five own projects with five upstream contributions', () => {
    expect(profile.openSource.map((entry) => entry.kind)).toEqual(
      Array.from({ length: 10 }, (_, index) => (index % 2 === 0 ? 'own' : 'upstream')),
    );
  });
});

describe('research areas', () => {
  it('are non-empty and free of duplicates', () => {
    expect(profile.researchAreas.length).toBeGreaterThan(0);
    expect(new Set(profile.researchAreas).size).toBe(profile.researchAreas.length);
  });

  it('keeps the first three short enough for the social card', () => {
    // og.astro renders three tags on one row; long labels wrap and break it.
    for (const area of profile.researchAreas.slice(0, 3)) {
      expect(area.length, area).toBeLessThanOrEqual(24);
    }
  });
});
