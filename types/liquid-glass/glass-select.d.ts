import type { ReactNode } from 'react';
import type { GlassTempo } from './engine';
export type GlassSelectOption = {
    value: string;
    label: ReactNode;
    disabled?: boolean;
};
export type GlassSelectProps = {
    label: ReactNode;
    options: GlassSelectOption[];
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    disabled?: boolean;
    name?: string;
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    className?: string;
};
export declare function GlassSelect({ label, options, value, defaultValue, onValueChange, placeholder, disabled, name, tempo, className }: GlassSelectProps): import("react").JSX.Element;
export default GlassSelect;
