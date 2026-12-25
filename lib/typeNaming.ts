"use client";

import { useSyncExternalStore } from "react";
import { isNaming, type Naming } from "./domesticModel";

/**
 * Type names on the page: the language's (domestic in Chinese, export in the
 * others), unless the address says `?naming=domestic|export` or an embedded
 * host overrides it via `setTypeNaming`. Read after hydration: the static page
 * is built without it.
 */
let overrideNaming: Naming | null = null;
const listeners = new Set<() => void>();

export function setTypeNaming(n: Naming | null) {
  if (overrideNaming === n) return;
  overrideNaming = n;
  listeners.forEach((fn) => fn());
}

function read(): Naming | null {
  if (overrideNaming) return overrideNaming;
  const n = new URLSearchParams(window.location.search).get("naming");
  return isNaming(n) ? n : null;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useTypeNaming(lang: string): Naming | string {
  return useSyncExternalStore(subscribe, read, () => null) ?? lang;
}
