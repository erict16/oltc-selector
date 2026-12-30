import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findLeak } from "../scripts/leakPatterns";

// The repo is public: no maker's name, document number, order or sales figure
// in any tracked file, notes and tests included (2026-12-30 Eric).
const BINARY = /\.(png|jpe?g|webp|gif|ico|mp4|woff2?|zip|pdf)$/i;

describe("nothing private in the repository", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((f) => f && !BINARY.test(f) && existsSync(f));

  it("scans a real set of files", () => {
    expect(files.length).toBeGreaterThan(200);
    for (const f of ["CHANGELOG.md", "AGENTS.md", "docs/catalog/catalog-source.md", "lib/engine.ts"]) expect(files).toContain(f);
  });

  it("finds no hits", () => {
    const hits = files.flatMap((f) => {
      const leak = findLeak(f) ?? findLeak(readFileSync(f, "utf8"));
      return leak ? [`${f}: ${leak}`] : [];
    });
    expect(hits).toEqual([]);
  });

  it("knows each kind when it sees one", () => {
    const join = (...p: string[]) => p.join("");
    for (const s of [
      join("Hua", "ming"), join("\u534e", "\u660e"), join("H", "M0.154.999"), join("E", "-CM2990001"), join("E", "-V990001-003"),
      join("P", "O99-123"), join("999", "-9999P01"), join("9 of 10 ", "orders"), join("99 ", "sold rows"), join("2025 ", "sales"),
      join("grade C, a", "s sold"), join("\u5df2", "\u552e\u8ba2\u5355"), join("C:\\Us", "ers\\name"), join("/Us", "ers/name"),
    ]) expect(findLeak(s), s).not.toBeNull();
    for (const s of ["E-mail 123456", "CM2III-500Y/72.5B-10193W", "WDGIV-800/40.5-5x5A", "3 of 5 positions", "in the order"]) expect(findLeak(s), s).toBeNull();
  });
});
