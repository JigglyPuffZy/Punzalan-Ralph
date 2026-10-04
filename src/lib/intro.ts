import { useSyncExternalStore } from "react";

/**
 * Tiny global flag: has the splash screen finished?
 * React components read it with `useIntroDone()`; the three.js loop reads `isIntroDone()`.
 */
let done = false;
const listeners = new Set<() => void>();

export function isIntroDone() {
  return done;
}

export function markIntroDone() {
  if (done) return;
  done = true;
  listeners.forEach((l) => l());
}

export function useIntroDone() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => done,
    () => done,
  );
}

const SEEN_KEY = "rp-intro-seen";

/** First visit in this browser session gets the full intro; later reloads get a short one. */
export function introMode(): "full" | "short" | "none" {
  if (typeof window === "undefined") return "none";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "short";
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return "short";
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage blocked — just show the full intro */
  }
  return "full";
}
