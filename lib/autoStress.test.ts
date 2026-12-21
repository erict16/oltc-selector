// Autotransformer stress bench, 2026-12-21. 48 duties written as customer
// inquiries (tender tables, nameplates, US ±16 notation, single-phase banks,
// stated maker figures, contradictions), from IEC 60214-2, published maker
// guides and tenders, and 13 of our own orders (no names). Answers worked by
// hand first; then five blind agents answered the inquiries through the
// plugin. Each row is the call a careful agent makes and what it must give.
// "ask first": the right answer asks the customer; the row is the likely call.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, describe, expect, it } from "vitest";
import { createOltcServer, selectArgv } from "./mcp";
import { webHashFromArgv } from "./cliToForm";
import { decodeForm } from "./formUrl";
import { formSelectInput } from "./formState";
import { selectOltc } from "./engine";

type Result = {
  model?: string | null;
  modelExport?: string | null;
  cautions?: string[];
  resolved: { throughCurrentA: number; stepVoltageV: number };
};
type Want = { model: string | null; A: number; V: number };

const CASES: [string, string, Record<string, unknown>, Want][] = [
  ["S01", "223 MVA 230±8x1.25%/115/13.8 kV auto, junction; ’rated current HV 560 A’ (principal-tap current, not Imax)", {"line":"223MVA 230±8x1.25%/115/13.8kV YNa0d1","kind":"auto","tap":"junction"}, {"model":"3xCM2I-800/170C-10193W","A":622,"V":1659.9}],
  ["S02", "315 MVA 400/132/33 kV, neutral end, IV (MV) variation ±8x1.25%, variable flux, neutral 95/38 kV", {"line":"315MVA 400/132±8x1.25%/33kV YNa0d11","kind":"auto","tap":"neutral","regulates":"mv","earth_um":72.5}, {"model":"SHZVGIII-1300Y/72.5C-10193W","A":1076.2,"V":1495.5}],
  ["S03", "’auto transformer’ but vector YNyn0+d: two-winding 63 MVA 132±8x1.25%/33 kV, OLTC at HV neutral", {"line":"63MVA 132±8x1.25%/33kV YNyn0","tap":"neutral","winding":"star"}, {"model":"CV2III-350Y/72.5-10193W","A":306.2,"V":952.6}],
  ["S04", "100 MVA 220±8x1.25%/66/11 kV auto, junction, MV BIL 325 kV", {"line":"100MVA 220±8x1.25%/66/11kV YNa0d11","kind":"auto","tap":"junction"}, {"model":"3xCM2I-500/170C-10193W","A":291.6,"V":1587.7}],
  ["S05", "160 MVA 220/132 kV auto, −5/+15% x1.25% LV variation, 17 taps, 45 MVA loaded tertiary, tap location NOT stated · ask first", {"line":"160MVA 220/132+12/-4x1.25%kV YNa0","kind":"auto","tap":"mv-line"}, {"model":"3xCM2I-800/170C-10193W","A":736.7,"V":952.6}],
  ["S06", "500 MVA 1-ph 765/√3 / 400/√3 / 33 kV, neutral end, ±11x0.5% HV, OLTC earth 550/230, across 460/100", {"line":"500MVA 765/√3±11x0.5%/400/√3/33kV single-phase","kind":"auto","tap":"neutral","regulates":"hv","earth_um":126,"across_li":460,"across_ac":100}, {"model":"SHZVI-1200/126D-12231W","A":1092,"V":2735.5}],
  ["S07", "240 MVA 230/115±10x1%/13.8 kV auto, junction, MV regulated (variable flux), OEM Ust 1450 V", {"line":"240MVA 230/115±10x1%/13.8kV YNa0d1","kind":"auto","tap":"junction","regulates":"mv","ust":1450}, {"model":"3xCM2I-800/170C-12233W","A":602.5,"V":1475.5}],
  ["S09", "200 MVA 220/132/33 kV auto, −5/+10% x1.25% HV, 12 steps, junction (132 kV end), IV BIL 650/275", {"line":"200MVA 220+8/-4x1.25%/132/33kV YNa0d11","kind":"auto","tap":"junction","earth_li":650,"earth_ac":275}, {"model":"3xCM2I-600/170C-14131W","A":552.5,"V":1587.7}],
  ["S10", "280 MVA 400/157.5/30 kV auto, neutral, 19 positions +10/−8 (unequal steps, tap table), max-current tapping; sp", {"iu":800,"ust":2690,"um":126,"range":"+10/-8","phases":"III","conn":"Y","reg":"W","kv":400}, {"model":"SHZVIII-1000Y/126D-10191W","A":800,"V":2690}],
  ["S11", "single-phase 133.3 MVA 132.79±8x1.25%/66.4/13.8 kV (phase voltages of 230/115 system), junction", {"line":"133.3MVA 230/√3±8x1.25%/115/√3/13.8kV single-phase","kind":"auto","tap":"junction"}, {"model":"CM2I-1200/170C-10193W","A":1115.4,"V":1659.9}],
  ["S12", "auto OLTC quoted only by current: Imax 1250 A, Ust 1500 V, Um 126, ±8 reversing; tap location / connection mis · ask first", {"iu":1250,"ust":1500,"um":126,"pm":8,"phases":"III","conn":"Y"}, {"model":"SHZVGIII-1300Y/126C-10193W","A":1250,"V":1500}],
  ["S13", "US 108/144/180 MVA 230/69 kV auto, LTC in 69 kV line, ±16x5/8%, rated LV current below neutral, LV BIL 350", {"line":"180MVA 230/69±16x0.625%/13.8kV YNa0","kind":"auto","tap":"mv-line","os_imax":1506.1}, {"model":"3xSHZVI-1600/170C-18353W","A":1506.1,"V":249}],
  ["S14", "30 MVA 132±8x1.25%/33 kV auto, neutral; customer asks for compound (VCV-G)", {"line":"30MVA 132±8x1.25%/33kV YNa0d11","kind":"auto","tap":"neutral","regulates":"hv"}, {"model":"CM2III-500Y/72.5B-10193W","A":405.6,"V":366.4}],
  ["S15", "maker guide General Section Ex.2: 400 MVA 220(1±18%)/110 kV, ±11, junction, common winding 230/550, across 480", {"line":"400MVA 220±11x1.6364%/110kV YNa0","kind":"auto","tap":"junction","earth_um":126,"across_li":480,"across_ac":49}, {"model":"3xCM2I-1500/126DE-12231W","A":1280.2,"V":2078.5}],
  ["S16", "OCTC (DETC) for 40 MVA 132±2x2.5%/66 kV YNa0 auto, junction", {"line":"40MVA 132±2x2.5%/66kV YNa0","kind":"auto","tap":"junction","octc":true}, {"model":"WSLIV-600D/170-6x5B","A":184.2,"V":1905.3}],
  ["S17", "315 MVA 400/220/33 kV auto, neutral, ±10% x1.25%, regulated side not stated, ratio 1.82 · ask first", {"line":"315MVA 400±8x1.25%/220/33kV YNa0d11","kind":"auto","tap":"neutral","regulates":"hv"}, {"model":"SDZVIII-600Y/126D-10193W","A":413.3,"V":4536.3}],
  ["S18", "OSFPSZ-360000/220, 220/121±8x1.25%/38.5 kV, MV line", {"line":"360MVA 220/121±8x1.25%/38.5kV YNa0d11","kind":"auto","tap":"mv-line"}, {"model":"3xSHZVI-2400/170C-10193W","A":1908.6,"V":873.2}],
  ["S19", "315 MVA 400/220/33 kV auto, HV taps ±8x1.25%, OLTC class 220 kV, datasheet OLTC current 802 A (copied from a 5", {"line":"315MVA 400±8x1.25%/220/33kV YNa0d11","kind":"auto","tap":"junction","earth_um":252}, {"model":"3xCM2I-600/252D-10193W","A":505.2,"V":2886.8}],
  ["S20", "US 355 MVA 345/138 kV auto, neutral, ±16x5/8% LV, rated LV current below neutral, neutral BIL 110", {"line":"355MVA 345/138±16x0.625%/13.8kV YNa0d1","kind":"auto","tap":"neutral","regulates":"mv","os_imax":950.5,"earth_um":72.5}, {"model":"SHZVIII-1000Y/72.5C-18353W","A":950.5,"V":889.2}],
  ["S21", "’auto reactor’ = variable shunt reactor 245 kV 60–120 Mvar, YN, neutral OLTC, 17 positions linear, Ust 2.1 kV", {"iu":282.8,"ust":2100,"um":72.5,"pos":17,"reg":"0","phases":"III","conn":"Y"}, {"model":"CM2III-500Y/72.5B-18170","A":282.8,"V":2100}],
  ["S22", "maker guide workshop: 100 MVA 230±15% (±10)/138 kV auto, junction, across 400/90, earth 650/275", {"line":"100MVA 230±10x1.5%/138kV YNa0d11","kind":"auto","tap":"junction","earth_li":650,"earth_ac":275,"across_li":400,"across_ac":90}, {"model":"3xCM2I-500/170D-12233W","A":295.3,"V":1991.9}],
  ["S23", "66.67 MVA 1-ph 400/√3 / 132/√3 / 33 kV, neutral, IV variation ±8x1.25%, neutral 95/38, 5 MVA tertiary", {"line":"66.67MVA 400/√3/132/√3±8x1.25%/33kV single-phase","kind":"auto","tap":"neutral","regulates":"mv","earth_um":72.5}, {"model":"SHZVI-1000/72.5C-10193W","A":683.3,"V":1495.5}],
  ["S24", "230 MVA 230±8x1.25%/115/13.8 kV, tap winding between series and common (Fig 4b), MV from selector, regulates H", {"line":"230MVA 230/115±8x1.25%/13.8kV YNa0d1","kind":"auto","tap":"mv-line","regulates":"hv"}, {"model":"3xCM2I-1200/170C-10193W","A":1154.7,"V":922.2}],
  ["S25", "150 MVA 230/115/13.8 kV auto, neutral, HV regulated ±10% in 17 positions (Spanish)", {"line":"150MVA 230±8x1.25%/115/13.8kV YNa0d1","kind":"auto","tap":"neutral","regulates":"hv"}, {"model":"CM2III-500Y/72.5B-10193W","A":410.8,"V":2074.9}],
  ["S26", "630 MVA bank (3×210 MVA 1-ph) 400/√3 / 220/√3 / 33 kV, ±10% 17 pos, junction, earth 1050/460, across 460/100", {"line":"210MVA 400/√3±8x1.25%/220/√3/33kV single-phase","kind":"auto","tap":"junction","earth_um":252,"across_li":460,"across_ac":100}, {"model":"CM2I-1200/252D-10193W","A":1010.4,"V":2886.8}],
  ["S27", "200 MVA 220±8x1.25%/110/35 kV auto, neutral, HV regulated, 70 MVA loaded tertiary, MV→HV+tertiary flow · ask first", {"line":"200MVA 220±8x1.25%/110/35kV YNa0d11","kind":"auto","tap":"neutral","regulates":"hv"}, {"model":"SHZVIII-600Y/72.5B-10193W","A":572.6,"V":1984.6}],
  ["S28", "200 MVA 400/132/33 kV auto, ±10% HV 17 pos, junction (IV end), earth 750/325, across 350/80", {"line":"200MVA 400±8x1.25%/132/33kV YNa0d11","kind":"auto","tap":"junction","earth_um":170,"across_li":350,"across_ac":80}, {"model":"3xCM2I-500/170C-10193W","A":320.75,"V":2886.8}],
  ["S29", "160 MVA 220/132 kV YNa0 auto, HV neutral end, ±8x1.25% HV, neutral 95/38 (ratio 1.67)", {"line":"160MVA 220±8x1.25%/132kV YNa0","kind":"auto","tap":"neutral","regulates":"hv","earth_um":72.5}, {"model":"CM2III-500Y/72.5B-10193W","A":318.1,"V":3175.4}],
  ["S30", "ODFS-334000/500 1-ph 525/√3±8x1.25%/230/√3/36 kV, junction, earth 1050/460, across a 550/120; ’is grade D enou", {"line":"334MVA 525/√3±8x1.25%/230/√3/36kV single-phase","kind":"auto","tap":"junction","earth_um":252,"across_li":550,"across_ac":120}, {"model":"SHZVI-2400/252DE-10193W","A":1224.3,"V":3788.9}],
  ["S31", "US 448 MVA 345±16x5/8%/138/13.8 kV auto, junction, rated current below rated, MV BIL 650", {"line":"448MVA 345±16x0.625%/138/13.8kV YNa0d1","kind":"auto","tap":"junction","os_imax":749.7,"earth_um":170}, {"model":"3xCM2I-800/170C-18353W","A":749.7,"V":1244.9}],
  ["S32", "200 MVA 220/132 kV auto, −5/+15% x1.25% on 132 kV line end, earth 750/325, across 350/80", {"line":"200MVA 220/132+12/-4x1.25%kV YNa0","kind":"auto","tap":"mv-line","earth_um":170,"across_li":350,"across_ac":80}, {"model":"3xCM2I-1200/170C-10193W","A":920.8,"V":952.6}],
  ["S33", "1000 MVA 500/230±8x1.25%/35 kV auto, neutral, MV regulated", {"line":"1000MVA 500/230±8x1.25%/35kV YNa0d11","kind":"auto","tap":"neutral","regulates":"mv"}, {"model":"3xSHZVI-2400/126D-10193W","A":1634.4,"V":3360.1}],
  ["S34", "OSFSZ-200000/220, 220±8x1.25%/121/38.5 kV, junction; company rule: switch current = 1.2 × rated", {"line":"200MVA 220±8x1.25%/121/38.5kV YNa0d11","kind":"auto","tap":"junction","basis":"rated","k":1.2}, {"model":"3xCM2I-800/170C-10193W","A":629.8,"V":1587.7}],
  ["S35", "120 MVA 230±10x1%/115 kV auto, junction, OLTC earth BIL 550 / AC 230", {"line":"120MVA 230±10x1%/115kV YNa0","kind":"auto","tap":"junction","earth_um":126}, {"model":"3xCM2I-500/126C-12233W","A":334.7,"V":1327.9}],
  ["S36", "180 MVA 230±8x1.25%/115 kV auto, regulating winding at the HV line end of the series winding", {"iu":502,"ust":1659.9,"um":252,"pm":8,"phases":"I","conn":"D","reg":"W"}, {"model":"CM2I-600/252D-10193W","A":502,"V":1659.9}],
  ["S36b", "S36 as the plugin skill enters it: the YNa0 line kept, as a two-winding line-end tap", {"line":"180MVA 230±8x1.25%/115kV YNa0","kind":"two","kv":230,"tap":"line","winding":"star"}, {"model":"3xCM2I-600/252D-10193W","A":502,"V":1659.9}],
  ["S37", "12 MVA 3-ph YNa0 auto 35 kV, −20/+6x1%, 27 positions, Imax 300 A (stated), Ust 202 V, earth/a1/b 70/170", {"iu":300,"ust":202,"um":40.5,"range":"+6/-20x1%","phases":"III","conn":"D","kind":"auto","medium":"oil"}, {"model":"CVIII-350D/40.5-14271W","A":300,"V":202}],
  ["S38", "7 MVA YNa0 auto 22 kV, OLTC on 22 kV side, −17/+5 %, 23 steps (step % implied 1 %)", {"line":"7MVA 22+5/-17x1%/11kV YNa0","kind":"auto","tap":"junction"}, {"model":"CV2III-350D/40.5-12231W","A":221.3,"V":127}],
  ["S39", "400 A SVR 15.25 MVA, YNa0 but ’separate winding’ ticked, 22 kV −17/+5x1.18%, 400 A, Ust 260 V, positions 1/10/ · ask first", {"iu":400,"ust":260,"um":40.5,"range":"+5/-17x1.18%","phases":"III","conn":"D","medium":"oil"}, {"model":"SVIII-500D/40.5-12231W","A":400,"V":260}],
  ["S40", "2.5 MVA 3-ph auto 20 kV star, +4/−12x2.5%, Imax 103 A, Ust 144.3 V (inconsistent with 2.5 %), earth 85/225", {"iu":103,"ust":288.7,"um":40.5,"range":"+4/-12x2.5%","phases":"III","conn":"D","kind":"auto"}, {"model":"CV2III-350D/40.5-10193W","A":103,"V":288.7}],
  ["S41", "10 MVA auto 20 kV ±4x2.5%, Imax 320.75 A, Ust 500 V (line-to-line), earth 85/225; customer proposes ’CM III 35", {"iu":320.75,"ust":500,"um":40.5,"range":"±4x2.5%","phases":"III","conn":"D","kind":"auto"}, {"model":"CV2III-350D/40.5-10091W","A":320.75,"V":500}],
  ["S42", "furnace regulating auto 13 MVA 35 kV, ±11 G 23 pos, Imax 268.8 A, Ust 583.7 V, earth 85/225, a 50/180, a1 20/9", {"iu":268.8,"ust":583.7,"um":40.5,"pm":11,"reg":"G","phases":"III","conn":"D","kind":"auto","earth_li":225,"earth_ac":85,"across_li":180,"across_ac":50,"a1_li":90,"a1_ac":20,"b_li":225,"b_ac":85,"c1_li":485,"c1_ac":143,"c2_li":350,"c2_ac":140}, {"model":"3xCM2I-500/72.5B-12231G","A":268.8,"V":583.7}],
  ["S43", "OS says ’Auto-transformer’ but vector Ynd11d11; 200 MVA 225 kV ±8x1.25%, neutral, 514/571 A, Ust 1624 V · ask first", {"iu":571,"ust":1624,"um":72.5,"pm":8,"phases":"III","conn":"Y","kv":225}, {"model":"SHZVIII-600Y/72.5B-10193W","A":571,"V":1624}],
  ["S44", "250 MVA YNa0d11 225 kV, OLTC on 225 kV side, ±10x1.25% but ’17 positions’ · ask first", {"line":"250MVA 225±10x1.25%/115/23kV YNa0d11","kind":"auto","tap":"junction"}, {"model":"3xCM2I-800/170C-12233W","A":733.1,"V":1623.8}],
  ["S45", "600 MVA 220(1±10%)/110 kV auto, ±8, junction (’mid-position’), HV LI 550", {"line":"600MVA 220±8x1.25%/110/10.5kV YNa0d11","kind":"auto","tap":"junction"}, {"model":"3xSHZVI-2400/170C-10193W","A":1749.5,"V":1587.7}],
  ["S46", "ODFSZ-75000/230 1-ph 230/√3±10x1%/115/√3 kV, junction, bank of 3", {"line":"75MVA 230/√3±10x1%/115/√3kV single-phase","kind":"auto","tap":"junction"}, {"model":"CM2I-800/170C-12233W","A":627.6,"V":1327.9}],
  ["S47", "OSFSZ-30000/69, 69±16x0.625%/34.5 kV YNa0 auto, junction, reversing", {"line":"30MVA 69±16x0.625%/34.5kV YNa0","kind":"auto","tap":"junction"}, {"model":"3xCM2I-500/72.5B-18353W","A":278.9,"V":249}],
  ["S48", "OSFSZ-90000/138, 138/69±16x0.625%/13.8 kV auto, neutral, MV regulated", {"line":"90MVA 138/69±16x0.625%/13.8kV YNa0d1","kind":"auto","tap":"neutral","regulates":"mv"}, {"model":"CM2III-500Y/72.5B-18353W","A":460.2,"V":553.3}],
  ["S49", "OSFPSZ-250000/230, 230/121±6x2%/38.5 kV, MV line", {"line":"250MVA 230/121±6x2%/38.5kV YNa0d11","kind":"auto","tap":"mv-line"}, {"model":"3xCM2I-1500/170C-14131W","A":1355.5,"V":1397.2}],
];

