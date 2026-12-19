import type { ReactNode } from 'react';
export type GlassTabOption<T extends string> = {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
    'aria-label'?: string;
};
export type GlassTabsProps<T extends string> = {
    options: readonly GlassTabOption<T>[];
    value: T | null;
    onValueChange: (value: T) => void;
    'aria-label': string;
    /** Side by side (default) or stacked. */
    orientation?: 'horizontal' | 'vertical';
    /** Submits the selected value under this name with the form around it. */
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    /** Classes of the selected (resting) pill; its background colour is the lens colour. */
    highlightClassName?: string;
    className?: string;
};
export declare function GlassTabs<T extends string>({ options, value, onValueChange, orientation, name, size, highlightClassName, className, ...aria }: GlassTabsProps<T>): import("react").JSX.Element;
export default GlassTabs;
