"use client";

import { useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/formState";
import { postFormToParent } from "@/lib/frameMessage";
import { decodeForm, encodeForm, type Choice, type DecodedForm, type LinkFault } from "@/lib/formUrl";

/**
 * Where the public page keeps the job for a reload in the same tab. Count it
 * up when a row leaves the form: a job saved before would bring the row back
 * on every reload (2: 短路阻抗, 2026-12-31).
 */
const SAVED_KEY = "oltc-selector-form-2";

/** Latest encoded form hash, updated synchronously before the 300 ms debounce. */
let latestFormHash = "";
export function getLatestFormHash(): string {
  return latestFormHash;
}
export function setLatestFormHash(h: string) {
  latestFormHash = h.replace(/^#/, "");
}

/**
 * A plugin panel (the DSH sidebar, the MCP App frame) moves the page by its
 * hash and reads the form back from it, so there the form stays in the
 * address. The public page keeps a clean address (2026-12-20 Eric: 去掉后面
 * 这个尾缀): it still opens a link that carries a form (the AI plugins and the
 * Claude Code sidebar send one), then drops it from the address and keeps the
 * job in this tab's storage, so a reload opens the same job.
 */
function inFrame(): boolean {
  if (process.env.NEXT_PUBLIC_EMBED === "1") return true;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function clearAddress() {
  const { pathname, search } = window.location;
  try {
    window.history.replaceState(window.history.state, "", `${pathname}${search}`);
  } catch {
    /* a sandboxed page may refuse; the page works without it */
  }
}

/**
 * The hash is read after mount (the static page always paints the default
 * form, so hydration matches) and, in a frame, rewritten in place a moment
 * after the last change, without adding history entries.
 */
export function useFormUrl(
  form: FormState,
  line: string,
  pick: Choice | null,
  fault: LinkFault | null,
  restore: (d: DecodedForm) => void,
): () => string {
  const hash = encodeForm(form, line, pick, fault);
  latestFormHash = hash;
  const [ready, setReady] = useState(false);
  const restoreRef = useRef(restore);
  restoreRef.current = restore;

  useEffect(() => {
    const framed = inFrame();
    // "#main" (the skip link) and other anchors are not a form: leave it alone.
    const read = () => {
      if (!window.location.hash.includes("=")) return false;
      const decoded = decodeForm(window.location.hash);
      restoreRef.current(decoded);
      if (!framed) {
        // Persist before stripping the link. A repeated mount effect must
        // not restore the previous job over the one just opened.
        try {
          sessionStorage.setItem(SAVED_KEY, encodeForm(decoded.form, decoded.line, decoded.pick, decoded.fault));
        } catch {
          /* blocked storage */
        }
        clearAddress();
      }
      return true;
    };
    if (!read() && !framed) {
      let saved: string | null = null;
      try {
        saved = sessionStorage.getItem(SAVED_KEY);
      } catch {
        /* blocked storage */
      }
      if (saved) restoreRef.current(decodeForm(saved));
    }
    setReady(true);
    window.addEventListener("hashchange", read);
    const onExternalHash = (e: Event) => {
      const h = (e as CustomEvent<string>).detail;
      if (typeof h === "string" && (h === "" || h.includes("="))) {
        latestFormHash = h.replace(/^#/, "");
        restoreRef.current(decodeForm(h));
      }
    };
    window.addEventListener("oltc-selector:set-hash", onExternalHash);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("oltc-selector:set-hash", onExternalHash);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Saved at once: a reload right after a change still opens it.
    if (!inFrame()) {
      try {
        if (hash) sessionStorage.setItem(SAVED_KEY, hash);
        else sessionStorage.removeItem(SAVED_KEY);
      } catch {
        /* blocked storage */
      }
    }
    postFormToParent(hash);
    const id = setTimeout(() => {
      if (!inFrame()) return;
      if (window.location.hash.replace(/^#/, "") === hash) return;
      const { pathname, search } = window.location;
      try {
        window.history.replaceState(
          window.history.state,
          "",
          `${pathname}${search}${hash ? `#${hash}` : ""}`,
        );
      } catch {
        /* a sandboxed frame may refuse; the page works without it */
      }
    }, 300);
    return () => clearTimeout(id);
  }, [hash, ready]);

  /** The link to this form, as of now. */
  return () => {
    const { origin, pathname, search } = window.location;
    return `${origin}${pathname}${search}${hash ? `#${hash}` : ""}`;
  };
}
