import type { GlassTokens } from './glass/tokens';
import { type Theme } from './shared';
export type CheckboxProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Colour of the box while checked: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
    color?: string;
    shape?: 'rounded' | 'circle';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    /** Submits with the form around it under this name while checked. */
    name?: string;
    /** Lens swell while pressed. */
    swell?: number;
};
/** Shared by Checkbox and RadioGroup: a glass cap over a recessed box whose mark draws beneath it. */
export declare function useGlassCap({ box, radius, on, pressed, swell, color, drawMark, }: {
    box: number;
    radius: number;
    on: boolean;
    pressed: () => boolean;
    swell: number;
    color?: string;
    drawMark: (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void;
}): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export declare function Checkbox({ checked, onChange, label, description, theme, color, shape, size, disabled, name, swell, }: CheckboxProps): import("react").JSX.Element;
export default Checkbox;
