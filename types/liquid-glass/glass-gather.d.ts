/**
 * The lean and the ripple. `span` is the length the field is measured by, in CSS px (glimm: the
 * shorter side of its box): the lean is strongest 0.45 × span from the point and the field ends
 * `reach` × span from it, where the page is no longer moved. `in` is how long the page leans in,
 * `release` how long it takes to let go, `run` how long the crest takes to reach the end of the
 * field (all ms). `peek` is where the crest starts, as a share of the reach, and `tight` how
 * narrow it is (its half-width is half the reach over the root of it).
 * How hard the page moves: `pull` is the share of its distance from the point a place is read
 * further out by, at the point itself, and `falloff` the share of the span over which that fades
 * to 1/e; `haze` is the blur of the ring around the point (a toast asks for a wider one of its
 * own, `haze` in the options), `crest` and `trough` how far the
 * ripple pushes the page on and pulls it back, `wake` the blur behind the crest and `split` how
 * far apart the colours are read at it (all CSS px on a span of 600 or more, less on a shorter one).
 * Read as each gather begins (the times on every frame), so /toast-lab can tune them.
 */
export declare const GATHER: {
    span: number;
    reach: number;
    in: number;
    release: number;
    run: number;
    ramp: number;
    ringIn: number;
    peek: number;
    tight: number;
    pull: number;
    falloff: number;
    haze: number;
    crest: number;
    trough: number;
    wake: number;
    split: number;
};
export type GatherOptions = {
    /** The length the field is measured by, in CSS px (default 420): the page leans most 0.45 × this from the point, and is left alone past 1.15 × this. */
    span?: number;
    /** Elements left out of the picture of the page, with everything inside them (what is arriving, and what it arrives in). `data-glass-skip` already is. */
    skip?: (element: Element) => boolean;
    /** An element left as it is, live, with the page leaning in around it: what was pressed, when it draws itself (glass is in no picture of the page). It is followed where it goes and as it changes size. */
    keep?: Element;
    /**
     * How far in from `keep`'s edge the picture of the page fades out, in CSS px (default 0: it ends
     * at the edge). For a `keep` that is a box of empty room around the glass: what the glass casts
     * into that room (a shadow, the halo of a lit thumb) then fades towards the box's edge, where
     * the picture would cut it off on a line. Never more than the room: the picture would lie over the glass.
     */
    soft?: number;
    /** A line of the viewport the field does not reach above (CSS px from its top): what runs by itself up there (a marquee) is left out of the picture, and is not covered by it. */
    above?: number;
    /** The blur of the ring around the point, in CSS px (default `GATHER.haze`): a toast asks for a wider one. */
    haze?: number;
};
/** Whether the page can be gathered here and now: not under reduced motion, not on a hidden page, and with WebGL2. */
export declare function canGather(): boolean;
/**
 * Gathers the page towards a point of the viewport (CSS px), then lets it go. One gather at a
 * time: a second one takes over from the first where the first had the page. Returns what ends
 * it at once, or `null` when nothing was started (reduced motion, no WebGL2, a hidden page).
 */
export declare function gatherPage(point: {
    x: number;
    y: number;
}, options?: GatherOptions): (() => void) | null;
/**
 * What a lean makes the first time it is asked for, made ahead of it while nothing moves: the
 * field's context and program, the storage of its picture, and one picture of the page (which
 * also reads the page's fonts and icons for the first time). Nothing is put on the page: the
 * field is taken away again in the same task. A lean that begins later takes its own picture as
 * always: this one is thrown away. Nothing happens while a gather is on the page.
 */
export declare function warmLean(point: {
    x: number;
    y: number;
}, options?: GatherOptions): void;
export type PageLean = {
    /**
     * How far in the page is, and how soft the ring around the point is (0 to 1; as far as the page
     * is in, when left out). 1 is as far as a gather takes the page; up to 2 is further in still.
     */
    lean: (gather: number, haze?: number) => void;
    /**
     * The crest of the ripple, on its caller's clock: how far out of the point it is, as a share of
     * the field (0 to 1), and how strong (0: none; 1: a gather's own).
     */
    ripple: (along: number, strength: number) => void;
    /** The picture is not taken again from here on: the page under it is about to change. */
    still: () => void;
    /** The field is taken away at once. */
    end: () => void;
    /** The field itself, for a caller that has to place it among layers of its own (a view transition). */
    canvas: HTMLCanvasElement;
};
/**
 * The lean alone, for as long as its caller says and as far: for a page that waits on something
 * it was asked for, where the caller keeps the time (on the engine's frame, as this draws there).
 * No ripple follows it unless its caller runs one (`ripple`). It starts flat, and ends on a scroll
 * or a new size as a gather does.
 */
export declare function leanPage(point: {
    x: number;
    y: number;
}, options?: GatherOptions): PageLean | null;