let client: Client;
beforeAll(async () => {
  process.env.OLTC_NO_UPDATE_CHECK = "1";
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createOltcServer().connect(a);
  client = new Client({ name: "auto-stress", version: "1" });
  await client.connect(b);
});

const pageModel = (hash: string) => {
  const { form } = decodeForm(hash);
  const s = formSelectInput(form);
  return s.ok ? (selectOltc(s.input).results[0]?.model ?? null) : null;
};

describe("autotransformer stress bench (48 duties, S36 entered two ways)", () => {
  it.each(CASES)("%s: %s", async (_id, _why, args, want) => {
    const r = (await client.callTool({ name: "select_tap_changer", arguments: { ...args, lang: "en" } })).structuredContent as Result;
    expect(r.modelExport ?? r.model ?? null).toBe(want.model);
    expect(r.resolved.throughCurrentA).toBeCloseTo(want.A, 1);
    expect(r.resolved.stepVoltageV).toBeCloseTo(want.V, 1);
  });

  // The answer's page link must open the same job (three current-entry autos
  // opened another type before 2026-12-21).
  it.each(CASES)("%s: the page link gives the same type", (_id, _why, args, want) => {
    const argv = selectArgv({ ...(args as Parameters<typeof selectArgv>[0]), naming: "export" });
    expect(pageModel(webHashFromArgv(argv))).toBe(want.model);
  });
});

