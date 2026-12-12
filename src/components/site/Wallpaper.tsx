import type { CSSProperties } from 'react';

/**
 * The colour behind everything below the photograph: soft blobs in the blossom's
 * pinks, the grass's green and the sky's blue, laid down the whole page in one
 * layer so no seam shows between sections.
 *
 * Positions are a share of the page's height, so the field stretches with the
 * content instead of running out under a long list.
 */
const ORBS: ReadonlyArray<
  readonly [top: number, side: 'left' | 'right', offset: number, size: number, colour: string]
> = [
  [12, 'right', -8, 46, 'pink'],
  [15, 'left', -12, 40, 'sky'],
  [20, 'left', 24, 30, 'lilac'],
  [24, 'right', 14, 36, 'peach'],
  [29, 'left', -8, 44, 'pink'],
  [34, 'right', -10, 42, 'green'],
  [39, 'left', 16, 34, 'sky'],
  [44, 'right', -6, 44, 'lilac'],
  [49, 'left', -10, 42, 'peach'],
  [54, 'right', 10, 38, 'pink'],
  [59, 'left', -4, 44, 'green'],
  [64, 'right', -10, 44, 'sky'],
  [69, 'left', 12, 36, 'lilac'],
  [74, 'right', -4, 46, 'peach'],
  [79, 'left', -10, 44, 'pink'],
  [84, 'right', 8, 40, 'green'],
  [89, 'left', 4, 42, 'sky'],
  [93, 'right', -8, 48, 'pink'],
  [97, 'left', -12, 44, 'lilac'],
];

export function Wallpaper() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {ORBS.map(([top, side, offset, size, colour]) => (
        <span
          key={`${top}-${side}`}
          className="orb aspect-square"
          style={
            {
              top: `${top}%`,
              [side]: `${offset}%`,
              width: `clamp(20rem, ${size}vw, 46rem)`,
              translate: '0 -50%',
              '--orb': `var(--orb-${colour})`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
