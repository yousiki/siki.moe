import { type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import type { GlassTempo } from './engine';
import { type GlassMaterial } from './glass-layer';
export type GlassButtonGroupSize = 'sm' | 'md' | 'lg';
export type GlassButtonGroupOrientation = 'horizontal' | 'vertical';
export type GlassButtonGroupProps = {
    children?: ReactNode;
    /** Side by side (default) or stacked. */
    orientation?: GlassButtonGroupOrientation;
    /** Height of a horizontal group: 32, 40 or 48 px. Its items follow. */
    size?: GlassButtonGroupSize;
    /** Glass look. Default `tinted`: white, or the colour of your own `bg-*` class. `clear` bends the page behind it. */
    material?: GlassMaterial;
    /** Clear glass: how much tint covers the backdrop (0–1). */
    tint?: number;
    /** Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop. */
    disabled?: boolean;
    /** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
    loop?: boolean;
    /** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. Set on the outermost group. */
    tempo?: GlassTempo;
    className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>;
export type GlassButtonGroupItemProps = {
    children?: ReactNode;
    /** Render the item on the single child element (a router `<Link>`, a menu trigger) instead of a `<button>`. */
    asChild?: boolean;
    /**
     * The item's word, for an item that is an icon: under the pointer or with the keyboard's focus
     * on it the word comes in beside the icon, and goes again after; under a finger it stays a
     * moment. It is the item's `aria-label` too, unless you give one. `--glass-open: 1` on the
     * item keeps the word shown: `className="sm:[--glass-open:1]"` is a label where there is room
     * and an icon that shows its word where there is not. Not with `asChild`.
     */
    reveal?: string;
    className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;
export declare function GlassButtonGroup({ children, orientation, size, material, tint, disabled, loop, tempo, className, ...rest }: GlassButtonGroupProps): import("react").JSX.Element;
/** One action of the group: a plain button that lies in the group's glass. */
export declare function GlassButtonGroupItem({ children, asChild, reveal, className, type, ...rest }: GlassButtonGroupItemProps): import("react").JSX.Element;
/** A hairline between two items. It turns with the group. */
export declare function GlassButtonGroupSeparator({ className }: {
    className?: string;
}): import("react").JSX.Element;
/** Text that is not a button: a unit, a count, a label for the items next to it. */
export declare function GlassButtonGroupText({ children, className, ...rest }: {
    children?: ReactNode;
    className?: string;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'className'>): import("react").JSX.Element;
export default GlassButtonGroup;
