import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("README selection rules", () => {
  const md = readFileSync(path.join(process.cwd(), "README.md"), "utf8");
  // 2026-12-02: the CLI docs moved to docs/cli.md (the npm page); the README links to npm.
  const cli = readFileSync(path.join(process.cwd(), "docs", "cli.md"), "utf8");

  it("states existence, ranking, and the npm link", () => {
    expect(md).toContain("CV2-500");
    expect(md).toContain("combined III-D");
    expect(md).toMatch(/WSL\s*\/\s*WDL existence is 2025-list row keys/);
    expect(md).toContain("Minimum-adequate");
    expect(md).toContain("npm i -g oltc-selector");
    expect(md).toContain("https://www.npmjs.com/package/oltc-selector");
    expect(md).toContain("price-list Y/D twins");
  });

  it("CLI docs name the off-circuit and structure flags", () => {
    expect(cli).toContain("npm i -g oltc-selector");
    expect(cli).toContain("--octc");
    expect(cli).toContain("--structure");
    expect(cli).toContain("--series");
  });
});
