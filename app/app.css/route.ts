/**
 * /app.css: the page stylesheet from app/styles, written out at build time
 * as one static file (app/layout.tsx links it with a content hash). Inline
 * in the head it was sent twice, once in the HTML and once in Next's page
 * data, so a file the browser caches across pages is lighter.
 */
import { appCss } from "../styles";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(appCss, { headers: { "content-type": "text/css; charset=utf-8" } });
}
