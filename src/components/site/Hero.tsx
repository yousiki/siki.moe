import { useEffect, useState } from 'react';

import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
} from '@/components/liquid-glass';

import { profile, publicationsByYear, SELF } from '../../data/profile';
import { Icon } from './icons';

export interface Photo {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

const withoutMark = (name: string): string => name.replace(/\*+$/, '');

/** Papers where the author leads, alone or as a marked equal contributor. */
const leadCount = profile.publications.filter((paper) => {
  const index = paper.authors.findIndex((name) => withoutMark(name) === SELF);
  if (index === 0) return true;
  // `A*, Siqi Yang*, …` — every author up to and including mine carries the mark.
  return index > 0 && paper.authors.slice(0, index + 1).every((name) => name.endsWith('*'));
}).length;

/** Venues in order of first appearance in the newest-first list, preprints left out. */
const venues = [
  ...new Set(
    publicationsByYear
      .map((paper) => paper.venue)
      .filter((venue) => !venue.includes('arXiv') && !venue.includes('Press')),
  ),
];

const latest = publicationsByYear[0];

/**
 * The time where the author is. Read after mount, so the prerendered page never
 * freezes the minute it was built at.
 */
function useLocalTime(): { time: string; date: string } | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!now) return null;
  const zone = { timeZone: profile.timezone } as const;
  return {
    time: new Intl.DateTimeFormat('en-GB', { ...zone, hour: '2-digit', minute: '2-digit' }).format(
      now,
    ),
    date: new Intl.DateTimeFormat('en-US', {
      ...zone,
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(now),
  };
}

/** Steps through the things I work on, one every few seconds. */
function useRotatingWord(words: readonly string[]): string {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % words.length), 2800);
    return () => window.clearInterval(timer);
  }, [words.length]);

  return words[index] ?? words[0] ?? '';
}

const LABEL = 'text-[11px] font-semibold tracking-[0.12em] uppercase';

/* A little clearer than the kit's default card: the blossom should read through. */
const WIDGET = { tint: 0.5, blur: 5 } as const;

interface HeroProps {
  /** The skyline, for a screen wide enough to hold it. */
  wide: Photo;
  /** The tower, for a phone held upright. */
  tall: Photo;
  /** The media query that picks `wide`; index.astro preloads by the same one. */
  wideQuery: string;
}

/*
 * Both pictures are dusk-dark, so the words on them are light in either theme:
 * the theme changes the veil over the photograph, not which way the type reads.
 */
const ON_PHOTO = 'text-white';

