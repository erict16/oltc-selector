import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, afterAll, it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { createOltcServer, selectArgv, type SelectArgs } from "./mcp";
import { runCli } from "./cli";
import { decodeForm } from "./formUrl";
import { formSelectInput } from "./formState";
import { selectOltc } from "./engine";

const client = new Client({ name: "boundary-check", version: "1" });
const log: object[] = [];
beforeAll(async () => {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createOltcServer().connect(b);
  await client.connect(a);
});
afterAll(async () => {
  await client.close();
  expect(log).toHaveLength(390);
  if (process.env.OLTC_AUDIT)
    writeFileSync(process.env.OLTC_AUDIT, JSON.stringify(log, null, 2));
});
async function call(name: string, args: Record<string, unknown>) {
  const out = await client.callTool({ name, arguments: args });
  return out.structuredContent as {
    ok: boolean;
    exists?: boolean;
    modelExport?: string;
    web?: string;
    errors?: string[];
    resolved?: {
      throughCurrentA: number;
      stepVoltageV: number;
      connection: string;
    };
  };
}
let id = 0;
function check(
  group: string,
  args: SelectArgs | { type: string },
  expected: string,
  judge: (r: Awaited<ReturnType<typeof call>>) => boolean | Promise<boolean>,
) {
  const n = ++id;
  it(n + " " + group + " " + expected, async () => {
    const r = await call(
      "type" in args ? "explain_type" : "select_tap_changer",
      args,
    );
    const pass = await judge(r);
    log.push({
      n,
      group,
      args,
      expected,
      actual: r.exists ?? r.modelExport ?? r.errors?.[0],
      resolved: r.resolved,
      comparison: Reflect.get(r, "comparison"),
      pass,
    });
    expect(pass, JSON.stringify(log.at(-1))).toBe(true);
  });
}
// Each suffix is valid on a reference family. The fault belongs to the prefix.
for (const code of [
  "10193W",
  "10191W",
  "10193G",
  "10191G",
  "12233W",
  "12231W",
  "12233G",
  "12231G",
  "10090",
]) {
  for (const prefix of [
    "CM2III-500D/72.5B",
    "CV2II-350/72.5",
    "CV2III-500Y/72.5",
    "CM2I-500Y/72.5B",
    "CM2III-500Y/72.5BB",
    "CV2III-350Y/72.5B",
    "SHZVGIII-1300D/126C",
    "SDZVI-1200/126C",
    "CM2III-500Y/73B",
    "CV2III-350Y/72.51",
  ]) {
    check(
      "invalid",
      { type: prefix + "-" + code },
      "exists=false",
      (r) => r.ok && r.exists === false,
    );
  }
}
for (const badType of [
  "CZI-500/40.5-99",
  "CZI-500/40.5-1",
  "CZI-500/40.5-10190",
  "CZIII-500Y/40.5-9",
  "HWDKI-1500/40.5-99",
  "HWDKI-1500/40.5-0",
  "HWDKI-1500/40.5-10190",
  "HWDKI-1500/126-17",
  "CVTIII-160D/12-0912",
  "WSLIV-600Y/72.5-18x18E",
]) {
  check(
    "invalid",
    { type: badType },
    "exists=false",
    (r) => r.ok && r.exists === false,
  );
}
const cv: SelectArgs = {
  iu: 300,
  um: 72.5,
  conn: "Y",
  pm: 8,
  ust: 800,
  medium: "vacuum",
  structure: "compound",
  k: 1,
};
const cage: SelectArgs = {
  octc: true,
  structure: "cage",
  series: "IV",
  iu: 600,
  um: 72.5,
  conn: "Y",
  pos: 5,
};
function edge(
  key: string,
  limit: number,
  patch: SelectArgs = {},
  re = /^CV2III-350Y\/72\.5-/,
  base = cv,
) {
  for (const delta of [-1, -0.51, -0.1, -0.01, 0, 0.001, 0.01, 0.1, 0.5, 1]) {
    const args = {
      ...base,
      ...patch,
      [key]: Number((limit + delta).toFixed(5)),
    };
    check(
      "boundary",
      args,
      key +
        " " +
        limit +
        " " +
        (delta <= 0 ? "retain " : "exclude ") +
        re.source,
      (r) =>
        (r.ok && re.test(r.modelExport ?? "")) === (delta <= 0) &&
        (r.ok || !!r.errors?.length),
    );
  }
}
edge("iu", 350);
edge("iu", 600, {}, /^CV2III-600Y\//);
edge("ust", 2000, { iu: 200 });
edge("ust", 1600, { iu: 500 }, /^CV2III-600Y\//); // 800 kVA
edge("ust", 2000, { iu: 400 }, /^CV2III-600Y\//);
edge("iu", 500, { ust: 1600 }, /^CV2III-600Y\//);
edge("iu", 400, { ust: 2000 }, /^CV2III-600Y\//);
for (const [key, limit] of Object.entries({
  across_li: 200,
  across_ac: 50,
  b_li: 200,
  b_ac: 60,
  c1_li: 400,
  c1_ac: 100,
  c2_li: 200,
  c2_ac: 85,
  earth_li: 350,
  earth_ac: 140,
}))
  edge(key, limit, key.startsWith("c") ? { reg: "G" } : {});
for (const [key, limit] of Object.entries({
  b_li: 170,
  earth_li: 325,
  earth_ac: 140,
}))
  edge(key, limit, {}, /^WSLIV-600Y\/72\.5-/, cage);

const cross: SelectArgs[] = [];
for (let i = 0; i < 10; i++) {
  const mva = 38 + i * 7,
    hv = 220,
    mv = 110,
    s = (mva * 1000) / Math.sqrt(3),
    step = 0.0125;
  const common = { mva, hv, mv, kind: "auto" as const, step_pct: 1.25, pm: 8 };
  function duty(
    args: SelectArgs,
    amps: number,
    volts: number | undefined,
    conn: string,
  ) {
    check(
      "duty",
      args,
      [amps.toFixed(4) + " A", volts?.toFixed(1), conn].join(" "),
      (r) => {
        const d = r.resolved;
        return !!(
          r.ok &&
          d &&
          Math.abs(d.throughCurrentA - amps) < 0.0001 &&
          d.connection === conn &&
          (volts === undefined || Math.abs(d.stepVoltageV - volts) < 0.051)
        );
      },
    );
  }
  // The junction's insulation to earth has no default: the page and the MCP
  // ask for it (2026-12-18), so the duty runs give it.
  duty(
    { ...common, tap: "junction", earth_um: 252 },
    s / hv / 0.9,
    (hv * 1000 * step) / Math.sqrt(3),
    "D",
  );
  duty(
    { ...common, tap: "mv-line" },
    s / mv / 0.9,
    (mv * 1000 * step) / Math.sqrt(3),
    "D",
  );
  duty(
    { ...common, tap: "neutral", regulates: i % 2 ? "mv" : "hv" },
    i % 2 ? s / mv / 0.9 - s / hv : s / mv - s / hv / 1.1,
    undefined,
    "Y",
  );
  duty(
    { mva, kv: 66, winding: "delta", tap: "line", pm: 8, step_pct: 1.25 },
    (mva * 1000) / (3 * 66 * 0.9),
    825,
    "D",
  );
  const minus = i + 3;
  duty(
    {
      mva,
      kv: 110,
      tap: "neutral",
      range: "+" + (16 - minus) + "/-" + minus + "x1.25%",
    },
    s / 110 / (1 - minus * step),
    (110000 * step) / Math.sqrt(3),
    "Y",
  );
  cross.push(
    i % 2 ? { ...common, tap: "junction", earth_um: 252 } : { ...common, tap: "mv-line" },
    { ...cv, iu: 349 + i / 4, ust: 790 + i },
    { ...cage, pos: 5 + i },
    {
      mva,
      kv: 110,
      tap: "neutral",
      range: "+" + (16 - minus) + "/-" + minus + "x1.25%",
    },
  );
}
for (const args of cross) {
  check("cross", args, "adapter = MCP = form = read_selector_panel", async (r) => {
    let raw = "";
    runCli([...selectArgv(args), "--json", "--no-update-check"], {
      stdout: (s) => (raw += s),
      stderr: () => {},
    });
    const cli = JSON.parse(raw).modelExport;
    if (!r.web || !r.ok) return false;
    const form = formSelectInput(decodeForm(r.web).form);
    const page = form.ok ? selectOltc(form.input).results[0]?.model : null;
    const panel = (await call("read_selector_panel", { web: r.web }))
      .modelExport;
    const pageA = form.ok ? form.input.throughCurrentA : null;
    const pageV = form.ok ? form.input.stepVoltageV : null;
    const sameDuty =
      form.ok &&
      r.resolved &&
      pageA !== null &&
      pageV !== null &&
      Math.abs(pageA - r.resolved.throughCurrentA) < 0.0001 &&
      (args.octc || Math.abs(pageV - r.resolved.stepVoltageV) < 0.051) &&
      form.input.connection === r.resolved.connection;
    Object.assign(r, { comparison: { cli, page, panel, pageA, pageV } });
    return (
      !!sameDuty &&
      !!cli &&
      cli === r.modelExport &&
      cli === page &&
      cli === panel
    );
  });
}
