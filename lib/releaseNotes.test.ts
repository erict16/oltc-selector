import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";
import { LANG_OPTIONS } from "./i18n";
import { RELEASES, RELEASE_META } from "./releaseNotes";

/** The page: SelectorApp plus the parts it was split into (2026-11-13). */
function selectorSource(): string {
  const dir = resolve(__dirname, "../components/selector");
  return [
    resolve(__dirname, "../components/SelectorApp.tsx"),
    ...readdirSync(dir).sort().map((f) => resolve(dir, f)),
  ]
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
}

describe("release notes", () => {
  it("starts with the app version and keeps zh items as full sentences", () => {
    const zh = RELEASES.zh;
    expect(zh.length).toBeGreaterThanOrEqual(2);
    expect(zh[0].version).toBe(APP_VERSION);
    for (const rel of zh) {
      expect(rel.groups.length).toBeGreaterThan(0);
      for (const g of rel.groups) {
        for (const line of g.items) {
          expect(line.endsWith("。")).toBe(true);
          expect(line.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it("keeps the same versions, groups, and item counts in every language", () => {
    const zh = RELEASES.zh;
    for (const { id } of LANG_OPTIONS) {
      const other = RELEASES[id];
      expect(other.map((r) => r.version)).toEqual(zh.map((r) => r.version));
      expect(other.map((r) => r.date)).toEqual(zh.map((r) => r.date));
      for (let i = 0; i < zh.length; i++) {
        expect(other[i].groups.map((g) => g.kind)).toEqual(
          zh[i].groups.map((g) => g.kind),
        );
        for (let j = 0; j < zh[i].groups.length; j++) {
          expect(other[i].groups[j].items).toHaveLength(
            zh[i].groups[j].items.length,
          );
        }
      }
    }
  });

  it("gives every release a title, and every screenshot a real file", () => {
    for (const { id } of LANG_OPTIONS) {
      for (const rel of RELEASES[id]) {
        expect(rel.title.trim().length, `${id} v${rel.version}`).toBeGreaterThan(2);
      }
    }
    const versions = new Set(RELEASES.zh.map((r) => r.version));
    for (const [v, meta] of Object.entries(RELEASE_META)) {
      expect(versions.has(v), v).toBe(true);
      if (meta.day) expect(meta.day.slice(0, 7), v).toBe(RELEASES.zh.find((r) => r.version === v)?.date);
      if (meta.image) expect(existsSync(resolve(__dirname, "../public", `.${meta.image}`)), v).toBe(true);
    }
  });

  it("does not advertise a step-voltage menu — first paint uses tap %", () => {
    const banned = [
      /级电压菜单/,
      /step voltage menu/i,
      /Menu điện áp cấp/,
      /menú de tensión de paso/i,
      /kademe gerilimi menü/i,
      /меню ступенчатого напряжения/i,
    ];
    for (const { id } of LANG_OPTIONS) {
      for (const rel of RELEASES[id]) {
        for (const g of rel.groups) {
          for (const line of g.items) {
            for (const re of banned) {
              expect(line, `${id} v${rel.version}`).not.toMatch(re);
            }
          }
        }
      }
    }
  });

  it("every item of the newest release opens with a lead the page sets bolder", () => {
    for (const { id } of LANG_OPTIONS) {
      for (const line of RELEASES[id][0]!.groups.flatMap((g) => g.items)) {
        expect(line.replace(/^#\d+ /, "")).toMatch(id === "zh" ? /^[^：]{1,14}：/ : /^(?:(?! — ).){1,38} — /);
      }
    }
  });

  it("links a note to the same issue in every language", () => {
    const issues = (id: (typeof LANG_OPTIONS)[number]["id"]) =>
      RELEASES[id].map((r) => r.groups.map((g) => g.items.map((line) => /^#(\d+) /.exec(line)?.[1] ?? "")));
    for (const { id } of LANG_OPTIONS) expect(issues(id), id).toEqual(issues("zh"));
    const at363 = RELEASES.zh.findIndex((r) => r.version === "3.6.3");
    expect(issues("zh")[at363]!.flat().filter(Boolean)).toEqual(expect.arrayContaining(["165", "167", "168"]));
    for (const { id } of LANG_OPTIONS) {
      for (const line of RELEASES[id].flatMap((r) => r.groups.flatMap((g) => g.items))) {
        expect(line).not.toMatch(/^#(?!\d+ \S)/);
      }
    }
  });

  it("keeps the Ust volt picker behind ustV == null in SelectorApp", () => {
    const src = selectorSource();
    expect(src).toContain('const stepLabel = t(lang, "stepPercent")');
    expect(src).toMatch(/ustV == null && \(sel\.sized \|\| sel\.emptyKey === "needInput"\) \? choice\("ust", t\(lang, "ust"\)/);
  });

  it("prints 综合保险 on the insurance row, not only on the primary card", () => {
    const src = selectorSource();
    expect(src).toContain("insuranceModel");
    // 2026-11-17: a row carries 安全选项 when it has margin on every load,
    // so the swapped-out first type is tagged too.
    expect(src).toMatch(/roomy\.has\(r\.model\)[\s\S]{0,2000}"allRound"/);
  });
});