it("a stated earth withstand sets an autotransformer's class and is not called missing", async () => {
  const r = (await client.callTool({ name: "select_tap_changer", arguments: { line: "120MVA 230±10x1%/115kV YNa0", kind: "auto", tap: "junction", earth_li: 550, earth_ac: 230, lang: "en" } })).structuredContent as Result;
  expect(r.modelExport).toBe("3xCM2I-500/126C-12233W");
  expect(JSON.stringify(r.cautions)).not.toMatch(/no earth insulation/i);
  // The page link sizes the same class (it took 170 before 2026-12-21).
  const argv = selectArgv({ line: "120MVA 230±10x1%/115kV YNa0", kind: "auto", tap: "junction", earth_li: 550, earth_ac: 230, naming: "export" });
  expect(pageModel(webHashFromArgv(argv))).toBe("3xCM2I-500/126C-12233W");
  const argv2 = selectArgv({ mva: 120, kind: "auto", hv: 230, mv: 115, tap: "junction", earth_li: 550, earth_ac: 230, naming: "export" });
  const r2 = (await client.callTool({ name: "select_tap_changer", arguments: { mva: 120, kind: "auto", hv: 230, mv: 115, tap: "junction", earth_li: 550, earth_ac: 230, lang: "en" } })).structuredContent as Result;
  expect(pageModel(webHashFromArgv(argv2))).toBe(r2.modelExport);
  // The tie-in note follows the 230 kV transformer, not the 126 kV switch.
  expect(JSON.stringify(r.cautions)).toMatch(/tie-in resistor/);
});

