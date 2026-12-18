---
name: tap-changer-selection
description: Pick or check an on-load (OLTC) or off-circuit (OCTC) tap-changer type for a power transformer or shunt reactor with the oltc-selector tools. Use when the user gives transformer data (MVA, kV ratio with ±N×x%, vector group, where the tap changer sits) or a tender line and asks which tap changer, 有载开关, 无载开关, 无励磁分接开关 or 分接开关选型; or asks what a type string such as VCV-GIII-350Y/72.5-10193W or CM2III-500Y/72.5B-10193W means or whether it exists.
---

# Tap-changer selection

Call the `select_tap_changer` tool of the oltc-selector MCP server. Never work the type out yourself, from memory or from a catalogue on the web: only the tool's answer counts.

1. Pass a tender line with MVA and kV as `line` (e.g. `25MVA 110±8x1.25%/10.5kV YNd11`); do not put prose without MVA into `line` (use `iu` + `um` instead). Add `tap` (neutral / line / junction / mv-line), `winding` (star / delta), and anything else the user said: `octc`, `mount` (dry / on-tank / reactor), `medium` (oil), `series` for off-circuit wiring (`II`=正反调, `IV`=线性, `V`=单桥跨接, `VI`=Y-D转换, `VII`=双桥跨接, `VIII`=串并联), `phases` (I / II / III).
2. Withstand values: pass earth insulation LI/AC as `earth_li` / `earth_ac` (or Um class as `earth_um`), across-tap-winding (`a`) as `across_li` / `across_ac`, phase-to-phase (`b`, OLTC & OCTC) as `b_li` / `b_ac`, and on-load change-over (`c1`/`c2`, never OCTC) as `c1_li`/`c1_ac`/`c2_li`/`c2_ac`.
3. Keep path-specific parameters clean: on the `iu` path do not pass `minus`, and do not combine `conn` with `tap`; pass `regulates` only for `kind="auto"` + `tap="neutral"` (never `tap="junction"`).
4. A single-phase transformer: write "single-phase" in `line` with the line-to-line kV (`75MVA 230/√3±8x1.25%/13.8kV single-phase`).
5. A shunt reactor above 72.5 kV: leave `mount` out, Mvar as `mva`, `tap` neutral.
6. If the tool refuses, read its error: it names the flag to change. Fix that one parameter and call again.

Answer with the type (both names, as the tool gives them), why, the working (every item of `formulas` exactly as given: Markdown with LaTeX `$…$` equations, each on its own line, so the reader can follow and check each number), every caution and every assumption, then ask about any assumption that may be wrong. If the tool result includes `update.available`, add one short note at the end telling the user a newer version (`update.latest`) is out with the link (`update.url`). Use `explain_type` to read or check a type string. No prices. End with: the type is a starting point; get engineering confirmation before an order.

For an autotransformer, "primary at the neutral side" alone does not establish the tap point. Preserve the text in line and omit tap until confirmed. If status is unresolved, stop, show the separate scenarios and stated data, and ask for the winding diagram and tap table. Never fill a missing field to force a result. Neutral estimates assume average turns per step. For an existing OLTC pass type and duty to explain_type. Report failed checks, pending data and request. Catalogue spelling and standard position counts do not override an approved special diagram. A historical match is only a reference.
