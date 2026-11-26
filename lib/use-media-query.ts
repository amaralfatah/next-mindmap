"use client";

import { useSyncExternalStore } from "react";

const COARSE_QUERY = "(pointer: coarse)";

/** Subscribes to a CSS media query safely across SSR and live viewport/input changes. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

/** True when the primary input is touch / coarse pointer. */
export function useCoarsePointer(): boolean {
  return useMediaQuery(COARSE_QUERY);
}
