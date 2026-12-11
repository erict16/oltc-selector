"use client";

import { useSyncExternalStore } from "react";
import { isNaming, type Naming } from "./domesticModel";

/**
 * Type names on the page: the language's (domestic in Chinese, export in the
 * others), unless the address says `?naming=domestic|export`. The DeepSeek
 * Harness panel sets it, so a panel in English still reads VCV, VCM, CHVT
 * unless the job is for export (2026-12-11 Eric). Read after hydration: the
 * static page is built without it.
 */
function read(): Naming | null {
  const n = new URLSearchParams(window.location.search).get("naming");
  return isNaming(n) ? n : null;
}

const never = () => () => {};

export function useTypeNaming(lang: string): Naming | string {
  return useSyncExternalStore(never, read, () => null) ?? lang;
}
