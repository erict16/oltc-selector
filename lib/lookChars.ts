import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** The characters the art styles' typefaces are cut to: every one the source of the pages holds. */
export function lookChars(root: string): string {
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const p = path.join(dir, f.name);
    return f.isDirectory() ? walk(p) : /\.tsx?$/.test(f.name) && !/\.test\./.test(f.name) ? [p] : [];
  });
  const seen = new Set(["lib", "components"].flatMap((d) => walk(path.join(root, d))).flatMap((p) => [...readFileSync(p, "utf8")]));
  return [...seen].filter((c) => c >= " ").sort().join("");
}
