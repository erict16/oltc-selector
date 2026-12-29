import { useEffect, useState } from "react";

/** Built for a plugin panel: the DeepSeek Harness plugin or the MCP App panel. */
export const EMBED = process.env.NEXT_PUBLIC_EMBED === "1";
/** The MCP App panel, one offline HTML string: no header, its host draws one. */
export const NO_HEADER = EMBED && process.env.NEXT_PUBLIC_OFFLINE_PANEL === "1";

/**
 * In the Harness panel the address holds the job, the chat's language and the
 * Harness's scheme, so the links between the selector, the terms and the
 * privacy page carry it along. `hash` is the form on screen; a page without
 * one passes on the form it was opened with. Empty on the public site.
 */
export function usePanelAddress(hash?: string): string {
  const [at, setAt] = useState({ search: "", hash: "" });
  useEffect(() => {
    if (EMBED) setAt({ search: window.location.search, hash: window.location.hash });
  }, []);
  if (!EMBED) return "";
  return at.search + (hash == null ? at.hash : hash && `#${hash}`);
}
