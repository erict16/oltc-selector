/**
 * Cuts the art styles' typefaces (app/styles/looks.ts) down to the characters
 * the pages use: 2 to 25 MB each as published, 3 to 270 KB here. Run it when
 * lib/looks.test.ts says a new character is missing: npm run gen:looks
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
// @ts-expect-error -- the package ships no types
import subsetFont from "subset-font";
import { lookChars } from "../lib/lookChars";

const root = path.resolve(import.meta.dirname, "..");
const google = "https://raw.githubusercontent.com/google/fonts/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl";
const pixel = "https://cdn.jsdelivr.net/npm/@fontsource/fusion-pixel-12px-proportional-sc@6.0.1/files/fusion-pixel-12px-proportional-sc";
const all = lookChars(root);
/** The brush face draws titles only. */
const titles = ["lib/i18n.ts", "lib/i18nTransformer.ts"].map((f) => readFileSync(path.join(root, f), "utf8")).join("");

const FACES: Array<[file: string, source: string, chars: string]> = [
  ["wenkai", "https://github.com/lxgw/LxgwWenKai/releases/download/v1.530/LXGWWenKai-Medium.ttf", all],
  ["mashan", `${google}/mashanzheng/MaShanZheng-Regular.ttf`, [...new Set(titles)].join("")],
  ["dm-sans", `${google}/dmsans/DMSans%5Bopsz,wght%5D.ttf`, all],
  ["pixel", `${pixel}-extra-400-normal.woff2`, all],
  ["pixel-latin", `${pixel}-latin-400-normal.woff2`, all],
];

await Promise.all(FACES.map(async ([file, source, chars]) => {
  const res = await fetch(source);
  if (!res.ok) throw new Error(`${file}: ${res.status} ${source}`);
  const out = await subsetFont(Buffer.from(await res.arrayBuffer()), chars, { targetFormat: "woff2" });
  writeFileSync(path.join(root, "public/looks", `${file}.woff2`), out);
  console.log(file, `${Math.round(out.length / 1024)} KB`);
}));
writeFileSync(path.join(root, "public/looks/chars.txt"), all);
