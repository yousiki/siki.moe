export declare const iconNames: readonly ['sun', 'moon', 'plus', 'minus', 'check', 'close', 'search', 'arrow-right', 'chevron-down', 'settings', 'bell', 'volume', 'sparkle'];
export type IconName = (typeof iconNames)[number];
export declare const iconShapes: Record<IconName, {
    paths: string[];
    circles?: [number, number, number][];
}>;
export type IconProps = {
    name?: IconName;
    size?: number;
    strokeWidth?: number;
    className?: string;
};
export declare function Icon({ name, size, strokeWidth, className }: IconProps): import("react").JSX.Element;
export default Icon;
