import { type Theme } from './shared';
export type SwitchProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Colour of the track while on: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    size?: 'sm' | 'md' | 'lg';
    labelSide?: 'left' | 'right';
    disabled?: boolean;
    /** Submits with the form around it under this name while on. */
    name?: string;
    /** Pressed lens size relative to the resting knob. */
    lensScale?: number;
    refraction?: number;
    knobBounce?: number;
};
export declare function Switch({ checked, onChange, label, description, theme, color, size, labelSide, disabled, name, lensScale, refraction, knobBounce, }: SwitchProps): import("react").JSX.Element;
export default Switch;