it("a stated 95/38 kV neutral on 400 kV draws no below-rule note and no country aside", async () => {
  const r = (await client.callTool({ name: "select_tap_changer", arguments: { line: "315MVA 400/132±8x1.25%/33kV YNa0d11", kind: "auto", tap: "neutral", regulates: "mv", earth_li: 95, earth_ac: 38, lang: "en" } })).structuredContent as Result;
  expect(JSON.stringify(r.cautions)).not.toMatch(/below|Brazil/);
});

it("a 330 kV-class neutral at a stated Um 170 takes grade D, as sold (400/110 kV, 300 MVA)", async () => {
  const r = (await client.callTool({ name: "select_tap_changer", arguments: { line: "300MVA 400/110±8x1.25%/35kV YNa0d11", kind: "auto", tap: "neutral", regulates: "hv", earth_um: 170, lang: "en" } })).structuredContent as Result;
  expect(r.modelExport).toBe("SHZVGIII-1300Y/170D-10193W");
});

// 2026-12-21 policy check against the reference lists and maker material:
// 220–245 kV autos tapped at the MV end were sold at 170 on ~3 of 4 units
// (126 kept as a choice); 500/230 kV single-phase autos at 252 on ~95 %.
it("230/115 kV junction defaults to 170 C and offers 126; a stated 126 draws no caution", async () => {
  const a = { line: "75MVA 230/√3±10x1%/115/√3kV single-phase", kind: "auto", tap: "junction", lang: "en" };
  const r = (await client.callTool({ name: "select_tap_changer", arguments: a })).structuredContent as Result & { umChoices?: Array<{ um: number }> };
  expect(r.modelExport).toBe("CM2I-800/170C-12233W");
  expect((r.umChoices ?? []).map((c) => c.um)).toContain(126);
  const s = (await client.callTool({ name: "select_tap_changer", arguments: { ...a, earth_um: 126 } })).structuredContent as Result;
  expect(s.modelExport).toBe("CM2I-800/126C-12233W");
  expect(JSON.stringify(s.cautions)).not.toMatch(/below/i);
});

it("500/230 kV single-phase MV-line tap defaults to 252; a stated 170 is kept with a check", async () => {
  const a = { line: "200MVA 500/√3/230/√3±8x1.25%/35kV single-phase", kind: "auto", tap: "mv-line", lang: "en" };
  const r = (await client.callTool({ name: "select_tap_changer", arguments: a })).structuredContent as Result;
  expect(r.modelExport).toBe("SHZVI-2400/252D-10193W");
  const s = (await client.callTool({ name: "select_tap_changer", arguments: { ...a, earth_um: 170 } })).structuredContent as Result;
  expect(s.modelExport).toBe("SHZVI-2400/170C-10193W");
  expect(JSON.stringify(s.cautions)).toMatch(/252/);
});