export function Hero({ wide, tall, wideQuery }: HeroProps) {
  const local = useLocalTime();
  const word = useRotatingWord(profile.rotatingWords);

  return (
    <section
      id="top"
      className="hero relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* The wallpaper. Everything glass on this screen is bending this picture. */}
      <picture>
        <source media={wideQuery} srcSet={wide.srcSet} sizes="100vw" />
        <img
          src={tall.src}
          srcSet={tall.srcSet}
          sizes="100vw"
          width={tall.width}
          height={tall.height}
          alt="Tokyo at dusk, with Tokyo Tower lit above the city"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 size-full object-cover object-[62%_50%] md:object-[50%_22%]"
        />
      </picture>
      {/* Keeps the words legible on the picture; deeper in the dark theme. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-(image:--photo-veil)" />
      {/* The phone's picture has bright cloud right where the words sit. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[70%] bg-linear-to-b from-[#0c0e24]/70 via-[#0c0e24]/45 to-transparent md:hidden"
      />
      <div
        aria-hidden
        className="to-paper absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-b from-transparent"
      />

      <div className="hero__inner container-page grid flex-1 items-start gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_23.25rem]">
        <div className={`flex flex-col items-start ${ON_PHOTO}`}>
          <p className="flex items-center gap-3 text-sm font-medium text-white/75">
            <span lang="zh" className="text-lg tracking-[0.3em] text-white">
              {profile.nameLocal}
            </span>
            <span aria-hidden className="h-4 w-px bg-white/35" />
            <span>{profile.alias}</span>
          </p>

          <h1 className="hero__name font-display mt-3 leading-[0.86] tracking-[-0.03em]">
            <span className="block italic">Siqi</span>
            <span className="block pl-[0.16em] italic">Yang</span>
          </h1>

          <div className="hero-intro mt-8 max-w-md">
            <p className="text-lg leading-relaxed text-white/85 sm:text-xl">
              {profile.role} at the{' '}
              <a
                href={profile.affiliationHref}
                target="_blank"
                rel="noopener"
                className="link-underline font-medium text-white"
              >
                Camera Intelligence Lab
              </a>
              , Peking University. I work on{' '}
              <span key={word} className="word-swap font-medium text-[#ffb3d1]">
                {word}
              </span>
              .
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <GlassButton
              asChild
              size="lg"
              material="tinted"
              className="bg-[#c2255c] text-white"
              icon={<Icon name="arrow-down" />}
            >
              <a href="#publications">Read the papers</a>
            </GlassButton>
            <GlassButton asChild size="lg">
              <a href="#contact">Get in touch</a>
            </GlassButton>
          </div>

          <GlassButtonGroup aria-label="Elsewhere" material="clear" size="lg" className="mt-4">
            {profile.socials.map((social) => (
              <GlassButtonGroupItem asChild key={social.label}>
                <a
                  href={social.href}
                  aria-label={social.label}
                  title={social.label}
                  {...(social.href.startsWith('mailto:')
                    ? {}
                    : { target: '_blank', rel: 'me noopener' })}
                >
                  <Icon name={social.icon} />
                </a>
              </GlassButtonGroupItem>
            ))}
          </GlassButtonGroup>
        </div>

        {/* A home screen of widgets, each a small card of frosted glass. */}
        <div className="grid grid-cols-2 gap-4 sm:max-w-[23.25rem] lg:justify-self-end">
          <GlassCard
            {...WIDGET}
            role="group"
            aria-label="Local time"
            className="flex aspect-square flex-col justify-between p-4"
          >
            <p className={`${LABEL} flex items-center gap-1.5 text-[#c2255c] dark:text-[#ff9ec4]`}>
              <Icon name="pin" size={13} />
              {profile.location.split(',')[0]}
            </p>
            <div>
              <p className="text-[2.6rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                {local?.time ?? '––:––'}
              </p>
              <p className="mt-1.5 text-[13px] font-medium opacity-60">
                {local?.date ?? 'Local time'}
              </p>
            </div>
          </GlassCard>

          <GlassCard
            {...WIDGET}
            role="group"
            aria-label="Publications"
            className="flex aspect-square flex-col justify-between p-4"
          >
            <p className={`${LABEL} text-[#1f7a3f] dark:text-[#8fe3a6]`}>Papers</p>
            <div>
              <p className="text-[2.6rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                {profile.publications.length}
                <span className="text-xl opacity-50"> / {leadCount} lead</span>
              </p>
              <p className="mt-1.5 text-[13px] font-medium opacity-60">
                {venues.slice(0, 4).join(' · ')}
              </p>
            </div>
          </GlassCard>

          {latest && (
            <GlassCard {...WIDGET} className="relative col-span-2 p-5">
              <GlassBadge className="absolute -top-2.5 -right-2.5 bg-[#c2255c]">New</GlassBadge>
              <p className={`${LABEL} opacity-60`}>
                Latest · {latest.venue} {latest.year}
              </p>
              <p className="font-display mt-2 text-[1.45rem] leading-[1.15] tracking-[-0.01em]">
                {latest.title}
              </p>
              {latest.href && (
                <a
                  href={latest.href}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold"
                >
                  Read the paper
                  <Icon name="arrow" size={14} />
                </a>
              )}
            </GlassCard>
          )}

          <GlassCard {...WIDGET} className="col-span-2 p-5">
            <p className={`${LABEL} opacity-60`}>Right now</p>
            <p className="mt-2 text-[15px] leading-snug font-medium">{profile.tagline}</p>
            <p className="mt-1 text-[13px] opacity-60">{profile.location}</p>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
