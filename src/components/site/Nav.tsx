import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassTabs,
} from '@/components/liquid-glass';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';

import { profile } from '../../data/profile';
import { Icon } from './icons';
import { useTheme } from './theme';

/**
 * The sections the bar can travel to, in page order. The values are the
 * sections' ids, which `public/_redirects` and old links point at — the labels
 * are free to be shorter than the ids, the ids are not free to change.
 */
export const SECTIONS = [
  { value: 'research', label: 'About' },
  { value: 'publications', label: 'Papers' },
  { value: 'path', label: 'Path' },
  { value: 'open-source', label: 'Code' },
  { value: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['value'];

/** A CV edition as the page links it: `src/data/cv.ts` reads the PDFs, so it cannot run here. */
export interface CvLink {
  id: string;
  label: string;
  href: string;
}

interface NavProps {
  cv: readonly CvLink[];
  avatar: string;
  active: SectionId | null;
  onNavigate: (section: SectionId) => void;
}

const OPTIONS = SECTIONS.map(({ value, label }) => ({ value, label }));

/*
 * The track the lens travels on is nearly clear by design, which is right over a
 * quiet page and unreadable over a photograph. A plain frosted pill under it
 * gives the labels something even to sit on, wherever the page has scrolled to.
 */
const TRACK =
  'rounded-full border border-line bg-(--panel) shadow-[0_8px_30px_rgb(0_0_0/0.08)] backdrop-blur-2xl backdrop-saturate-150';

export function Nav({ avatar, cv, active, onNavigate }: NavProps) {
  const { theme, toggle } = useTheme();
  const toLight = theme === 'dark';

  return (
    <>
      <header className="site-bar pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="container-page flex h-18 items-center justify-between gap-3">
          <a
            href="#top"
            className={`${TRACK} pointer-events-auto flex h-10 items-center gap-2.5 py-1 pr-4 pl-1 text-sm font-semibold`}
          >
            <img
              src={avatar}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full object-cover"
            />
            <span>{profile.name}</span>
          </a>

          <nav aria-label="Sections" className={`${TRACK} pointer-events-auto hidden md:block`}>
            <GlassTabs
              aria-label="Jump to section"
              value={active}
              onValueChange={onNavigate}
              options={OPTIONS}
            />
          </nav>

          <div className="pointer-events-auto">
            <GlassDropdownMenu>
              <GlassButtonGroup
                aria-label="Site"
                className="bg-white text-neutral-900 dark:bg-[#2b2535] dark:text-white"
              >
                <GlassDropdownMenuTrigger asChild>
                  <GlassButtonGroupItem>
                    <Icon name="file" />
                    CV
                  </GlassButtonGroupItem>
                </GlassDropdownMenuTrigger>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  aria-label={toLight ? 'Switch to light theme' : 'Switch to dark theme'}
                  onClick={(event) => toggle(event.currentTarget)}
                >
                  <Icon name={toLight ? 'sun' : 'moon'} />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
              <GlassDropdownMenuContent align="end">
                {cv.map((edition) => (
                  <GlassDropdownMenuItem
                    key={edition.id}
                    onSelect={() => window.open(edition.href, '_blank', 'noopener')}
                  >
                    <Icon name="file" />
                    {edition.label}
                  </GlassDropdownMenuItem>
                ))}
              </GlassDropdownMenuContent>
            </GlassDropdownMenu>
          </div>
        </div>
      </header>

      {/* On a phone the sections move to a dock at the thumb, as a tab bar does. */}
      <nav
        aria-label="Sections"
        className="site-dock pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center md:hidden"
      >
        <div className={`${TRACK} pointer-events-auto`}>
          <GlassTabs
            aria-label="Jump to section"
            size="sm"
            value={active}
            onValueChange={onNavigate}
            options={OPTIONS}
          />
        </div>
      </nav>
    </>
  );
}
