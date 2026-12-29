---
name: tap-changer-selection
description: Pick or check an on-load (OLTC) or off-circuit (OCTC) tap-changer type for a power transformer or shunt reactor with the oltc-selector tools. Use when the user gives transformer data (MVA, kV ratio with ±N×x%, vector group, where the tap changer sits) or a tender line and asks which tap changer, 有载开关, 无载开关, 无励磁分接开关 or 分接开关选型; or asks what a type string such as VCV-GIII-350Y/72.5-10193W or CM2III-500Y/72.5B-10193W means or whether it exists.
---

# Tap-changer selection

Call the `select_tap_changer` tool of the oltc-selector MCP server. Never work the type out yourself, from memory, or from a catalogue on the web: only the tool's answer counts.

## Reading an order specification or other form

- **Ticks first:** use a value only when its own box is ticked. A number beside an empty box is left over from the template, not the customer's data.
- Look at the page itself for the ticks: text copied out of a PDF or Word file usually loses them. If you only have the text, say so and ask which boxes are ticked.
- **Unclear is unclear:** when both boxes of an either/or choice are ticked, or neither is, or a mark cannot be read, name that item and ask. Never pick one for the user.
- Before the type, list the values you took from the form, so the user can correct one.

## Passing parameters

1. Pass a tender line with MVA and kV as `line` (e.g. `25MVA 110±8x1.25%/10.5kV YNd11`); do not put prose without MVA into `line` (use `iu` + `um` instead). Add `tap` (`neutral` / `mid` / `line` / `junction` / `mv-line`), `winding` (`star` / `delta`), and any other stated options: `octc`, `mount` (`dry` / `on-tank` / `reactor`), `medium` (`oil`), `series` for off-circuit wiring (`II`=正反调, `IV`=线性, `V`=单桥跨接, `VI`=Y-D转换, `VII`=双桥跨接, `VIII`=串并联), and `phases` (`I` / `II` / `III`).
2. Withstand values:
   - Insulation to earth: pass LI/AC as `earth_li` / `earth_ac`, or Um class as `earth_um`. On two-winding transformers and autotransformers (except HWDK reactors), stated `earth_li` / `earth_ac` directly determine the earth Um class.
   - Internal winding withstands: pass across-tap (`a`) as `across_li` / `across_ac`, adjacent-tap (`a1`, on-load only) as `a1_li` / `a1_ac`, phase-to-phase (`b`, multi-phase `II` / `III` OLTC and OCTC) as `b_li` / `b_ac`, and change-over (`c1` / `c2`, on-load coarse-fine `G` only, never OCTC; `c2` multi-phase `II` / `III` only) as `c1_li` / `c1_ac` / `c2_li` / `c2_ac`.
3. Keep path-specific parameters clean: on the `iu` path do not pass `minus`, and never combine `conn` with `tap` or `mva`. Pass `regulates` only with `kind="auto"`: at the neutral, the side carrying the ± range; with `tap="junction"`, `mv` when HV is held and MV regulated; with `tap="mv-line"`, `hv` when the tap winding in the MV lead regulates HV with MV held.
4. Single-phase and two-phase duties:
   - Single-phase via `line`: include `"single-phase"` with the line-to-line kV (e.g. `75MVA 230/√3±8x1.25%/13.8kV single-phase`).
   - Single-phase via `mva` + `phases="I"`: pass the 3-phase bank MVA (single-phase unit MVA × 3) with system line voltage, or switch to the `iu` path.
   - Never give one unit's MVA in `line` and repeat it as `mva`: `mva` means the whole bank. The tool stops on that conflict, because reading one as the other makes the current three times too small.
   - Two-phase (`phases="II"`, e.g. V/V or Scott): use the `iu` path rather than `mva`.
