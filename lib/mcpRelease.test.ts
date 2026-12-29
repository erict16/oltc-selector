import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assetNames, completeAssets, fallbackAssets } from "./downloadAssets";
import { LANG_OPTIONS } from "./i18n";
import { mcpGuide } from "./i18nMcp";
import { dshGuide } from "./i18nDsh";
import { DOWNLOAD_VERSION, DSH_FILE, MCP_FILES, MCP_IMAGE, mcpFileUrl } from "./mcpRelease";

const root = process.cwd();

describe("MCP page and release", () => {
  it("skips draft, partial and empty releases and keeps one version for every file", () => {
    const release = (v: string) => ({
      tag_name: "v" + v,
      assets: Object.values(assetNames(v)).map(name => ({ name, size: 123, state: "uploaded" })),
    });
    const partial = release("4.1.0");
    partial.assets.pop();
    const empty = release("4.0.9");
    empty.assets[0].size = 0;
    const pending = release("4.0.8");
    pending.assets[1].state = "starter";
    const skipped = [{ ...release("4.2.0"), draft: true }, partial, empty, pending];
    expect(completeAssets(skipped)).toEqual(fallbackAssets);
    expect(completeAssets([...skipped, release("4.0.7")])).toEqual({ version: "4.0.7", js: 123, zip: 123 });
    expect(DSH_FILE).toBe(`oltc-selector-dsh-${DOWNLOAD_VERSION}.zip`);
  });

  // The page links to files the release workflow makes: same names.
  it("links to the files the release workflow uploads", () => {
    const yml = readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8");
    const asWorkflow = (name: string) => name.replaceAll(DOWNLOAD_VERSION, "$V").replace("amd64", "$ARCH").replace("arm64", "$ARCH");
    expect(yml).toContain(asWorkflow(MCP_FILES.js));
    expect(yml).toContain(asWorkflow(MCP_FILES.amd64));
    expect(asWorkflow(MCP_FILES.arm64)).toBe(asWorkflow(MCP_FILES.amd64));
    expect(yml).not.toContain("SHA256SUMS");
    expect(yml).toContain(MCP_IMAGE.replace(DOWNLOAD_VERSION, "$V"));
    expect(yml).toMatch(/for ARCH in amd64 arm64; do/);
    expect(mcpFileUrl(MCP_FILES.js)).toBe(
      `https://github.com/erict16/oltc-selector/releases/download/v${DOWNLOAD_VERSION}/oltc-mcp-${DOWNLOAD_VERSION}.js`,
    );
  });

  it("has the page in every language", () => {
    const en = mcpGuide("en");
    for (const { id } of LANG_OPTIONS) {
      const c = mcpGuide(id);
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(c[k].length, `${id} ${k}`).toBeGreaterThan(1);
      }
      expect(Object.values(c).join("\n"), id).not.toMatch(/[–—]/);
    }
    expect(mcpGuide("zh").serverT).not.toBe(en.serverT);
  });

  it("uploads the DeepSeek Harness plugin under the name the page links to", () => {
    const yml = readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8");
    expect(yml).toContain("npm run pack:dsh");
    expect(yml).toContain(`pack-dsh/${DSH_FILE.replace(DOWNLOAD_VERSION, "$V")}`);
    const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
    expect(pkg.scripts["pack:dsh"]).toContain("scripts/pack-dsh.ts");
    const pack = readFileSync(path.join(root, "scripts", "pack-dsh.ts"), "utf8");
    expect(pack).toContain('OLTC_EMBED: "1"');
    expect(pack).toContain("oltc-selector-dsh-${version}.zip");
    // No zip leaves the pack untried (#181: 3.6.2 failed on every selection).
    expect(pack.indexOf('"scripts/dsh-smoke.ts", zip')).toBeGreaterThan(pack.indexOf('"zip", ["-qr"'));
  });

  it("has the plugin page in every language", () => {
    const en = dshGuide("en");
    for (const { id } of LANG_OPTIONS) {
      const c = dshGuide(id);
      for (const k of Object.keys(en) as (keyof typeof en)[]) {
        expect(c[k].length, `${id} ${k}`).toBeGreaterThan(1);
      }
      expect(Object.values(c).join("\n"), id).not.toMatch(/[–—]/);
    }
    expect(dshGuide("zh").title).not.toBe(en.title);
  });
});
