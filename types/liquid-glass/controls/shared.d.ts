/** Per-component theme override; omit it to follow the page (data-theme="dark" or class="dark"). */
export type Theme = 'light' | 'dark';
export declare function useSyncedState<T>(value: T, onChange?: (value: T) => void): readonly [T, (next: T) => void];
export declare const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]";
export declare function useElementSize<T extends HTMLElement>(): readonly [import("react").RefObject<T | null>, {
    width: number;
    height: number;
}];