5. Shunt reactor above 72.5 kV: omit `mount`, pass Mvar as `mva`, and set `tap="neutral"`.
6. `±` gives the range only, not the regulation. Pass `reg` only when it is stated. Dry types are linear: with a stated reversing or coarse-fine regulation, have the wiring confirmed before relying on the type.
7. If the tool refuses, read its error: it names the parameter to change. Fix that parameter and call again.

## Autotransformers and special duties

- **Single-phase autotransformer bank:** pass one unit's MVA with `"single-phase"` in `line`.
- **Missing tap position or regulated side:** if the inquiry does not say where the tap changer sits or which side a neutral tap regulates, the tool defaults to `junction` (series winding MV end) and `hv`; state this assumption and ask the user to confirm.
- **HV line-end tap on an autotransformer:** enter it as a two-winding line-end tap (`kv` = HV, `tap="line"`, `winding="star"`).
- **Stated maximum current or step voltage:** pass them in `os_imax` and `ust` beside the capacity. When they disagree with the calculated values the tool gives no type: show both figures and ask for the winding diagram and tap table. Never drop one of them to get a type.
- **Reduced capacity (US practice):** when rated current applies below the rated tap, pass `basis="rated"` with `k=1` (setting `basis="rated"` alone defaults `k` to `1.2`, the rated-current safety margin), except at a neutral tap.
- **Fixed cage diameter:** set `structure: cage` and include the required letter in contact (e.g. `6x5A`). Omit it only if resizing is allowed. Never substitute a different opening without approval.
- **Loaded tertiary on a neutral-end autotransformer:** set `tertiary_loaded: true` even if the nameplate omits the load. This changes the common-winding current; ask the transformer manufacturer for the worst-tap current and pass it as `os_imax`.
- **Neutral-end variable-flux estimates:** note that neutral step-voltage estimates assume average turns per step; confirm against the transformer tap table.

## Checking an existing type and unresolved inquiries

- **"Primary at the neutral side" alone does not establish the tap point:** preserve the wording in `line` and omit `tap` until confirmed.
- **When `status` is `unresolved`:** stop, show the separate scenarios and stated data, and ask for the winding diagram and tap table. Never guess a missing field to force a result.
- **When status is `outside`:** never recommend the reference model. Report failed checks, including any system voltage conflict, and confirm the application before selecting again.
- Where a1 is specified, a candidate without a verified a1 limit is for engineering review only. Do not infer its rating from another current variant.
- **Construction and unit count:** use `combined` for 组合式 and `compound` for 复合式. For three single-phase switches covering a three-phase bank, keep `3x` in the proposed type and use `phases="III"`. Use `I` for a single unit.
- **Checking a proposed OLTC or OCTC:** pass both `type` and `duty` to `explain_type`, then report data warnings, cautions, failed checks, pending data, and the customer information request (`review.request`). Catalogue spelling and standard position counts do not override an approved special diagram; a historical match is only a reference.

## Formatting the answer

- Report the selected type (both domestic and export names as the tool returns them), why it was chosen, every caution, every assumption, and `umChoices` (alternate Um classes) when present.
- Do not write out formulas, calculation steps, or web links yourself.
- Ask the user about any assumption that may be wrong.
- If the tool result includes `update.available`, add one short note at the end with `update.latest`, `update.url`, and the npm update command below.
- No prices. End with: for reference only; confirm with engineering before finalizing the order specification.

## Updating the plugin

When `update.available` is reported or the user asks how to update (or reinstall) the plugin, give the npm command for their host (no git or GitHub needed; run the same command again to update, then start a new chat):

- Claude Code: `npx -y oltc-selector@latest setup claude`
- Codex: `npx -y oltc-selector@latest setup codex`
- Antigravity: `npx -y oltc-selector@latest setup antigravity`
- WorkBuddy / CodeBuddy: `npx -y oltc-selector@latest setup workbuddy` (then type the two printed `/plugin` lines in chat)
- DeepSeek Harness: `npx -y oltc-selector@latest setup dsh`
