export type GlassLensProps = {
    /** The selected value (any change slides the lens). `null` = nothing selected. */
    value: string | number | null;
    /** Drag axis. Omit to follow `aria-orientation` / `data-orientation` on the container, or the options' layout. */
    orientation?: 'horizontal' | 'vertical';
    disabled?: boolean;
};
export declare function GlassLens({ value, orientation, disabled }: GlassLensProps): import("react").JSX.Element;
export default GlassLens;
