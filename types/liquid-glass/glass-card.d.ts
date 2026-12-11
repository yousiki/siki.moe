import { type HTMLAttributes, type ReactNode } from 'react';
import { type GlassMaterial, type GlassOptics } from './glass-layer';
export type GlassCardProps = {
    children?: ReactNode;
    /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the backdrop (0–1). Default: 0.85 of white on a light page, 0.62 of a dark grey on a dark one; yours applies to both. */
    tint?: number;
    /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3). `0` shows it sharp. */
    blur?: number;
    /** Repaint the backdrop every frame, for content that moves behind the card. It then draws while on screen. */
    live?: boolean;
    /** Fine-tuning of the glass: tint colour, a rim line, frost mix, bend, light and shadow. Merged over the card's own. */
    optics?: GlassOptics;
    className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>;
export declare function GlassCard({ children, material, tint, blur, live, optics, className, style, ...rest }: GlassCardProps): import("react").JSX.Element;
export default GlassCard;
