import type { GlassViewSpec, GlassViewStats } from './runtime';
/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 */
export declare function useGlassCanvas(spec: GlassViewSpec): {
    canvasRef: import("react").RefObject<HTMLCanvasElement | null>;
    invalidate: () => void | undefined;
    stats: () => GlassViewStats;
};
