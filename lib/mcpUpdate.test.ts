import { afterEach, describe, expect, it } from "vitest";
import { APP_VERSION } from "./appVersion";
import { runCli } from "./cli";
import { explainType, runSelect } from "./mcp";
import { isNewer, mcpUpdateCheckEnabled, setLatestSeenForTest, startMcpUpdateCheck, updateField } from "./mcpUpdate";

const bump = (v: string) => v.replace(/(\d+)$/, (n) => String(Number(n) + 1));
const DUTY = { mva: 50, kv: 220, tap: "neutral" as const, reg: "W" as const, pm: 8, step_pct: 1.5 };

afterEach(() => setLatestSeenForTest(null));

describe("MCP update notice (#114)", () => {
  it("compares x.y.z numerically and ignores junk", () => {
    expect(isNewer("2.2.0", "2.1.0")).toBe(true);
    expect(isNewer("2.10.0", "2.9.9")).toBe(true);
    expect(isNewer("2.1.0", "2.1.0")).toBe(false);
    expect(isNewer("2.0.9", "2.1.0")).toBe(false);
    expect(isNewer("3.0.0-beta.1", "2.1.0")).toBe(false);
  });

  it("accepts --no-update-check as a flag", () => {
    let out = "";
    const code = runCli(["--iu", "350", "--um", "40.5", "--no-update-check", "--naming", "export"], {
      stdout: (s) => (out += s),
      stderr: () => {},
    });
    expect(code).toBe(0);
    expect(out.split("\n")[0]).toMatch(/^CV2III-350Y\/40\.5-/);
  });

  it("no field when nothing newer is known", () => {
    expect(runSelect(DUTY).update).toBeUndefined();
    setLatestSeenForTest(APP_VERSION);
    expect(updateField(APP_VERSION)).toEqual({});
  });
  it("select and explain carry it when a newer release is out", () => {
    setLatestSeenForTest(bump(APP_VERSION));
    const u = runSelect(DUTY).update as Record<string, unknown>;
    expect(u).toMatchObject({ available: true, current: APP_VERSION, latest: bump(APP_VERSION) });
    expect(explainType("CM2III-500Y/72.5B-10193W").update).toBeTruthy();
    // The type itself does not change.
    expect(runSelect(DUTY).model).toBe("VCMIII-500Y/72.5B-10193W");
  });
  it("turns off with the usual variables", () => {
    for (const k of ["OLTC_NO_UPDATE_CHECK", "NO_UPDATE_NOTIFIER", "CI"]) {
      expect(mcpUpdateCheckEnabled({ [k]: "1" })).toBe(false);
    }
    let asked = 0;
    startMcpUpdateCheck({ env: { OLTC_NO_UPDATE_CHECK: "1" }, fetchLatest: async () => (asked++, "9.9.9") })();
    expect(asked).toBe(0);
  });
  it("a failing or hanging registry leaves no field and does not throw", async () => {
    const stop = startMcpUpdateCheck({ env: {}, fetchLatest: async () => Promise.reject(new Error("offline")) });
    const stop2 = startMcpUpdateCheck({ env: {}, fetchLatest: () => new Promise(() => {}) });
    await new Promise((r) => setTimeout(r, 5));
    expect(runSelect(DUTY).update).toBeUndefined();
    stop();
    stop2();
  });
  it("remembers a newer answer", async () => {
    const stop = startMcpUpdateCheck({ env: {}, fetchLatest: async () => bump(APP_VERSION) });
    await new Promise((r) => setTimeout(r, 5));
    expect(updateField(APP_VERSION)).toHaveProperty("update.latest", bump(APP_VERSION));
    stop();
  });
});
