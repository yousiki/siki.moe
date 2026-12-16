import { useState, type ReactNode } from 'react';

import { GlassActionButton, GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass';
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion';
import { toast } from '@/components/liquid-glass/glass-toast';

import { profile, publicationsByYear, SELF, type Publication } from '../../data/profile';
import { authorSegments, rangeLabel } from '../../utils/text';
import type { Photo } from './Hero';
import type { CvLink } from './Nav';
import { Icon } from './icons';
import { emphasise } from './text';

/* ── Shared pieces ───────────────────────────────────────────────────────── */

function Heading({
  index,
  label,
  title,
  lead,
  children,
}: {
  index: string;
  label: string;
  title: string;
  lead?: string;
  /** A control that belongs to the section, set against the title. */
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-2xl">
        <p className="eyebrow tabular-nums">
          {index} — {label}
        </p>
        <h2 className="font-display mt-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.02em]">
          {title}
        </h2>
        {lead && <p className="text-muted mt-5 text-base leading-relaxed sm:text-lg">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

const SECTION = 'container-page relative py-20 md:py-28';
const CHIP =
  'border-line-strong text-muted rounded-full border px-3 py-1 font-mono text-[0.7rem] tracking-[0.06em]';

/* The cards below the photograph sit over soft colour, so they can be clearer still. */
const CARD = { tint: 0.32, blur: 10 } as const;

/* ── 01 Research ─────────────────────────────────────────────────────────── */

const [lead = '', ...threads] = profile.bio;

/** One verb per paragraph of the bio, in the order the bio takes them. */
const VERBS = [
  { verb: 'Recover', hue: 'text-accent-3' },
  { verb: 'Capture', hue: 'text-accent' },
  { verb: 'Generate', hue: 'text-accent-2' },
] as const;

export function About({ portrait }: { portrait: Photo }) {
  return (
    <section id="research" className={SECTION}>
      <Heading index="01" label="Research" title="Light, sampled differently." />

      <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div>
          <p className="text-muted text-2xl leading-snug sm:text-[2rem] sm:leading-[1.3]">
            {emphasise(lead)}
          </p>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Research areas">
            {profile.researchAreas.map((area) => (
              <li key={area} className={CHIP}>
                {area}
              </li>
            ))}
          </ul>
        </div>

        {/* The frame keeps the photograph's own 2:3, so it crops nothing. */}
        <figure className="mx-auto w-full max-w-sm lg:max-w-none">
          <div className="border-line relative isolate aspect-[2/3] overflow-hidden rounded-[28px] border">
            <img
              src={portrait.src}
              srcSet={portrait.srcSet}
              sizes="(min-width: 1024px) 24rem, (min-width: 640px) 24rem, 88vw"
              width={portrait.width}
              height={portrait.height}
              alt={profile.portrait.alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 -z-10 size-full object-cover"
            />
            <GlassCard
              tint={0.4}
              blur={6}
              className="absolute inset-x-3 bottom-3 rounded-[20px] px-4 py-3"
            >
              <p className="text-sm font-semibold">{profile.name}</p>
              <p className="mt-0.5 text-xs opacity-65">{profile.portrait.caption}</p>
            </GlassCard>
          </div>
        </figure>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {threads.map((paragraph, index) => {
          const thread = VERBS[index];
          return (
            <GlassCard key={paragraph} {...CARD} className="flex flex-col p-6 sm:p-7">
              <p className={`eyebrow tabular-nums ${thread?.hue ?? ''}`}>0{index + 1}</p>
              <h3 className="font-display mt-3 text-4xl tracking-[-0.01em]">{thread?.verb}</h3>
              <p className="mt-4 text-[15px] leading-relaxed opacity-75">{emphasise(paragraph)}</p>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}

/* ── 02 Publications ─────────────────────────────────────────────────────── */

const isLead = (paper: Publication): boolean => {
  const index = paper.authors.findIndex((name) => name.replace(/\*+$/, '') === SELF);
  if (index === 0) return true;
  return index > 0 && paper.authors.slice(0, index + 1).every((name) => name.endsWith('*'));
};

const PAPER_VIEWS = {
  all: () => true,
  selected: (paper: Publication) => paper.selected,
  lead: isLead,
} as const;

type PaperView = keyof typeof PAPER_VIEWS;

function PaperRow({ paper }: { paper: Publication }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-display text-xl leading-snug tracking-[-0.005em] sm:text-2xl">
          {paper.title}
        </h3>
        {paper.href && (
          <Icon
            name="arrow"
            size={18}
            className="text-faint group-hover:text-accent mt-1.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        )}
      </div>
      <p className="text-muted mt-2 text-sm leading-relaxed">
        {authorSegments(paper.authors, SELF).map((author, index) => (
          <span key={author.name}>
            {index > 0 && ', '}
            {author.isSelf ? (
              <strong className="text-ink font-semibold">{author.name}</strong>
            ) : (
              author.name
            )}
          </span>
        ))}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-2">
        <span className="bg-ink text-paper rounded-full px-2.5 py-0.5 font-mono text-[0.7rem] tracking-[0.04em]">
          {paper.venue}
        </span>
        {paper.note && <span className="text-faint font-mono text-[0.7rem]">{paper.note}</span>}
      </p>
    </>
  );

  return (
    <li className="border-line border-b last:border-b-0">
      {paper.href ? (
        <a
          href={paper.href}
          target="_blank"
          rel="noopener"
          className="group block px-5 py-5 sm:px-7"
        >
          {body}
        </a>
      ) : (
        <div className="px-5 py-5 sm:px-7">{body}</div>
      )}
    </li>
  );
}

export function Papers() {
  const [view, setView] = useState<PaperView>('all');
  const shown = publicationsByYear.filter(PAPER_VIEWS[view]);
  const years = [...new Set(shown.map((paper) => paper.year))];
  const count = (key: PaperView): number => publicationsByYear.filter(PAPER_VIEWS[key]).length;

  return (
    <section id="publications" className={SECTION}>
      <Heading index="02" label="Publications" title="Papers, newest first.">
        <GlassTabs
          aria-label="Which papers to list"
          size="lg"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'all', label: `All ${count('all')}` },
            { value: 'selected', label: `Selected ${count('selected')}` },
            { value: 'lead', label: `Lead ${count('lead')}` },
          ]}
        />
      </Heading>

      <div className="mt-12 flex flex-col gap-10">
        {years.map((year) => (
          <div key={year} className="grid gap-4 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-8">
            <p className="font-display text-ink/25 text-6xl leading-none tabular-nums lg:sticky lg:top-28 lg:self-start lg:text-7xl">
              {year}
            </p>
            <ol className="panel overflow-hidden">
              {shown
                .filter((paper) => paper.year === year)
                .map((paper) => (
                  <PaperRow key={paper.title} paper={paper} />
                ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 03 Path ─────────────────────────────────────────────────────────────── */

type PathView = 'all' | 'education' | 'experience';

export function Path() {
  const [view, setView] = useState<PathView>('all');
  const shown = profile.timeline.filter((entry) => view === 'all' || entry.kind === view);

  return (
    <section id="path" className={SECTION}>
      <Heading index="03" label="Path" title="Where I have been.">
        <GlassTabs
          aria-label="Which part of the path to list"
          size="lg"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'all', label: 'All' },
            { value: 'education', label: 'Education' },
            { value: 'experience', label: 'Experience' },
          ]}
        />
      </Heading>

      <ol className="panel mt-12 overflow-hidden">
        {shown.map((entry) => (
          <li
            key={`${entry.organisation}-${entry.start}`}
            className="border-line grid gap-x-8 gap-y-2 border-b px-5 py-6 last:border-b-0 sm:px-7 md:grid-cols-[10rem_minmax(0,1fr)_auto]"
          >
            <p className="text-faint font-mono text-xs tracking-[0.08em] tabular-nums md:pt-2">
              {rangeLabel(entry.start, entry.end)}
            </p>
            <div>
              <h3 className="font-display text-2xl leading-snug sm:text-3xl">
                {entry.href ? (
                  <a href={entry.href} target="_blank" rel="noopener" className="link-underline">
                    {entry.organisation}
                  </a>
                ) : (
                  entry.organisation
                )}
              </h3>
              <p className="text-muted mt-1 text-sm sm:text-base">
                {entry.role} · {entry.location}
              </p>
              {entry.detail && (
                <p className="text-faint mt-2 max-w-xl text-sm leading-relaxed">{entry.detail}</p>
              )}
            </div>
            <p className="md:pt-1.5">
              <span
                className={`${CHIP} ${entry.kind === 'education' ? 'text-accent-3' : 'text-accent-2'}`}
              >
                {entry.kind}
              </span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ── 04 Recognition and toolkit ──────────────────────────────────────────── */

export function More() {
  return (
    <section id="recognition" className={SECTION}>
      <Heading index="04" label="Recognition" title="Medals, mostly from problems." />

      <div className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <ol className="panel self-start overflow-hidden">
          {profile.awards.map((award) => (
            <li
              key={award.title}
              className="border-line flex items-baseline justify-between gap-6 border-b px-5 py-4 last:border-b-0 sm:px-7"
            >
              <div>
                <p className="text-[15px] leading-snug font-medium sm:text-base">{award.title}</p>
                {award.detail && <p className="text-accent mt-0.5 text-sm">{award.detail}</p>}
              </div>
              <p className="text-faint shrink-0 font-mono text-xs tabular-nums">{award.year}</p>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-4">
          <div id="toolkit" className="panel px-5 py-6 sm:px-7">
            <h3 className="eyebrow">Toolkit</h3>
            <dl className="mt-5 flex flex-col gap-5">
              {profile.skills.map((group) => (
                <div key={group.label}>
                  <dt className="text-muted text-sm">{group.label}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span key={item} className={CHIP}>
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="panel px-5 py-6 sm:px-7">
            <h3 className="eyebrow">Service</h3>
            <dl className="mt-5 flex flex-col gap-5">
              {profile.service.map((group) => (
                <div key={group.label}>
                  <dt className="text-muted text-sm">{group.label}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span key={item} className={CHIP}>
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── 05 Code ─────────────────────────────────────────────────────────────── */

type CodeView = 'all' | 'own' | 'upstream';

export function Code() {
  const [view, setView] = useState<CodeView>('all');
  const shown = profile.openSource.filter((entry) => view === 'all' || entry.kind === view);

  return (
    <section id="open-source" className={SECTION}>
      <Heading
        index="05"
        label="Open Source"
        title="Built for myself. Patched for everyone."
        lead="I build the tools I need, and send fixes upstream when the tools I use have rough edges — small, practical changes that keep shared software useful."
      >
        <GlassTabs
          aria-label="Which projects to list"
          size="lg"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'all', label: 'All' },
            { value: 'own', label: 'Own' },
            { value: 'upstream', label: 'Upstream' },
          ]}
        />
      </Heading>

      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {shown.map((entry) => (
          <li key={entry.name} className="panel flex flex-col px-5 py-6 sm:px-7">
            <p className="eyebrow">{entry.label}</p>
            <h3 className="mt-3 text-xl font-semibold tracking-[-0.01em] break-words">
              <a
                href={entry.href}
                target="_blank"
                rel="noopener"
                className="group inline-flex items-center gap-2"
              >
                <span className="link-underline">{entry.name}</span>
                <Icon name="arrow" size={16} className="text-faint group-hover:text-accent" />
              </a>
            </h3>
            <p className="text-muted mt-2 flex-1 text-sm leading-relaxed sm:text-[15px]">
              {entry.description}
            </p>
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies and topics">
              {entry.tags.map((tag) => (
                <li key={tag} className={CHIP}>
                  {tag}
                </li>
              ))}
            </ul>
            {entry.links && (
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
                {entry.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener"
                    className="link-underline text-accent"
                  >
                    {link.label}
                  </a>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>

      <div
        id="interests"
        className="mt-20 grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]"
      >
        <div>
          <p className="eyebrow">After hours</p>
          <h3 className="font-display mt-4 text-4xl leading-none tracking-[-0.01em] sm:text-5xl">
            Where the spare cycles go.
          </h3>
          <p className="text-muted mt-5 max-w-md leading-relaxed">
            What the evenings are for, and what keeps me honest about how much of this technology
            actually works in someone&rsquo;s hands.
          </p>
        </div>

        <GlassAccordion variant="tiles" defaultValue={[profile.interests[0]?.title ?? '']}>
          {profile.interests.map((interest) => (
            <GlassAccordionItem key={interest.title} value={interest.title}>
              <GlassAccordionTrigger>{interest.title}</GlassAccordionTrigger>
              <GlassAccordionContent>{interest.blurb}</GlassAccordionContent>
            </GlassAccordionItem>
          ))}
        </GlassAccordion>
      </div>
    </section>
  );
}

/* ── 06 Contact ──────────────────────────────────────────────────────────── */

async function copyEmail(): Promise<void> {
  await navigator.clipboard.writeText(profile.email);
  toast.success('Email address copied', { description: profile.email });
}

export function Contact({ cv }: { cv: readonly CvLink[] }) {
  return (
    <section id="contact" className={`${SECTION} pb-36 md:pb-44`}>
      <p className="eyebrow tabular-nums">06 — Contact</p>

      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <h2 className="font-display text-[clamp(4rem,13vw,10rem)] leading-[0.86] tracking-[-0.03em]">
            <span className="block">Say</span>
            <span className="block italic">
              hello<span className="text-accent">.</span>
            </span>
          </h2>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <GlassActionButton
              size="lg"
              material="tinted"
              className="bg-[#c2255c] text-white"
              pendingLabel="Copying"
              successLabel="Copied"
              errorLabel="Copy failed, press to retry"
              resetAfter={2600}
              onAction={copyEmail}
            >
              Copy my email
            </GlassActionButton>
            <GlassButton asChild size="lg" icon={<Icon name="mail" />} iconPosition="start">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </GlassButton>
          </div>

          <div className="mt-10">
            <p className="eyebrow">Curriculum vitae</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cv.map((edition) => (
                <GlassButton
                  asChild
                  key={edition.id}
                  icon={<Icon name="file" />}
                  iconPosition="start"
                >
                  <a href={edition.href} target="_blank" rel="noopener">
                    {edition.label}
                  </a>
                </GlassButton>
              ))}
            </div>
          </div>
        </div>

        <ul className="panel self-start overflow-hidden">
          {profile.socials.map((social) => (
            <li key={social.label} className="border-line border-b last:border-b-0">
              <a
                href={social.href}
                {...(social.icon === 'mail' ? {} : { target: '_blank' })}
                rel="me noopener"
                className="group flex items-center gap-4 px-5 py-4 sm:px-7"
              >
                <Icon name={social.icon} size={18} className="text-faint group-hover:text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium sm:text-base">{social.label}</span>
                  <span className="text-faint block truncate font-mono text-xs">
                    {social.handle}
                  </span>
                </span>
                <Icon
                  name="arrow"
                  size={16}
                  className="text-faint transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────────────────────────── */

export function Footer({ buildDate }: { buildDate: string }) {
  return (
    <footer className="border-line relative border-t">
      <div className="site-footer container-page text-faint flex flex-col gap-4 pt-8 font-mono text-xs sm:flex-row sm:items-center sm:justify-between">
        <p>{`© ${buildDate.slice(0, 4)} ${profile.name}`}</p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>Astro · Liquid Glass UI · Cloudflare</span>
          <a
            href="https://github.com/yousiki/siki.moe"
            target="_blank"
            rel="noopener"
            className="link-underline hover:text-ink inline-flex items-center gap-1.5"
          >
            <Icon name="github" size={13} />
            Source
          </a>
          <time dateTime={buildDate}>{buildDate}</time>
        </p>
      </div>
    </footer>
  );
}
