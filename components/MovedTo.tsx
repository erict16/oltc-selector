"use client";

import { useEffect } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** An old address that forwards to its new page, keeping ?query and #hash.
 *  Published plugins and npm packages still link to /dsh/ and /mcp/, so these
 *  stay (2026-12-15). The meta refresh covers a browser without JavaScript. */
export function MovedTo({ path }: { path: string }) {
  const to = `${BASE}${path}`;
  useEffect(() => {
    window.location.replace(to + window.location.search + window.location.hash);
  }, [to]);
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <link rel="canonical" href={to} />
      <p style={{ padding: "2rem", textAlign: "center" }}>
        <a href={to}>{to}</a>
      </p>
    </>
  );
}
