import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("README selection rules", () => {
  const md = readFileSync(path.join(process.cwd(), "README.md"), "utf8");

  it("states existence, ranking, and the npm link", () => {
    // 2026-12-13: the README was rewritten in plain words; the same rules stay.
    expect(md).toContain("No CV2-500");
    expect(md).toContain("Combined three-phase types are star point (Y)");
    expect(md).toContain("WSL / WDL types follow the brochure and catalogue list");
    expect(md).toContain("Smallest that covers it");
    expect(md).not.toContain("npx oltc-selector --");
    expect(md).toContain("https://www.npmjs.com/package/oltc-selector");
    expect(md).toContain("not from price-list rows");
  });

});
