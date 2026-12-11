/**
 * The page inside the DeepSeek Harness panel tells the panel its form with
 * window.postMessage({ source: FORM_MESSAGE, hash }), on load and on every
 * change, so "Send to chat" sends what the user sees even when the page is on
 * another origin. A form is not private: it is the link the page shows.
 */
export const FORM_MESSAGE = "oltc-selector:form";

/** Tell the embedding panel the form, when there is one. */
export function postFormToParent(hash: string): void {
  if (typeof window === "undefined" || window.parent === window) return;
  try {
    window.parent.postMessage({ source: FORM_MESSAGE, hash }, "*");
  } catch {
    /* a detached frame: nothing to tell */
  }
}
