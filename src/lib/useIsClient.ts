'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False during SSR and the first client render, true after hydration.
 * Used instead of a `setState` inside an effect to gate browser-only UI.
 */
export function useIsClient(): boolean {
    return useSyncExternalStore(subscribe, () => true, () => false);
}
