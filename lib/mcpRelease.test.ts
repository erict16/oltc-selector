import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";
import { LANG_OPTIONS } from "./i18n";
import { mcpGuide } from "./i18nMcp";
import { MCP_FILES, MCP_IMAGE, mcpFileUrl } from "./mcpRelease";

const root = process.cwd();

describe("MCP page and release", () => {
  // The page links to files the release workflow makes: same names.
  it("links to the files the release workflow uploads", () => {
    const yml = readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8");
    const asWorkflow = (name: string) => name.replaceAll(APP_VERSION, "$V").replace("amd64", "$ARCH").replace("arm64", "$ARCH");
    expect(yml).toContain(asWorkflow(MCP_FILES.js));
    expect(yml).toContain(asWorkflow(MCP_FILES.amd64));
    expect(asWorkflow(MCP_FILES.arm64)).toBe(asWorkflow(MCP_FILES.amd64));
    expect(yml).toContain(MCP_FILES.sums);
    expect(yml).toContain(MCP_IMAGE.replace(APP_VERSION, "$V"));
    expect(yml).toMatch(/for ARCH in amd64 arm64/);
    expect(mcpFileUrl(MCP_FILES.js)).toBe(
      `https://github.com/erict16/oltc-selector/releases/download/v${APP_VERSION}/oltc-mcp-${APP_VERSION}.js`,
    );
  });

  it("has the page in every language, the type slot in the reply", () => {
    const en = mcpGuide("en");
    for (const { id } of LANG_OPTIONS) {
      const c = mcpGuide(id);
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(c[k].length, `${id} ${k}`).toBeGreaterThan(1);
      }
      expect(c.replyNote.split("{type}").length, id).toBe(2);
      expect(Object.values(c).join("\n"), id).not.toMatch(/[–—]/);
    }
    expect(mcpGuide("zh").title).not.toBe(en.title);
  });
});
