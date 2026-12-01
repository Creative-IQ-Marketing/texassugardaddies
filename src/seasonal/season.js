import { useState } from "react";

/*
 * Christmas season switch.
 *
 * index.html runs a tiny inline script before first paint that sets
 * <html data-season="xmas"> from Dec 1 to Jan 6 (America/Chicago).
 * Preview any time with ?season=xmas, turn it off with ?season=off
 * (both stick for the browser session). Everything seasonal reads this
 * one attribute, so the whole layer retires itself on Jan 7.
 */

export const isSeason = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.season === "xmas";

/** The app renders client-side from scratch, so the initial value is final. */
export const useSeason = () => useState(isSeason)[0];

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const played = {};

/**
 * True the first time a moment runs in this browser session, false after.
 * Cached per page load so React StrictMode's double effects agree.
 */
export function firstPlay(id) {
  if (id in played) return played[id];
  let first = true;
  try {
    const key = `tss-xmas-played:${id}`;
    first = !sessionStorage.getItem(key);
    sessionStorage.setItem(key, "1");
  } catch {
    /* storage blocked: play it */
  }
  played[id] = first;
  return first;
}

/** Small seeded random, so drawn shapes look the same on every visit. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
