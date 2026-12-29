import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

/** The page as each build draws it. */
async function page(env: Record<string, string>): Promise<string> {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  const { SelectorApp } = await import("@/components/SelectorApp");
  return renderToStaticMarkup(createElement(SelectorApp));
}

afterEach(() => vi.unstubAllEnvs());

describe("header and footer by build", () => {
  it("the DeepSeek Harness panel has both, without the pages its copy leaves out", async () => {
    const html = await page({ NEXT_PUBLIC_EMBED: "1", NEXT_PUBLIC_OFFLINE_PANEL: "" });
    expect(html).toContain('class="topbar ');
    expect(html).toContain("theme-btn");
    expect(html).toContain('class="page-foot"');
    expect(html).toContain('href="/terms');
    expect(html).not.toMatch(/href="\/(changelog|plugin)/);
  });
  it("the MCP App panel has no header: its host draws one", async () => {
    const html = await page({ NEXT_PUBLIC_EMBED: "1", NEXT_PUBLIC_OFFLINE_PANEL: "1" });
    expect(html).not.toContain('class="topbar ');
    expect(html).toContain("no-header");
  });
  it("the public page links every page", async () => {
    const html = await page({ NEXT_PUBLIC_EMBED: "", NEXT_PUBLIC_OFFLINE_PANEL: "" });
    expect(html).toContain('href="/changelog');
    expect(html).toContain('href="/plugin');
  });
});
