# Changelog

## 3.6.6 (2027-01-01)

- **Autotransformer, CV2 by way of a low earth withstand.** 25 MVA, 220/110 kV, ±8 × 1.25 %, tap at the series winding's MV end, 120 / 70 kV stated to earth: the stated class of 40.5 kV reopened the compound types, and CV2III-350D/40.5 came out with 200 kV across the tap winding, where the selecting manual's second example asks for 275. The rule goes by the class of the regulated voltage now, above 72.5 kV combined types only: 3xCM2I-500/72.5C, flagged, and 3xCM2I-500/126C with 480 / 200. Regulators up to 66 kV keep theirs. A stated 72.5 kV on a higher side no longer brings grade B either. Of 1,620 duties on two windings none changes; of 864 on an autotransformer 136 do, each with a class stated under that of the system or of the regulated voltage. The same holds for a typed current beside one of the two voltages. A link with an autotransformer's current and a Um or an earth class under 126 alone opens with voltages of that class, not with 220/110.
- **Withstands once, with what was asked for.** The four figures under the loads stay where they were, each with the requirement small behind it: 对地雷电冲击 350 kV 要求 120, 「要求 —」 with nothing typed. The other distances join them once typed. The folded table that said them again is gone. With a class too low for the place the card said 超限 and the table 满足; the cells are red now and name the class.
- **What is too low is named**: 开关电压等级不够, 对地耐压不够, 级电压超出开关上限 and so on, in red, in six languages, in place of 超限. Its caution comes first and says which class the place needs.
- Two reminders: an autotransformer with no withstand stated across the tap winding, and a furnace or a rectifier on two windings without its impedance. They do not move a type in the list.
- a1 is called 选择器触头之间, as the brochure defines it; 调压级间 is a0. One name for a everywhere, 调压绕组首末端.
- **Missing data by its name.** 需要更多工况参数 stood for two different things. Now the badge names the field: 需要过载倍数 on a furnace or a rectifier, 需要级电压 where a lowest-tap current was typed and neither 每级调压 nor a step voltage is there; both stand there when both are missing. With no type the bottom bar and the screen reader name the empty rows as the card does. An emptied current was answered with 没有合适型号; now it is asked for. The panel read-back names every empty row as the page does, 额定电流 and 最负分接电流 apart, where it gave only the first one. Off circuit an emptied 每级调压 no longer opens a 级电压 row, and the read-back gives no step voltage: nothing rates one there.
- **整流变 (rectifier)**, the third 变压器用途, also `rectifier` / `--rectifier` in the plugins and read from the tender line. It has the overload, the impedance and the badges of a furnace, and none of its limits: full step voltage and step capacity, no operations a day, no question above 2.5 times the lowest-tap current and no data error above 5. Only from ten times, a moved decimal point, is the figure named as data to check. The cautions ask for the current waveform, the overload and, on load, the operations a year, once on every path; off circuit, where nothing was said, for the first two. A type with arcing in oil gets the manual's advice on an oil filter, CV2 above 500 A goes to the factory. Picking 电力变 by hand on a line that names a rectifier removes all of it, in the read-back too.
- Links write a rectifier as `rf`. Checked with the released 3.6.5: 41,472 such links, none read as a furnace, none sized on less current. An older link whose line names a rectifier opens as 整流变, on the same current and type.
- **变压器用途 (transformer application)**, after 类型: 电力变 (the default), 电炉变 or 整流变. On the last two 过载倍数 opens under the capacity, in the place of 电流安全系数, and on two separate windings 短路阻抗 as the last of 变压器. Both start empty and are never filled in. Until the overload is there the badge asks for it. On 电力变 短路阻抗 is not asked for: one typed on the other two is hidden and left out there, after a reload too. One that a link or a plugin gave shows and counts on 电力变 until it is emptied. A value whose row does not apply stays in the form, counts nowhere and is back with its row. Back on 电力变 the result is the one it would have had without the detour; what was picked there holds over a tender line that says otherwise, after a reload and in the plugins' read-back too.
- **过载倍数 (overload factor)** is the only figure asked for, and the only factor named there, in 计算过程 too while it is still empty: the capacity and the multiple already give the largest current. It stands on the current that 选型电流 names: 40 MVA, 110 kV, ±8 × 1.25 %, × 2.5 is 583.2 A on the lowest-tap 233.3 A, and 524.9 A on the rated 209.9 A, never below the lowest-tap current. The menu shows the amps beside each multiple, 计算过程 one step for it. 电流安全系数 is hidden there, does not count, and is back on 电力变. A current turned from the capacity with MVA / A no longer passes for the overload.
- In the plugins `k` on a furnace or a rectifier is that multiple; only 1, and 1.2 on the rated current, which agents send unasked, say nothing of an overload and leave the question open; up to 3.6.5 it sized the switch, and the answer still asked for the overload. `max_overload` (`--max-overload`), beside `mva` or `iu`, is for an overload the customer gives in amps; on the page it opens as the multiple it is. `os_imax` is the maker's own current: on an autotransformer furnace it answers for a loaded tertiary and the tap table, and the larger of the two sizes the switch (600 A from the maker, 500 A overload: 600 A). On a two-winding furnace `os_imax` alone still stands for the overload.
- Links: 过载倍数 has the key `mo`. A furnace link of 3.6.5 opens with its `k`, its overload in amps, or both, as one multiple and on the same current. Beside it the old keys carry the current the switch is finally sized on, with the lowest-tap basis and a factor of 1, because 3.6.5 skips keys it does not know and would size the 583.2 A duty on 233.3 A. What was entered stands in `ob`, `ok`, `oa` and `om`. 电力变 links do the same where the order's maximum decides on the rated basis, which 3.6.5 left out. Links of earlier versions read as before. A link whose old and new keys disagree is named on the page and refused by the plugins.
- Another tender line also clears a short-circuit current left from the last one.
- **调压方式**, off circuit 接线方式, moved from 工况 to 变压器, after the rated voltage and right above the steps; 中间位 follows the steps. It decides how the steps are entered and which ±N there are, and a pick further down changed them out of sight. 工况 keeps six rows.
- **调压方式 there and back.** ±8 came back from 线性调 as a custom +8/−8, without 中间位; ±4 came back from 粗细调 as ±8 (138.1 A to 145.8 A at 25 MVA, 110 kV), and 中间位 1 as 3. A ±N somebody picked stays known while only 调压方式 changes, also after a reload, 无载 or dry mounting. What is shown depends on that ±N and on the 调压方式 in force, not on the way there: on its own one the ±N with its 中间位, on the other one the usual rule (±4 to 粗细调: ±8). Steps or 中间位 changed by hand are the user's own, also when they end up at the first figures. A range of the user's own, +8/−6 or an even one typed in 线性调, stays as it is.
- **The other choices there and back**, all of them older than 3.6.6:
  - 开关位置 set by hand was lost over 类型. Line end, 自耦变 and back gave 中性点: 72.5 kV in place of 126. Each 类型 keeps its own.
  - 开关相数 II or I was III after a look at a single-phase transformer.
  - Steps emptied to +0/−0 became ±8 or ±4 after 调压方式 or 有载 / 无载, and ±2 off circuit. They are asked for now.
  - With the capacity empty, A showed 400 A, or the current of the capacity before, which nobody had typed, and gave a type. It is empty now. With the voltage missing neither can be converted: a current typed waits for A, 400 A too, and a capacity nobody replaced is back in MVA.
  - After an uneven line the sizing kept that line's minus under any steps picked later: off circuit at ±2 after a +4/−12 line, 374.9 A in place of 276.2, one size too large. It is sized on the steps on the page.
  - 正反调 picked for a dry switch was linear again after 无载.
  - A side of a custom range picked in the moment its row closes under a new ±N left ±10 on the page and +16/−10 in the sizing. It is a custom range then.
- **Links.** Steps that contradict each other (the sides against the live range, the step %, the positions, 中间位) are named on the page and refused by the plugins; the page showed one range and sized another. Checked against 33,885 links of 3.6.5, page and plugins: none is refused. A line with ±20 made a link whose pitch the page could not read, so a reload lost it and the plugins could not read the page. A furnace on other steps than the uneven line it was read from could not read its own link either.
- **无载 and back.** With 接线方式 changed to Y-D or series-parallel there, the on-load ±12 came back as +8/−8: 145.8 A instead of 154.4 A at 25 MVA, 110 kV. The ±N, its 调压方式 and its 中间位 come back now, whatever is picked off circuit. A switch made linear by dry mounting goes back to what it was, also by way of 无载. A 调压方式 picked while dry holds: 粗细调, dry, ±4 by hand and then in oil again gave ±8.
- Leaving dry mounting, an even custom range stays a custom one; it was turned into a ±N, and 粗细调 then raised ±4 to ±8.
- A ±N above the list, from a tender line, is no longer changed to ±8 when 调压方式 changes (±20 to 粗细调), and picking the 调压方式 already in force changes nothing (±2 went to ±4).
- The last entry of the ±N list is 自定义级数 (was 自定义位置…): it sets steps, and positions are another number.
- **Furnace, short circuit.** With the impedance and the maximum overload current both given (`os_imax` in 3.6.5), the fault was worked out from the overload. 40 MVA, 110 kV, 6 %, 583.2 A overload: 9.72 kA and an SHZV 1000 A; it is 3.89 kA, from the 233.3 A of the lowest tap, and a CV2 600 A. The test for a network fault level, 30 times the current, uses the same base, off circuit too. A winding with no minus taps has its rated current as the base, and the plugins read such a range (`+8/-0`). A stated step voltage counts in the base from the first volt: within 3 % of the default step, MVA and amps could disagree at the 30-times limit.
- **Furnace, sizing on the rated current.** The overload did not count: the same duty was sized on 251.9 A, rated × 1.2. Now the larger of rated × k and the overload counts, never their product. On the lowest tap k still multiplies the overload, and from 1.5 a caution asks whether the overload is counted twice.
- An overload below the calculated lowest-tap current is raised to it with a caution; it was held as a conflict. Above 2.5 times, with 1 % for rounding, it is asked about, above 5 times it is named as a data error. The mark for an overload waives nothing without a furnace any more.
- The result, 计算过程, the basis line and the JSON (`sizedOn`, `overloadA`) say which current decided. An overload in amps has a step and a name of its own, in six languages. From MVA to A the multiple stays and keeps counting, with the short circuit on the current without it. For any transformer, a current turned from a capacity and not changed since keeps the short circuit of that capacity and the order's maximum.
- **Margin of a furnace or a rectifier.** Without the overload the badge is 需要过载倍数, and nothing is said of the margin, on the alternatives neither; 3.6.5 showed 裕度充足. With the overload the margin reads like any transformer's: at 40 MVA, 110 kV, 300 A is ample on a 350 A type, 336 A is close to the rating, 700 A is ample on an SHZV 1000 A. The cautions ask for the wiring diagram and the nameplate of a furnace, and for the current waveform of a rectifier, to go to the factory. The plugins' status is `conditional` at best, with the overload, or the wiring diagram and nameplate, as what is missing.
- **每级调压 emptied.** A typed rated current takes its range from the step voltage too: 315 A, ±8 and 1500 V a step is 388.4 A at the lowest tap. The plugins do the same with `iu`, `basis` rated and `ust`, where they took 1.25 % a step. Sizing by capacity then took the rated current for the lowest-tap one: 40 MVA, 110 kV, ±8 gave 209.9 A in place of 233.3 A, and with a step voltage picked, or off circuit, 裕度充足 beside the type. Now a step voltage picked in its place gives the range exactly (793.9 V: 233.3 A; 1500 V: 258.9 A), and without one the page and the panel read-back ask for 每级调压 and give no type. Off circuit it is always 每级调压, beside a typed rated current too. It is never filled in with 1.25 % unseen when ±N changes, and MVA to A no longer turns the rated current into a lowest-tap one. `--mva` without a step still takes 1.25 % and says so. With 每级调压 filled in nothing changes (6,362 duties compared).
- A type with arcing in oil on a furnace comes with 「电炉变用油灭弧开关时，建议配滤油机。」, as on a rectifier: by the type itself, in picking, checking and the read-back, and once where a line names both.
- On a neutral-end autotransformer with a loaded tertiary the overload does not stand in for the maker's current over all taps; the duty stays held, and the answer says why.
- A line that names a furnace counts beside `furnace: false`, as before; the answer now says so.
- Furnace cautions come from one place for picking, checking and the read-back, off circuit too. The operations a day go by the type shown (50, 200, 500; `lib/operations.ts`), the same figures as in the agent's guide. CV2 above 500 A on a furnace goes to the factory.
- A typed current on a furnace may be the overload itself: the short-circuit check stays, and a caution says that it may be too high and asks for the capacity.
- **Order's largest current on the rated basis.** 55 MVA, 110 kV, 365 A stated, rated basis: sized on 346.4 A and a 350 A type, while the caution said the order had been followed. It is sized on 365 A and takes 600 A. The caution says what was really used.
- **Load limit at the lowest tap.** 40 MVA with 215 A stated was checked at 3.58 kA; a load limit does not reduce a fault, so it is 3.89 kA. The running current stays 215 A.
- An impedance kept from a two-winding form is no longer judged by size on an autotransformer, where it is not used and has no row. Checking an off-circuit type on an ester-filled transformer now asks for the liquid, as picking one did.
- Wrong input, typed on the page on purpose:
  - A Chinese full stop is a decimal point and full-width digits are digits. `31。5` came out as 315.
  - A pasted unit is converted to that of the box (`63000 kVA` is 63 MVA, `110000 V` is 110 kV). The unit of another quantity is refused. Both used to keep the bare number.
  - A withstand typed as `1,050` is refused, with the reason under the boxes. It was read as 1.05 kV and the requirement was lost.
  - Figures of the wrong size give 订货数据要核对 and no margin badge: a rated voltage above 1200 kV, a step below 0.2 %, a safety factor above 5, a current above 10,000 A. The factor on a power transformer only: the overload of a furnace or a rectifier has its own check.
- Order lines in the plugins, from a test of the DeepSeek Harness plugin:
  - A Chinese full stop between digits is a decimal point here too. `63。5MVA` was read as 5 MVA and took a 350 A type for 370 A.
  - 兆伏安, 千伏安, 千伏 and 万 (`24万kVA` is 240 MVA) are read. Such a line was refused.
  - A refusal in Chinese names types as the page does (CHVT, not SHZVG).
  - 单相变压器组 120MVA, 三相组总容量 120MVA and 三台单相组成 120MVA are the bank's total, as "120 MVA bank" was already. They were sized as one unit, on three times the current. Unless the line says 单台 or 3 × 40 MVA, a caution names both figures to check.
  - An autotransformer whose line does not say where the switch sits gets a caution that the position was taken as the MV end of the series winding.
  - The DeepSeek Harness plugin has `selection_guide`, as the MCP has.
  - The model is told to call once more for the type it recommends after trying other cases. The panel shows the last call, and stood on VCMI-1200 beside an answer of VCMI-500.
- Escape closes a menu from the MVA / A key as well.
- Off circuit, a step voltage above 10,000 V found no type (750 kV at ±2 × 2.5 %), although nothing rates it there. That limit is gone.
- Off circuit with no AC withstand of a stated, the type has to hold twice the voltage across the tap winding in service, in picking and in checking a type. 500 kV at ±4 × 1.25 % took a cage D of 50 kV with 28.9 kV across it; it takes E now, and the card says why. So do ±3 × 2.5 % from 330 kV up. Where nothing holds it the page asks for the figure. A stated one wins. A type that is checked and does not hold it reads 首末端耐压不够, in red with both figures, and the caution says how the requirement was worked out. Usual duties up to 132 kV keep their type; at 110 kV delta and 220 kV star, 17 positions (±8 × 1.25 %) are no longer picked without a.
- Refusals give the true reason: off circuit outside the tank, a dry or on-tank or reactor switch of the wrong construction, two phases where only three and one are made, a dry switch for an autotransformer above Um 40.5 kV. An earth withstand is no longer blamed when the Um itself is above every type.

## 3.6.5 (2026-12-31)

- 深海 and 浅海 below 1024 px: frosted glass. The blur goes from 2.5 to 20 px with a little saturation, so an animal behind a card is a soft colour, not characters; the tint is a little clearer than on wide screens (0.46 on black for 0.6, 0.58 on paper for 0.7), so that the colour does show. Muted text keeps 4.5 over the strongest shark. Layout unchanged.
- The blur is written out in each rule instead of a custom property: Safari up to 18 can drop `-webkit-backdrop-filter` with a `var()`, which leaves the glass with no blur at all, on wide screens too.
- Insulation sketch: turned from landscape to portrait, Safari could keep the wide drawing in a phone's rows, too broad and too short for them. A script chose the drawing; now all are in the page and the sheet shows the one that goes with the rows, right from the first paint.
- The sketch is drawn at its own size at every width. It was scaled down to 78 % at 320, 91 % at 360 and 90 % from 1024 to 1150 px with c1 and c2 showing, and no longer stood beside its rows. Under 320 px the boxes give way instead.
- Every turn of the winding is a half circle. On a phone they were half ellipses, 8.5 by 13 and, under 390 px, 6.5 by 13, and looked pulled out in height.
- Each letter on the sketch is level with the boxes of its distance. The layout starts from the rows now; the letters used to follow the drawing and stood up to a row away.
- With coarse-fine regulation the distances are listed as they lie on the winding: c2, c1, a, a1, b, earth. c1 and c2 came last, though they are measured at the coarse winding on top. Typed values, links and the AI plugins are not affected.

- **SHZV selector grade E**, from the SHZV data book of 2025-06 (Table 4-3): a and b 670 / 180 kV, c1 820 / 250, c2 820 / 280 (LI / AC), Um 72.5 to 363 kV. It is taken when a stated distance is above DE, and can be picked on the page, with `--grade E` and in the plugins. A type with E exists on SHZV only; picking E moves another type to SHZV and says why. In oil, outside the tank or on a compound type it is refused with the reason, never turned into DE. SHZVG grade E stays named and not offered (#177): where three SHZV units would do the work of one SHZVG, a caution says to ask the factory.
- SHZV grade C, b: 365 kV LI, as in the same table (350 until the 2024 edition). SDZV keeps 350.
- **Furnace** (`--furnace`, `furnace`, or named in the line): step voltage and step capacity are held to 80 % of the rating when a type is picked, checked, refused and shown. It was only a sentence. The page has no row for it: a link carries it and the card says so.
- **Ester** (`--ester`, `ester`, or named in the line): vacuum types only on load. With oil it gave a CV type and a note that contradicted it. Cautions follow the type: natural ester sealed and blocked when cold, the 220 kV class, above it or another family to the factory, the next current when nearly full. An off-circuit switch no longer gets the on-load note.
- From 50 cases by a second tester:
  - Changing the construction or wiring keeps a stated contact that still fits. 6x5D became the Ø350 mm 6x5A when a cage was asked for.
  - Arcing in oil outside the tank with a stated earth withstand is refused for the oil, not for "above every catalogue Um".
  - A reactor switch says that an earlier choice of arcing in oil does not apply.
- From a code review of these changes:
  - Changing the wiring on the page goes through the same rule for a stated contact. A drum 5x5A moved from IV to V kept it and left no type. A type offered under 改一项就能选 keeps the stated cage size where it can.
  - Checking an existing type follows the rules of picking one. A selector grade that is lower than the stated one, or missing, does not fit (it passed). Arcing in oil on an ester-filled transformer does not fit, also when oil was asked for. The furnace and ester cautions are worked out on that type.
  - 酯类油, éster, dầu este and Envirotemp are read as ester. 非电炉变, not a furnace, 非酯油 and the like are not taken for one, and no longer let a contradicting order current through.
  - A refusal, the load names (×0.8) and the read-back from the panel say that a furnace is held to 80 %. The read-back also has the autotransformer's step-voltage caution and the furnace's operations a day.
  - An unreadable `fu` or `est` in a link is named on the page.
  - `explain_type` gives the off-circuit letter as `cageSize` or `leadArrangement`; `selectorGrade` is for on-load types only.
- From a second review, comparing picking, checking, links and the panel with each other and with 3.6.4:
  - The points where a duty goes to the factory (`须厂家技术评审`: CM2 above 2500 V, SHZV above 3300 V and the like) are held to 80 % on a furnace as well. They were compared at the full figure.
  - The read-back from the panel and `explain_type` use one set of type names, those of the language. Chinese cautions named CM2 beside VCM.
  - Against 3.6.4 only duties with 670 / 180 kV (now SHZV grade E) or 365 kV on b (SHZV grade C) change type.
- 计算过程 explains every symbol under the formula that uses it. The step capacity had no line at all, and nothing said which current its I is.
- 计算过程 names the ratings as the data books do: U_im 最大额定级电压 and P_StN 额定级容量. It wrote P_st,max, which in those books is the breaking capacity, twice as high. Figures are unchanged.
- The row for a custom range slides open and closed, and is called 自定义调压级数 beside ±N. On a linear or off-circuit switch it is the only entry and stays 调压级数.
- 深海 and 浅海 on narrow screens: half the open water at the end of the page.
- A tab that still held a job from before 短路阻抗 left the page showed the row on every reload. Such saved jobs are no longer read.
- `/plugin/`: the DeepSeek Harness sentence is shorter, and the sentence selected by hand is copied once, not twice (the hidden copy for screen readers came along).
- Short circuit from the impedance: the AI plugins take `zk`, the nameplate percentage, for two separate windings. Lowest-tap current over the impedance gives the current through the switch (IEC 60076-5, network impedance left out, so never too low), 2 s, peak 2.5 times. It is checked against the brochure figure and moves the type up where the smaller one is too weak: 100 MVA, 110 kV at 6 % needs 9.72 kA and goes from CV2 600 A to SHZV 1000 A. An autotransformer still needs the maker's current. Under 2 % or over 50 % is asked about. The page shows the row, the load and the working only when a link brings such data: ordinary impedances do not change a type.
- Frequent operation is in the AI plugins' rules: above 50 operations a day no CVT, CZ or CV, above 200 only CM2, SHZV or SHZVG, and a furnace above 500 a day goes to the engineers, generally CM or CM2 only.
- From 30 short-circuit cases by a second tester, none of it released:
  - Limits are compared unrounded. 5.0017 kA passed a 5 kA type, and 3.54 kA for 6 s a limit of 3.5355.
  - A typed rated current is raised to the lowest tap before the impedance is applied, so MVA and A give one type (100 MVA, 110 kV, 7 %: 8.33 kA, not 7.50).
  - A network level or a lone peak beside the impedance no longer pushes it out. The maker's own current still comes first, and the answer says that the impedance was not used.
  - The 30-times test for a network level leaves the safety factor out.
  - The adapter's JSON carries the same `dataWarnings` as the page and the plugins, on a refusal too, and the short circuit it was sized on.
  - An impedance on an autotransformer's link, a value written twice and a link too long to read are named on the page.
  - Current, time and peak are reviewed one by one: what the maker stated, what was estimated, what was not checked. The load shown is the one nearer its limit.
  - No step voltage or step capacity in 计算过程 off circuit. 改一项就能选 reads 调整后可选 when the contacts change too.
- Off circuit, the wiring code says what it means on the result: IV reads 线性调 (it read 接线方式); the automatic wiring in the form says it too. Under the phases of every type stands 三相 or 3 台单相 instead of 相数.
- No step voltage or step capacity off circuit: such a switch moves with the transformer dead and no brochure rates one. Its second load is the short circuit.
- From a run of 35 duties by a second tester:
  - A link with a value that cannot be read (−63 MVA, `abc`) no longer falls back to the default in silence: the card names it, and a value a type needs is asked for. Two values that contradict each other (delta with a neutral-point switch): nothing of the link is used, and the card names both. A reload keeps the note.
  - Every figure a box takes survives a reload (5001 kV was dropped).
  - A network fault level in a link is named on the page, with 短路电流 待核, instead of being left out without a word.
  - The order-data check names only the value that was stated (300 V, not "– A / 300 V").
  - Direct current and step voltage without a winding voltage: the volts are passed on, not a percent worked back from Um that then read as the customer's mistake.
  - 换用 keeps the stated contacts where it can and otherwise names the new ones (触头排列：7x6D).
  - A refused limit names the construction when one was picked. A character a box does not take marks its edge for a moment; a lone 0 is cleared on leaving the box. One low-insulation caution, not two.
  - 去填写 opens the row again (it looked for class names gone since the form was rebuilt).
- 53 duties at and beyond the limits run through the page's own form and checked against the brochures. Six answers corrected:
  - LI and AC typed the wrong way round, a1 above a, or a current under 5 A (MVA and kVA mixed up): the card says 订货数据要核对 and names the figure. With a type it no longer shows 裕度充足; without one it blamed the catalogue. The AI plugins warn about the current too.
  - The warnings about the customer's own figures are translated into Vietnamese, Spanish, Turkish and Indonesian; they were in English there. With no type they are shown as well.
  - A single stated distance (a, b, c1 or c2) above every type names that distance and the highest available, e.g. c1 660 / 230 kV.
  - An off-circuit current above the series maximum has that maximum on the load bar too (4000 A, not the listed 3000 A).
  - A neutral class raised from 40.5 to 72.5 kV because no type exists at 40.5 is named once; two cautions gave the two classes (`dutyCautions`).
- 深海 and 浅海 below 1024 px: thinner glass, jellyfish placed for a narrow screen in smaller characters, the outline of the result card no longer cut off, the links on a small pane of glass, and open water at the end of the page. Wide screens are unchanged.

## 3.6.4 (2026-12-30)

- Comments, tests, docs and old notes carry no maker's name, document number, order serial, buyer or sales figure. `scripts/leakPatterns.ts` holds the patterns; `lib/noLeaks.test.ts` runs them over every tracked file and both pack scripts over what they ship.
- The amber badge reads "Confirm insulation to earth" (待确认对地绝缘): the customer gives that figure, the equipment voltage follows from it.
- Off-circuit at 12 kV with 6 to 11 positions keeps the listed cage B. Special contacts need a catalogue row at the duty's own current (#187). WSG above 800 A is offered only when a drum is asked for (#183).
- Eleven missing cage sizes restored in the type list, special designs readable with a drawing note, never offered (#171).
- Cage withstands for VII, VIII and B at 6 to 11 positions follow cage brochure Table 3 (#188). SHZV 1200 A and 1500 A lookups ask for factory confirmation (#189). The current limit named is one that can be picked (#190).
- The header on the release notes, plugin and terms pages is composited like the selector's (#156).
- Check off-circuit phases, lead arrangements, cage sizes and drum insulation against the appropriate construction. Correct position and assembly comparisons in order replay (#171, #182–184, #186).
- Short circuit: `sc_ka`, `sc_s` and `sc_peak` take the current through the switch and are checked against the brochure figure of each family and current. A type that is too weak gives way to the next that fits, with the reason; never to a current whose withstand the book does not give (CZ 600 A, CMDI-1200). A figure over 30 times the through-current is the network level: it is not used, and the answer asks for the impedance. `explain_type` and the review give the type's withstand and recovery-voltage limit.
- The plugin's rules moved from the installed skill into the engine (`selection_guide`), so they are always the current version. A reminder comes only when the installed files really differ from the current ones.
- Check the Codex skill with `doctor codex`. Claude Code and Codex report a stale plugin once per session: Claude Code by the plugin folder it loaded, so installs from before 3.6.4 are recognised too. `setup claude` no longer fails without a `claude` command when Claude Code already reads the folder it refreshed. DeepSeek Harness keeps its own update process (#185).
- The insulation sketch follows the brochures' wiring figure: coarse winding over fine with the change-over between them, the selector arm and the output below; c1 and the distance to earth end at the output. It was drawn with the coarse winding underneath and no output. Single-phase off-circuit types no longer draw the ground through the winding (`lib/insulationSketch.test.ts`). No ground or frame behind it; the name of the distance in hand and kV stay under it, level with the foot of the last box; own measures on a phone. In Chinese a type without selector grades reads 无等级 instead of 不分级. A hairline parts the menus from the distances.
- HWDK is a vacuum switch (leaflet: 外挂电抗式真空有载分接开关, vacuum interrupters as arc contacts) and was held as oil. It is offered for the reactor mounting only; on-tank with arcing in oil now says there is no such type instead of giving a 1500 A HWDK for a 300 A duty. `--mount reactor` takes `--vacuum`, not `--oil`. HWV has 30 duties at the edges of its brochure as tests (`lib/hwv.test.ts`).
- CV and SV: the brochure (CV / SV brochure) also limits the sum of the step voltages over the tap winding, 13500 / 13200 / 13000 V on 10 / 12 / 14 contacts. On 12 contacts that is 1320 V over 10 steps (±10, linear 11) and 1200 V over 11 (±11, linear 12); 1400 V was allowed. Picking, checking a type and the limit shown all follow it.
- An off-circuit duty refused for its earth withstand names that withstand and its limit, not a lower equipment voltage.
- CMD, CZ, SV, CV, WLG and HWV have 78 duties at the edges of their brochures as tests (`lib/edgeDuties.test.ts`).
- MVA / A in the rating menu is one key on a track: click, slide or flick it. The number and the list come in from the side it went to, and the list opens on the value in force.
- The badge beside a type stands on the type's own 24 px line, level at Windows 125, 150 and 200 %. In 浅海 the dots behind the winding sketch are paler and whole at every size. The badge's frame there is a little paler.
- Load bars in the two sea themes: squares of 6 px every 8 px instead of 6 every 7, which is no whole number of screen pixels at 150 % and made the gaps take turns between one and two. The load ends on a whole square and the bar is 6 px high, not 10.

- Double bridging (VII) with 6 to 11 positions takes cage D or E again. The B default came from a PDF taken for the 2024 edition; it is the 2013 one, uploaded in December 2024. The 2021 book and the 2026 leaflet stop size B at 5 positions. A stated B opening is still checked, on the lower b of the two editions. Reversing at 170 kV, size B: b 105 / 240.
- Where the Chinese and English data books disagree, the type stays and the factory-review caution names the figure (`lib/factoryReview.ts`): CM2 above 2500 V, above 1250 kVA at 500 A or 3000 kVA at 1200 A, and at 252 kV; CZ above 900 V, 250 kVA or 13 positions; SHZV above 600 A with 16 or 18 contacts; CMD 400 A above its curve; CV2 at 40.5 kV above 200 / 85 kV to earth; a drum above its 2 s short-circuit figure; cage B above 5 positions. Checking an existing type says the same.
- CMD grade D: a and b 460 kV LI (was 490), the lower of its two books.
- A tender line naming a furnace, rectifier, ester liquid or a temperature below −25 °C carries what the selecting manual asks for. A furnace's stated maximum current no longer counts as a contradiction.
- The page rounds the step voltage to 1 mV: 1500 V worked back from a percent came out as 1500.0000007 V and moved a duty at the limit to the next larger type. Links from the AI plugins carry the short-circuit data, so the panel gives the same type as the chat. A current-and-Um duty at 252 kV and above follows the same family practice as the page.
- 66 duties on the edge of a printed limit, worked out by hand first, run on the engine and through the page's form (`lib/weakSpots.cases.ts`).
- The type switched to under 其他可选 is part of the form link (`pk=first|picked`). "Send to chat" from the DeepSeek Harness and MCP App panels gave the first type back; `read_selector_panel` now reads the picked one and names the other in `switchedFrom`. It lapses when the first type is another.
- DeepSeek Harness plugin: the page is held in memory from the start. An update replaces the files while the Harness still runs the old engine, and 9 of 14 page files were gone until a restart.
- `setup dsh` finds the Windows desktop app through its installer's record; it is not on PATH, so the command always stopped there. It asks for a restart afterwards. It names the exact version: the Harness's pnpm 11 passes over a release younger than 24 hours, so `@latest` gave 3.5.9 with 3.6.3 out.
- The image smoke test expects `selection_guide`.
- `selection_guide` also says that two tapped windings need two calls, on load and off circuit, and how to enter an overload beyond the loading guide.
- 计算过程 opens and shuts without dropped frames. The formulas are set while the fold is still shut and it opens once they and their fonts are drawn; they are measured in one pass instead of one by one; `aria-hidden` replaces `inert`, which restyled every glyph at each toggle. On a computer four times slower, the frame after a click went from 100–300 ms to 17–50 ms. Same curve and length.
- Three-phase HWDK types carry Y or D after the current (`HWDKIII-1500Y/40.5-33`), as in the leaflet's own example. A type without the letter is read as incomplete, and the other connection does not fit (#193).
- CMD 1200 A has no column in the rating table. Its selection, alternative and lookup ask for factory confirmation. For any current without its own figures a step voltage or capacity under the next lower rating is no longer counted as passed (#192).
- `altCautions` beside `alts`: what an alternative still has to confirm and the first choice has not (#194).
- An on-load type with fewer positions than the duty is `outside`, and the first line gives both counts. Unknown wiring with enough positions stays `verify_wiring` (#197).
- One middle position at ±14 or ±18 is refused as 29 or 37 positions, not 31 or 39 (#196).
- Refusals name what is really missing: WDL for single-phase cages, the listed range apart from the series limit (WSL 4000 A, WDL 6000 A), and the current or Um at which a drum's own drawing stops (#195, #171).
- CMD 2400 A: the table's 5600 kVA (2333 V) stays the limit. The full-load curve ends at about 2300 V, so a step voltage between the two asks for a factory review (#198).
- A switch on the form there and back keeps every requirement. Values whose row is hidden (a1 and c1 / c2 off circuit, b on one phase, c1 / c2 without coarse-fine, a grade on a compound or external type) stay in the form and are left out of the sizing (`liveInput`), where they used to be deleted. On-load and off-circuit each keep their own construction, grade or cage size, contact and steps. A safety factor picked by hand stays when the current basis changes. The step voltage of an order holds in current entry too: 4001 V was replaced by the calculated one, and a type was offered. +0 / −0 off circuit gives no type; it was sized on −8.
- WSG II 5×7 on delta is drawn but in no list, so it asks for a factory check. WLG VIII 4×2 at 800 A and 40.5 kV is on the list: it is offered on delta as on star, with the wiring check.
- Drums that are asked for (#171). When the usual list has none, the brochure's own dimension rows are used (`lib/drumTypes.ts`, English edition and the 2021 Chinese one): WDG and WLG in II, IV, V, VI, VII and VIII up to 2000 A, WDG with leads B up to 252 kV, WSG with leads C up to 1600 A on star. A type in the brochure but not in the catalogue list carries a factory-review caution. Seven positions in wiring II are for delta only with leads A; star with leads C has them, with its lower phase-to-phase withstand. VI is drawn at 12 kV only, whatever the summary table says. 1600 A and 2000 A drums have their short-circuit figures. Refusals name the row and the limit missed, and the cage or drum that does cover the duty. A search on auto, or for a cage, gives the same types as before.
- Off-circuit refusals keep decimals just over a limit (2400.01 A), and say that B leads are WDG only. A looked-up current without a rating names the rating it is held to (#183, #184, #189, #190).

## 3.6.3 (2026-12-30)

- Switching back to MVA converts a typed current using the same tap and winding, without applying the safety factor twice.
- Existing-type checks keep transformer duty cautions, including a rated current below the lowest-tap requirement.
- An insufficient manual Um no longer lets a lone earth test lower the automatic class.
- **Ratings corrected from the brochures** (tests in `lib/brochureRatings.test.ts`). SV used CV's internal insulation since 3.3.1: a is 100 / 50 and 90 / 50 kV at 10 / 12 contacts (was 200 / 180 LI), b in Y 100 / 50 (was 200 / 70). HWDK is 2000 V and 2500 kVA (was 6000 V, no kVA limit). SHZVG is 6000 V and 6000 / 9600 / 14400 kVA (was 4000 V and 3000–5600 kVA), with single-phase 1500, 2400 and 3600 A, and 300 / 363 kV on the single-phase frames up to 3000 A.
- **Off-circuit drum contacts** (#165, drum brochure Table 1-2 and Appendix 10–12, and the 2021 Chinese edition). WSG wiring and contact go together: II is 4×5 (5×7 on delta for 6 or 7 positions), IV is 5×5, V is 6×5. IV and V used to come out as 4×5. The second number is the operating positions, so 6×5 has five; WSG, and WDG on wiring V, used to take it for six. A contact of another wiring is refused with the reason. The letter on a WSG is the lead arrangement, always A here. Types of the wrong pairing (`WSGIV-…-4x5A`) no longer read as existing.
- **Linear contacts** (#166). A linear selector has one contact per position. A link asking for 12 positions on 10 contacts was read as such, so CV2 was checked on the 10-contact 2000 V instead of 1500 V. The contact count now follows the positions, and a type with more linear positions than contacts, or with a contact count its family lacks (`CV2III-…-14193W`), does not exist.
- **Dry types** (#167, #168). The CVT brochure rates 160 A and the CZ brochure 500 A only. CVT 200 A is offered three-phase only and never as three single-phase units; CZ 600 A only at 40.5 kV with up to 9 positions. Both are checked on the smaller current's step voltage and kVA, say so, and never read as ample margin.
- **Stated against calculated** (#169). The internal adapter holds the type, as the page and the MCP do, when a stated maximum current or step voltage conflicts with the calculated one and a step % is given.
- **Reason for a refusal** (#170). It names the largest current at that Um: 3001 A at 363 kV says 3000 A, not the general catalogue range.
- **Unstated step voltage** (#172). The page link of an answer without one no longer brings the page's 1.25 % and a guessed kV with it, which changed 7 of 18 types. The page asks for it, and an answer whose link would give another type has no link.
- **One unit's MVA in a tender line** (#173). A single-phase line of 100 MVA beside a typed total of 100 MVA was sized on a third of the current. A total that is not three times the unit now holds the type and asks; three times the unit, the line alone and the page's one-unit entry agree.
- **Loaded tertiary** (#174). The internal adapter, text and JSON, holds a neutral-tap autotransformer until the maker's maximum current is given, as the MCP did. A held answer lists no types by Um.
- **Dry types are linear** (#175). The CVT and CZ brochures give linear regulation only. Reversing or coarse-fine is no longer passed as checked, in a pick or in the check of a type, and the page says so beside the type. A dry job with a range and no stated regulation starts linear.
- **Incomplete types** (#176). `CV2III-350/…` without Y or D passed on both connections. The check now names the two complete types and asks. 0×, 6× and 9× a type, and 2× a three-phase one, do not exist.
- **a above grade DE** (#177). The refusal names the DE limit and that the SHZVG brochure lists a grade E (670 / 180 kV) to confirm with the factory; it is still not offered.
- **Y-D and series-parallel off-circuit types** (#178). 3×2, 4×2 and 5×2 have two positions (drum brochure App. 3, 5, 16 and 18; cage brochure Fig. 1) and were offered for up to five. On the page the untouched ±2 becomes +1 / −0 with these wirings. The card shows the contact's own positions.
- Y-D and series-parallel on the page: the wiring no longer comes back with five positions after a switch to on load and back, a refusal names the current that does not fit, and no linear switch is offered in its place.
- Dry mounting picked off circuit is linear once back on load; it used to come back as reversing and give no type.
- Release notes of a selection-engine fix link to their GitHub issue: a small tag with GitHub's mark and the number at the end of the note. Links to test records carry the mark in front.
- Other options: the 裕度充足 tag stays on a row while the earth insulation class is still to confirm, and 接近额定上限 no longer appears on a type with margin after a swap. The shield alone and the bare swap icon are for screens under 440 px; a side panel keeps the words.
- AI assistants: the plugin skill and the tool descriptions say how to read an order specification (ticked boxes only, ask when unclear), to stop on stated and calculated figures that disagree, and that dry types are linear.
- AI assistants: the plugin skill is rewritten around reading the data, judging the result and explaining it in plain words, without repeating the parameter descriptions. Hosts without the skill get the same rules in the MCP instructions and the DeepSeek Harness tool description. The MCP instructions stay under 2 KB, where Claude Code cuts them (a test).
- **Single-phase units in a bank.** Three phases typed beside a tender line for single-phase transformers gave one three-phase switch (SHZVIII-1000Y for three 75 MVA units). Each unit now gets its own switch (CM2I-800), with a caution that a bank needs three. A 3× type on an existing order still checks.
- Chinese cautions say 订货表 instead of OS, 最负分接 instead of 最低档 and 提高到 instead of 上靠; the ones on single-phase voltage, two-phase current and autotransformer step voltage say what to enter or check.
- 浅海 / 深海: the sharks swim a third slower, tail beat with them.
- Narrow screens: the two boxes of a pair (steps and step size, LI and AC) are the same width; their words start in line with the other rows from 440 px, and 0.625 % fits from 360 px up (it was cut at about 1152 px too).
- A public record of the tests on unusual duties: issue #179.
- WLG is named a two-phase unit, as in the brochure, with a caution on the number of units (#171).
- A refusal with the structure fixed names the drum or cage off-circuit types instead of every off-circuit type.
- SV at 72.5 kV carries a caution: the brochure gives no internal insulation for it.
- DeepSeek Harness plugin (#181): fix `value is not lossless JSON`, which rejected every successful selection and panel read. Results left the plugin with an undefined field. `npm run pack:dsh` now tries the finished zip under the Harness's rules (`scripts/dsh-smoke.ts`) and keeps none that fails; the released 3.6.2 zip does. `engines.dsh` also takes 0.4.x (tested on 0.4.0-rc.1).
- Form: three groups. Transformer, in nameplate order (on-load / off-circuit, type, transformer phases, capacity, voltage, steps × step size, winding, tap point), Insulation, and Duty (regulation, mid-positions, current basis, safety factor, switch phases, interrupter, construction, mounting). Values the user set are in ink, defaults muted.
- Capacity and current share one row: the unit in its menu switches between MVA and A and converts the number. This replaces the 选型方式 row.
- The form's menus are affectUI's DropdownMenu (MIT, `components/selector/DropdownMenu.tsx`); `MenuSelect`, `NumberCombo` and the old section files are gone.
- The header's language and theme menus are the same DropdownMenu, and the header's controls are 32 px high on a wide screen.
- Two seas under a rule in the theme menu: shallow (light) and deep (dark), drawn live in characters on one canvas (`lib/deepSea.ts`, `components/DeepSea.tsx`) under frosted-glass cards. `html[data-look]` stands beside `html[data-theme]` (`app/styles/looks.ts`, last in the cascade); the drawing loads only when chosen. A host's own light / dark still wins, printing stays light, and the plugin panels leave the looks out.
- Every icon comes from one set, Lucide (`components/icons.tsx`), instead of Heroicons. The (x) before the working stays Heroicons', as in 3.6.2.
- The swap arrows keep their 3.6.2 drawing (Heroicons); in the two seas they stand in the accent colour, on a round ground on phones.
- Single-phase switch with the bank's MVA: the caution says in plain words which setting to change, instead of asking to multiply by 3.
- Off circuit at Um 12 kV with 7 positions or more above 1000 A: the search now reaches the 72.5 kV cages, with a caution, instead of reporting nothing.
- With every value filled in, a refused duty says why (voltage above the catalogue, HV not above MV) instead of "Duty incomplete".
- Off circuit, when each limit passes but no type exists, the reason names the class, positions or current that has to give (`octcGap` in `lib/engine.ts`). It no longer prints `WSLIII-3000`, which is no type.
- +0 / −0 steps count as missing; the page used to size them as ±8.
- The tap-range data warning reads the steps in force. It read the last typed +/− (±8 on a new page), so ±6 × 4 % was reported as 32 % and ±17 × 2 % was missed.
- Single-phase units between two lines (V/v traction): the caution on a star winding says to pick delta. As a star, a 50 MVA unit at 220 kV gave 437 A and Um 72.5 kV; as delta it gives 253 A and 252 kV.
- A theme change is one cross-fade of the whole page (`crossFade` in `lib/theme.ts`, a view transition), with the sea already drawn. The ground used to turn black in one frame while the words were still dark. Nothing on the page moves between the four themes.
- Light theme: the white header has a hairline under it at all times, not only once the page scrolls.
- The Um row gives way to Auto, with the class used, when the type is not made at the class picked; it used to go on showing the picked one.
- Result card in the form's look: hairline buttons, no rules between the loads.
- With no type, the card shows how far each load is over the highest rating there is (`limits` on `SelectOutput`) and the types one change of a switch choice gives (`lib/nearby.ts`). It never proposes a smaller safety factor or less insulation.
- Menus open under their field while about six rows fit there, and line up with it; the menus of a pair take the whole column. Step counts are a grid, all on screen.
- The insulation sketch is the same size in all six languages.
- Windows draws Chinese in Noto Sans SC when it is installed, before Microsoft YaHei.
- A caution shows when the rated current × factor is below the lowest-tap current (ranges below −16.7 % at the default 1.2). The factor still starts at 1.2 on the rated current and 1.0 on the lowest tap.
- DeepSeek Harness plugin: the panel has the page's header (name, version, language, theme) and footer. Its theme menu's System follows the Harness; a theme picked there stays. Links to the terms and back keep the form, language and theme.
- Single-phase transformers: pick Single-phase and enter the MVA of one unit. Before, that figure was read as the three-phase bank and gave a third of the current unless the user multiplied it by 3, as a caution asked.
- Insulation: Um and selector grade are two menu rows; Auto says the class it came to, and each class lists its LI / AC. The withstands stand beside a sketch of the winding that lights what each one is measured between. A picked class counts when it holds the typed values; weaker classes are greyed out, and a pick made before a higher value was typed gives way to Auto.
- The result of an off-circuit type gives its across-tap LI / AC (brochure Table 3, the same lookup the type check uses) and, for a cage, its diameter in place of the construction, which already stands under the type. Um 40.5, 145 and 363 kV have no cage figure in the brochure, so none is shown.
- Off circuit on the page starts at ±2 × 2.5 % (`pickOctc`), and the current is that of its lowest tap. The on-load step count used to come along, so ±9 and more gave no type; and an untouched ±8 showed ±2 while the current stayed on −8. Going back restores the on-load steps and step %. The internal adapter keeps its own defaults.
- Off-circuit cage types: the size (A / B / D / E) can be picked on the form. In Chinese it is 外形尺寸, and the on-load grade is 分接选择器等级, as in the brochures.
- Only the grades made at the selected Um are offered. Say why when a grade moves the type from compound to combined, when a type is not made at the chosen Um, and when a Um has no such grade (363 kV is DE only; it used to blame the insulation requirement).
- Result card: name the across-tap withstand in words instead of `(a)`.
- Withstand checks: one row per distance with LI and AC side by side, only for the values entered.
- Reject unreadable or duplicate panel parameters instead of returning a type based on default values.
- Preserve the specified off-circuit contact and cage in both plugins. A fixed opening now constrains alternatives in the engine. An unlisted cage C cannot silently become a different size.
- Keep suspect input values, excluded insulation tests and unverified ratings visible when reading a panel or reviewing an existing type.
- Shorten the kV preset list by two rows. Keep the rating comparison folded and only show it when withstands are entered.
- Jump to the missing test from the result, compare requirements against the selected unit and follow pending checks on mobile.
- Identify the specific earth test and catalogue limit when a requirement exceeds the selected product range. Distinguish derived ratings from explicitly specified Um in the calculation.
- Keep the automatic Um floor with only one earth test. Report missing, inapplicable, unverified, passing and failing insulation checks per candidate in selection and panel review.

## 3.6.2 (2026-12-26)

- AI selection plugin — Tested selection and existing-type review in 150 special cases covering withstands, tap location, construction and off-circuit cage diameter. #157.
- Mobile scrolling — Keep the header fade on its own layer, avoid rebuilding formulas during swipes and glide all the way to the top from the bottom bar.
- Check both a1 withstand limits for SHZVG, CVT 160 A and CZ 500 A during selection and review. Other dry ratings retain an explicit engineering check.
- Ask for the tap location when tender text only says neutral side. Report inapplicable b, c1 and c2 inputs separately from assumptions.
- Keep Um increases in panel readback without claiming a lower class is unavailable. Remove misleading neutral, selector grade and missing earth assumptions.
- Review off-circuit current, Um, earth and internal withstands, contacts and wiring. A failed system voltage check marks the type as reference only.
- Check OLTC construction and fixed cage openings. Request the worst-tap current for neutral-end autotransformers with a loaded tertiary.

## 3.6.1 (2026-12-26)

- Sidebar 4-card restructure (`components/SelectorApp.tsx`, `components/selector/CurrentSection.tsx`, `components/selector/RegulationSection.tsx`, `components/selector/SwitchSection.tsx`, `lib/i18n.ts`, `lib/i18nTransformer.ts`, `lib/i18nWorking.ts`): split the former Duty (`工况`) section into Capacity / Current (`容量 / 电流`: entry mode, current basis, MVA/A input, current safety factor) and Tapping (`调压`: regulation/wiring, ± steps, step size `每级调压`, mid-positions last); move Phases (`相数`) into Tap changer (`开关`) directly below on-load/off-circuit.
- Form card heading polish (`app/styles/selector.ts`): restore real `600` semibold weight (`--selector-weight: 600`) and `0.5rem` bottom padding on `.card-head h2`, and place the tie-in resistor inquiry caution at the bottom of the alert list.

## 3.6.0 (2026-12-25)

- Insulation separation & direct earth withstands (`components/selector/TransformerSection.tsx`, `components/selector/WithstandRows.tsx`, `components/selector/SwitchSection.tsx`, `lib/formState.ts`): unify transformer-side withstand entry under one `绝缘水平 / Insulation level` block (`对地` + `a / a1 / b / c1 / c2`), move `开关设备电压 / Switch Um` into the Switch card with explicit `LI / AC` labels, HWDK reactor 400 kV LI table lookup, and mounting-filtered Um options; treat Switch Um as a floor that higher transformer earth `LI / AC` automatically raises without clearing either side.
- Web data sanity checks & confirmation badge (`components/selector/useSelection.ts`, `components/selector/autoFilled.ts`): wire `checkInputSanity` into the web selector so swapped `LI / AC`, `a1 > a`, `a > earth`, >25% single-sided ranges, out-of-magnitude `Ust`, and unusual autotransformer HV/MV ratios alert immediately; extend the top confirmation badge to 110 kV+ `winding_mid` taps with assumed earth insulation, and fix `autoFilledNotes` so entered earth `LI / AC` clears the "earth insulation not specified" reminder.
- Selection accuracy & consistency (`lib/dutyReview.ts`, `lib/engine.ts`, `lib/reviewSelection.ts`, `lib/transformer.ts`, `lib/cli.ts`): add `a1_LI` / `a1_AC` checks to `reviewDuty` / `explain_type`, penalize series lacking catalogue `a1` or internal withstand tables below verified series in `adequacyScore`, trigger `unresolved` on ambiguous two-winding `"neutral side"` wording when `tap` is omitted, and suppress the "multiply MVA by 3" caution when a single-phase tender line already scaled MVA.
- Visual craft & smooth transitions (`components/selector/resultParts.tsx`, `components/selector/ResultCard.tsx`, `components/TransformerPicker.tsx`, `app/styles/result.ts`): show across-tap withstand (`a`, LI / AC kV) in the result spec grid with unified LI-before-AC ordering, add bidirectional hover highlighting between the hero type string and its segment breakdown, fix `RollingType` settle-down micro-jitter (`overflow: clip`, `vertical-align: baseline`, `font-kerning: none`), eliminate iPad/desktop wiring diagram initial-load pop with a 140 ms fade-in after `useLayoutEffect` measurement, add a 240 ms scale/fade transition on topology switches (`two_winding ↔ auto`, `star ↔ delta`), refine schematic stroke weights (`1.35` / `1.05` / `1.2`), and add dark-mode top specular highlight on the result card.
- Plugin updates, README, and codebase cleanup (`plugins/oltc-selector/skills/tap-changer-selection/SKILL.md`, `scripts/oltc-setup.ts`, `lib/octcRules.ts`, `vitest.config.mts`, `README.md`, `README.zh-CN.md`): document per-host npm update commands in `SKILL.md`, add direct `~/.gemini/config/plugins/oltc-selector` fallback in `oltc-setup.ts` when `agy` is not on PATH, extract `lib/octcRules.ts` from `lib/engine.ts`, retire `app/agents/`, `lib/i18nAgents.ts`, `components/AgentsGuide.tsx`, `pickSelectorGrade`, `scripts/write-order-replay.ts`, and 8 unused utilities in `tailwind.ts`, strip retired CLI flags from MCP descriptions, scrub remaining reference names/serials from public comments/tests, rename `vitest.config.ts` → `vitest.config.mts`, and rewrite `README.md` / `README.zh-CN.md`.

## 3.5.9 (2026-12-25)

- AI plugin customer data sanity checks (`lib/inputSanity.ts`, `lib/mcp.ts`): detect swapped LI/AC withstands, `a1 > a`, `a > earth`, ~3× / ~√3× single-phase vs 3-phase bank current mismatches, >25% one-sided tap ranges, out-of-magnitude `Ust`, earth Um vs withstand conflicts, and unusual autotransformer HV/MV ratios, surfacing them in `dataWarnings` and `cautions`.
- Autotransformer confirmation badge & review (`components/selector/autoFilled.ts`, `lib/dutyReview.ts`, `lib/transformer.ts`): limit the top amber badge strictly to actionable autotransformer earth-Um assumptions below the HV class (`待确认对地绝缘` / `Confirm earth Um`), move variable-flux and near-limit overload reminders cleanly into the bottom cautions, fix `NaN common` on current-mode auto neutrals, and align the 95% threshold (`>`).
- Form options & terminology (`lib/deriveUm.ts`, `components/selector/DutySection.tsx`, `components/selector/TransformerSection.tsx`, `lib/i18n.ts`): add common voltages (`10–22 kV`, `275–500 kV`), `25 MVA` / `350 A` / `12 & 17.5 kV` earth Um / `0`-step unilateral ranges, label single-phase capacity as 3-phase bank MVA, use `调压级数 / Tap steps` for `+N/−N` controls, and enable autotransformer selection in OCTC mode to match the engine.
- Calculation working (`components/selector/Working.tsx`, `app/styles/working.ts`): choreographed expand/collapse animation (numbered dots pop in, vertical timeline spine draws downward, formula cards glide upward with staggered timing, snappy ease-out collapse with synced pane scroll-return so the bottom rises smoothly from frame 1); auto-open on wide landscape desktop (`≥1280×760`, non-embed) when no manual preference is saved, staying collapsed on narrow/single-column screens and embedded panels.
- Schematic & state cleanup (`components/TransformerPicker.tsx`, `components/selector/ResultCard.tsx`, `lib/formState.ts`): remove initial-load `.plate-fade` jump on the wiring diagram, center the autotransformer `中压出线` hotspot label directly beneath its dashed circle, and remove the retired web paste-box state machine (`lineFailed`, `everRead`, `phasesByLine`, `remapLine`) from `formState.ts`.
- Issue #154 & deep audit fixes: reset `currentBasis` on `applyLine`, pass `octc` for OCTC neutral BIL, support unilateral `+N/-0` & `+0/-N` ranges, clear default `1500 V` when step % is cleared while preserving manual Ust dropdown picks, sync `cliToForm` (`--pos`, mid=1, even OCTC `--contact`, auto `iu + --tap`, high `Ust`), preserve WSL 252 kV upgraded cage letters & upgrade 170 kV Y cage before switching to D, respect CV2 40.5 kV 95 kV AC via `minFamilyEarthUm`, handle 800 kV+ UHV neutral without `NaN`, fix `reviewDuty` for HWDK/CVT/CZ, fix `NumberCombo` editing click / `safetyK` backspace / `WithstandRows` collapse / `/changelog/` dark tooltip / desktop subpage footer / sketch keyboard focus / print CSS / MCP panel dark variables & sync hash & `sc.naming` / DSH `read_selector_panel` & `?from=plugin` / privacy `sessionStorage` wording / Windows packaging & setup quoting / HTTP MCP `timingSafeEqual` & 413 handling / scrubbed reference serials & customer names from source comments.

## 3.5.8 (2026-12-23)

- Rewrite all non-Chinese selection cautions, error messages, and footer disclaimers across English, Vietnamese, Spanish, Turkish, and Indonesian (`lib/engine.ts`, `lib/transformer.ts`, `lib/cli.ts`, `lib/formState.ts`, `lib/noteI18n.ts`, `components/selector/autoFilled.ts`, `lib/i18n.ts`) in consistent transformer-engineering language matching the form labels (removing internal terms like `list row`, `picked by hand`, `auto-filled`, `stops at`, `(CLI: --earth-um)`, and bare `OS`).
- Relabel `Y` and `D` in the result card's type breakdown (`components/selector/resultParts.tsx`) to `星点 / 分相绝缘` (`Star-point / Phase-insulated` in all six languages) so a star winding tapped at mid-winding or line-end no longer contradicts a `Delta / 角形` badge.
- Selection logic fixes: derive `earthUmKv` from stated earth withstands (`--earth-li / --earth-ac`) on two-winding transformers as well as autotransformers (excluding HWDK reactors, which use their own 400 kV LI table); mark `winding_mid` Um as assumed (`umAssumed = true`) and expose `umChoices()` down to 72.5 kV; add clear capacity-mode cautions when `phases` is `I` (3-phase bank MVA vs single-phase unit MVA) or `II` (V/V, Scott, etc.).
- Multi-language parity fixes: add missing `vi / es / tr / id` translations for `a1` withstand cautions/errors, `± steps`, kV validation, both-sides-above-363-kV errors, and `conflictingDuty`; localize the `reviewDuty.request` opening sentence across all six languages (`lib/dutyReview.ts`); remove the redundant tap-changer prefix from Step 5 working legends in `vi / es / tr / id` (`lib/i18nWorking.ts`); expand `autoFilledNotes` grade deduplication to all six languages.
- Sync the plugin skill (`plugins/oltc-selector/skills/tap-changer-selection/SKILL.md`), `README.md`, and `lib/mcp.ts` with 3.5.7/3.5.8 rules: add `tap="mid"`, `a1_li`/`a1_ac`, two-winding `earth_li`/`earth_ac`, coarse-fine `c1`/`c2` and multi-phase `b`/`c2` scope, single-/two-phase capacity guidance, `umChoices` reporting, and Node 22.12+ requirement.

## 3.5.7 (2026-12-22)

- Medium-width result card (`640–1023 px`, side-by-side `@container (min-width: 40rem)`): lift the phone-only `15 rem` SVG height cap, widen the sketch column to `clamp(16.5rem, 36cqi, 22rem)`, and let the wiring diagram fill its box cleanly without pushing the card taller.
- Soften `--bar-fill` (load bars and step-5 share bars) to a cleaner light cobalt (`#4788c7` light / `#4f8ec9` dark) so the bars stay subordinate to the type and duty figures while keeping WCAG graphic contrast; restore the pre-`2faddc0` sky-blue palette on the `/changelog/` activity chart (`#0369a1` / `#bae6fd` light, `#4fb6f0` / `#17324a` dark, and `#0284c7` area gradient).
- Tighten `.plate-hero` vertical spacing on `≥640 px` screens (`padding-top: 1.375rem`, type `margin-top: 0.875rem`, segments `margin-top: 1rem`), equalize `.result-dock` top/bottom padding (`0.875rem`) for vertical centering, and remove the redundant copy action from `其他可选` so each alternative shows only `换用 / Use`.
- Withstand voltage checks (`c1 / c2` and two-phase `b / c2`): align `statedDistances`, `dutyReview`, and `formSelectInput` with the brochures so `c1 / c2` apply only to coarse/fine (`G`) regulation and clear when switching away from coarse/fine; include phase-to-phase `b` and `c2` for two-phase (`II`) units and clear them when switching to single-phase (`I`).

## 3.5.6 (2026-12-22)

- Selector grade: hide on non-in-tank mountings (on-tank / external compartment HWV carry no grade letter), clear `selectorSize` when switching to compound or non-in-tank mounting, and ignore stale hidden grades in `formSelectInput` (`supportsSelectorGrade`).
- Mobile scroll performance: move `ResultDock` visibility tracking out of `SelectorApp` into `ResultDock` so crossing the result card never re-renders the whole page mid-scroll; toggle `TopBar`'s `data-scrolled` attribute directly in a coalesced animation frame instead of running `querySelectorAll` and React state updates on every scroll event; skip desktop scrollbar pointer/scroll handlers on touch / narrow screens; stop locking `html`/`body` to `overflow: hidden; 100dvh` on mobile document pages and use `100svh` on narrow screens to avoid Safari toolbar relayouts; coalesce open-menu reposition on scroll.
- Safari / WebKit KaTeX formula alignment: keep `.wk-eq .katex-html > .base` inline with a zero-width break point between bases so fractions, `=` signs, and results share one baseline instead of drifting 1–2 px on iOS Safari while still wrapping after `=`.

## 3.5.5 (2026-12-21)

- MCP plugin replies no longer return a parameterised `page` URL (`?lang=...#...`) or instruct the assistant to append a 「完整计算过程」 web link in chat (`lib/mcp.ts`, `tap-changer-selection` skill); the side panel and web page already show 计算过程 (`web` stays in `structuredContent` and the Claude Code sidebar block).
- `/plugin/` demo now uses Antigravity in place of DeepSeek Harness and shows the calculation steps for both examples: SFZ-240000/220 → SHZVIII-1000Y/72.5B-10193W, then OSFSZ-240000/220 autotransformer → 3xVCMI-800/170C-10193W, 计算过程 opened in the side panel each time; Chinese 28.2 s, English 28.35 s, both 1600×1040 at 60 fps (`DEMO_H`), posters re-made, alt text names Antigravity.
- 计算过程 toggle icon: Heroicons `VariableIcon` (x in brackets) instead of `CalculatorIcon`, whose keypad blurred at 18 px.
- Styles in TypeScript, no Tailwind or PostCSS build: each area's sheet is a `css` string in `app/styles/*.ts`; `app/styles/index.ts` lowers and minifies them with lightningcss (Tailwind 4's own browser targets) and the site serves them as `/app.css` (`app/app.css/route.ts`, static at build, hashed link). `app/styles/tailwind.ts` keeps the reset and only the utilities in use, as Tailwind 4.3.3 compiled them; `lib/styles.test.ts` fails on any class a component names that no sheet defines (it found six dead ones, removed). The swell masks are data URLs from `app/styles/swell.ts`. 40 views (8 pages, light/dark, 1440/390, menu and 计算过程 open) match the Tailwind build pixel for pixel.
- IBM Plex through next/font (`app/fonts.ts`): same subsets and unicode-ranges, Latin Sans preloaded, hashed and cached with the build. The MCP panel takes its CSS from `app/styles` directly, so `pack:mcp` no longer needs a page build.
- The MCP bundle now stores the panel HTML once. The pack checks for duplicate copies.
- `lib/packAudit.test.ts` packs into a temp folder (`OLTC_PACK_DIR`), so `npm test` no longer overwrites the `pack/` that `npm publish ./pack` sends; `lib/panelCss.test.ts` covers the checks.

## 3.5.4 (2026-12-21)

- Autotransformer stress bench (`lib/autoStress.test.ts`): 48 duties written as customer inquiries from IEC 60214-2, published maker guides and public tenders; hand-worked keys, then five blind agents answered through the plugin. Every row also checks the page link opens the same type.
- MV-line taps regulating HV, MV held (IEC 60214-2 §5.2 fig. 4b): `--tap mv-line --regulates hv` takes the MV current on every tap and the variable-flux step at the top tap, as the junction-MV path with r = 1 (230 MVA 230/115 ±8×1.25 %: 1154.7 A / 922.2 V, was 1283.0 A / 829.9 V). The page shows 调压侧 for 中压出线 too, its own field (`autoRegLine`, hash `arl`, default MV) so older links keep their meaning.
- Autotransformer earth withstand (`--earth-li/-ac`) alone sets the switch class (`umForEarthInsulation`): 550/230 at a junction is 126, not the 170 floor; the "not given" caution goes.
- 330 kV-class neutral grade step now reaches Um 170 (was ≤ 126): a stated 170 on a 400/110 kV auto neutral gives SHZVGIII-1300Y/170D-10193W.
- Autotransformer neutrals pass `tapWindingKv` = HV, so the 330 kV-class grade step and the 400 kV-class SHZV preference apply. r2Engine and autoBench case 29 updated (72.5B → 72.5C).
- Page link on the current path: the step % is scaled until the page's own Ust equals the stated one; an autotransformer without HV/MV used to read 500 V as 3143 V on the 220 kV default.
- A stated Um is compared by its catalogue class (`catalogueClassOfUm`: 123 → 126, 24 → 40.5); an assumed autotransformer neutral class sets no rule floor.
- Tie-in resistor caution on an autotransformer follows its HV voltage (`autoHvKv`), as a two-winding job follows its winding: a stated withstand setting Um 126 on a 230 kV job dropped it; Um only when no HV is given. An a0 in `line` with an explicit `kind two` (HV line-end tap) no longer makes the page link an autotransformer junction.
- Neutral 126 kV caution drops "Brazil often uses 72.5 kV" for "many projects use 72.5 kV"; tap-point mismatch errors list the tap points per kind and how to enter an HV line-end tap; `review.request` follows `lang`.
- Skill: `regulates` with junction and mv-line, one unit's MVA for a bank, HV line end as two-winding line end, maker figures in `os_imax` / `ust`, US reduced capacity as `basis rated` (not at a neutral), loaded tertiary asks for the worst-tap current.
- Palette: one cool grey scale and one cobalt (#2864a8) with status colours only where the user acts; 裕度充足 keeps its green, calmer; dark mode rebuilt on charcoal layers with softer text and accent; the select arrow, language-menu shadow, phone dock button and changelog chart follow the theme.
- Page font back to IBM Plex Sans with the system Chinese face.
- Polish: the app name is semibold and the version number, navigation and 裕度充足 badge are regular. A click on a field's label or blank space no longer opens its menu (only the control does). 计算过程 and the card foot line up with the card's text edge. 其他可选 is a captioned list on hairlines: each type with family (when it differs), Iu and Um, 换用 shown at rest, copy beside it. Pane scrollbars show while scrolling or with the pointer on the bar, not at every mouse move. Badge green clearer, control frames and dot paper lighter. Release-note kinds keep their green / blue / orange marks.
- Second pass: 其他可选 drops the count and row hover; each row has one framed group (换用 | copy) drawn like 复制型号. The 计算过程 comparison bars stop at 8 rem with room before them. The plugin page keeps its chevron to the demo; hover only darkens it, no disc. The title, install box, links below it and demo chevron share one centreline.
- 其他可选 drops the Iu / Um line (it repeated the name); the name stands alone in one ink.
- 其他可选 on phones: two bare icons instead of the framed pair. Step 5 legend drops 开关 / switch (the step title already says the type's ratings).
- Tie-in resistor caution is a reminder, not theory (2026-12-21 Eric): "正反调/粗细调是否要加电位电阻需按绕组电容核算，订货时请提供调压绕组布置和电容。" The limits from the technical data (35 kV combined, 15 kV compound) stay in the engine comment; 110 kV only gates where it shows.
- The missing data reminder matches the margin badge in size and shape, with an amber outline icon and a soft amber background. Both badges have more padding. The reminder fades in gently and details stay in the cautions below the result. Near the current rating, the cautions also ask for the overload current and duration.
- Dropdowns open already on the current value (the scroll is set before paint; it used to show the top for a frame and jump). The frame unrolls from the control, rows ripple out from the value, and the list folds away on close.
- Greys are neutral in light and dark (the slate-blue tint is gone; cobalt is the only colour that marks something).
- Pre-release polish: snappier native-feel dropdowns (160 ms open / 110 ms close, viewport clamp, NumberCombo Home/End/PageUp/PageDown); unified wiring-diagram scale (MIN_BOX_W 204) and eliminated initial load size jump; tightened step-5 bar gap; medium weight (500) on alternative types; calmer dark-mode cobalt (#6096d4); trimmed MVA and current menus to 12 options and added 0.625 % / 1.78 % step presets; smooth WebGL fade-in on `/plugin/` background; tie-in resistor note asks for layout and capacitances with the inquiry.

## 3.5.3 (2026-12-20)

- Each calculation step aligns its heading with the numbered circle throughout the reveal.
- The regulating winding and tap leads share a stroke width. The arrow meets the contact at its edge and the return wire ends behind the pivot.
- Manual installation and download links on the plugin page now change text color on hover and keep their original click area.
- The web calculation shows how the line-end insulation class is chosen just before the final comparison with the selected model. Neutral Y omits this step and retains its cautions.
- Each equation shows its result once and wraps after equals signs with extra spacing. The numbered steps stay connected as formulas wrap or expand. Long variable-flux expressions fit narrow phones.
- The installation command checks the destination and preserves unrelated files during updates.
- MCP / DSH answers drop `formulas` and carry `page` (`https://oltc-selector.vercel.app/?lang=…#<form>`); the instructions, tool description and skill say to give the link once and not write out the working, which the page's 计算过程 shows. The CLI JSON keeps `formulas` (`formulaSteps` feeds both).
- Public page address: the form hash is read, then dropped; the job is kept in `sessionStorage` for a reload (`useFormUrl`). Frames (DSH, MCP App, `OLTC_EMBED`) keep the hash, which their hosts drive and read. The first 1.2 s after load take the language and a restored job without the change animation.
- Result card: folded 计算过程 (`components/selector/Working.tsx`), the MCP's working as structured steps (`formulaSteps` in `lib/working.ts`; `formulaLines` now maps them, same Markdown). KaTeX loads on idle or on open; symbols named in six languages (`lib/i18nWorking.ts`), one comparison per line on phones with percentages and bars only on wider screens, open state kept in localStorage.
- Type change: the parts row, loads and type data no longer remount and hop; each changed value cross-glides with the type's roll (`Swap` in `resultParts.tsx`, 380 ms), cells keyed by part, new cautions come in on the same beat.
- AI plugin install from npm, no git or GitHub (#149): `npx -y oltc-selector@latest setup claude|codex|workbuddy|antigravity|dsh` (`scripts/oltc-setup.ts`, run by `oltc-mcp setup`). The npm package now carries the plugin as a marketplace root (`market/`); setup copies it to `~/.oltc-selector/market` and has `claude plugin` / `codex plugin` / `agy plugin` add it as a local marketplace and install (Codex first drops an older GitHub source of the same name; WorkBuddy prints the two `/plugin` lines to type; DSH adds `oltc-selector-dsh@latest` to the desktop profile, which needs the app quit). Tested in clean Claude Code 2.1.311, Codex 0.164.0 and a copied DSH desktop profile.
- `/plugin/` sentences rewritten: each agent's own command, a note to start a new chat, Codex asks for sandbox permission, DSH names `plugin_manager`. Before, WorkBuddy / Claude Code / Codex shared one sentence naming a GitHub marketplace; Codex given it searched its own store and answered with Claude Code slash commands. The unused `installAsk` copy is gone.
- Two-winding delta: 「开关位置」 no longer shows 中性点, which could never be picked there (was greyed out) (#148).
- Phones use the page's own menu list too, no native picker (#147); rows are 2.75rem under `pointer: coarse`.
- Chinese cautions for an auto-picked Um or selector grade read 「已自动按 … 选。」.

## 3.5.1 (2026-12-19)

- Autotransformer with the switch at the series winding's MV end: 调压侧 (`--regulates hv|mv`). MV means HV held: the HV current on every tap and the variable-flux step at the top MV tap.
- Wiring sketch: every label in one typeface (the system Chinese font) at medium weight; Plex for the Latin beside it ran heavier than the Chinese.
- AI selection plugin: the `select_tap_changer` JSON adds `formulas`, the working with the figures put in (rated current, lowest-tap current, selection current with k, step voltage, step capacity, each against the type rating, then the Um rule; common-winding current for neutral-end autotransformers). `formulaLines` in `lib/cli.ts`, inputs from the new `DutyBasis.calc`. The MCP instructions and the skill tell the AI to relay every line. The web page gets none: its bars already show duty against rating.
- Autotransformer, switch at the junction or in the MV line, no Ust given: constant flux, so the rated-tap Ust stands; the caution shows only when the type covers less than 6 % above it (a maker table ran +5.7 %) and names the limit (`autoStepNote` in `lib/transformer.ts`). Checked against a +6 % re-run on 443 duties. Lowest-tap current checked tap by tap for every tap point (420 duties) and against MR General Section example 2.
- Cautions: 27 English templates shortened, with their vi / es / tr / id rules in `lib/noteI18n.ts`, so each fits one line at desktop width (measured at 1280 and 1440 px); the Chinese maker-review line too. The maker-review list says `CM2 Ust > 2500 V`.
- Wiring sketch, tap changer at mid-winding: the regulating winding's free end ran down to the return wire and read as a short. Free ends now stop at the last tap; only the line-end slot keeps the full lead, where the main winding joins it.

## 3.5.0 (2026-12-18)

- Claude Code sidebar: the plugin's `sidebar/sidebar.ts` hooks module (loaded through `hooks` in `.claude-plugin/plugin.json`) opens the selector page in the desktop app's browser pane on each `select_tap_changer` answer, as the DSH panel does. The MCP answer adds a second small text block `{ ok, model, web, lang, naming }` for it; the first block stays the CLI's JSON. Terminal and other agents keep the text answer.
- Result tag 「需要提供更多参数」 beside the margin badge when missing data could change the type. The planned 「请核对订货表和接线图」 and 「不满足工况」 tags were dropped: most selections have no OS or wiring diagram, and a type that does not fit is not given. The MCP still reports `verify_wiring` / `outside` for `explain_type`.
- Automatic selector grade: Um 170 kV defaults to C (was D).
- Claude Code sidebar is in testing. Plugin test in Claude Code: 30 unusual autotransformer duties, all right (#144). Fixed what it found: the MV-line caution named 230/121 kV on any MV line; the single-phase line note read as 3 × MVA; a Um that is not a class of the type is said in one plain line; a plus-only range (`230+16x0.625%`) is read as +16/−0; the `tap` description names junction and mv-line in both languages.
- `选择器等级` is back (removed in an earlier release), now as its own row in the switch card (on-load combined types): Auto or grade B / C / D / DE, passed to the engine like `--grade`. `绕组绝缘水平` stays Auto / withstand values. Both can be given: the picked grade is the floor and stated withstand values raise it, with a caution.
- New a1 withstand (between selected and preselected taps): `--a1-li` / `--a1-ac`, MCP `a1_li` / `a1_ac`, page row 「a1 调压级间」. Checked against the brochures: CM, CM2, CMD, SHZV, HWV 150/30 kV; CV2 200/50 kV. Series without a brochure a1 (CV, SV, SDZV…) get a caution that it was not checked.
- c1 / c2 rows show only for coarse / fine regulation on the page (the engine still checks stated c1 / c2 as before).
- Tap position `winding_mid` (「绕组中部」, `--tap mid`): line-end current and step voltage, insulation to earth defaults to the line-end class with a caution; a lower stated class is taken without the "below the winding class" note.
- When a duty cannot be sized for lack of data, the card shows 「需要提供更多参数」 and what to add. A junction-tap autotransformer with no stated insulation to earth now takes the MV class, at least 170 kV and never above the HV class, instead of the HV class (which gave a 300 kV DE type needing a special review). The card tags it 「需要提供更多参数」; 400/220 kV no longer refuses (252 kV).
- Every value filled in automatically gets its own caution (earth insulation, selector grade). Chinese cautions say 开关设备电压, write grades as 「D 级」, and no longer end in 「请以订货规范为准」.
- The AI selection plugin checks an existing type against the duty (`explain_type` with `duty`) and lists the data still needed.
- When the OS current or step voltage is far off the calculation, the page and the plugin hold the type until it is checked.
- When an autotransformer line gives no tap point, the plugin lists each tap point's current and step voltage instead of a type.
- Tested 30 autotransformer duties (#143, `lib/autoBench.test.ts`). Fixed: a single-phase autotransformer line read as two-winding; a range with a percent on the `--iu` path; a false "below the HV class" note.
- Autotransformers at Um 40.5 kV and below may take compound types (a 20 kV YNa0 regulator takes `CVIII-350D/40.5`).
- Result card at medium width (card 30–40rem, as in the Claude Code sidebar): the type's data in three columns instead of two. From 640 to 767 px the language and theme switches keep to the right edge (they sat next to the title while the page links are in the footer).

## 3.4.1 (2026-12-16)

- Double-bridging (`VII`) cage OCTC selection (6–11 positions, 72.5–126 kV) now follows the latest 2024 Chinese brochure (`B` cage, e.g. `WSLVII-600D/72.5-10x9B`).
- Swapped middle-positions (`中间位`) above step percentage (`单次调节比例`) in the duty form, aligned timeline dots with a breathing glow on the current release, and refined scrollbar alignment and dropdown spacing.

## 3.4.0 (2026-12-16)

- Retired the standalone `oltc` CLI; the npm package now ships only `oltc-mcp` for the AI Agent Plugin. The `/plugin/` page updates the DSH download label to **DSH插件下载** / **Download DSH plugin** (without version or file size), improves desktop optical centering, and adds an auto-fading thin pill scrollbar.
- Verified 390 duties and 451 catalogue keys to fix boundary selection and type lookup gaps (#137).
- Current slightly above a rating now steps up (e.g. 350.01 A no longer picks 350 A) with cleaner current formatting in selection reasons, and step voltage, capacity, and insulation upper limits are strictly enforced.
- Cage OCTC selection checks actual operating positions (18 positions no longer picks a 17-position switch), and listed three-phase 3000 A cage types are supported (verify brochure cage diameter for double bridging).
- The AI Agent Plugin recognises listed WDL types, rejects invalid tap codes (including dry-type `CZ` and reactor `HWDK`) and selector grades, and preserves line-end position and asymmetric tap ranges (such as +4/−12) in the panel.

## 3.3.3 (2026-12-15)

- The website and plugin now adapt to different window widths, with consistent mobile form text and spacing and smoother menu and scrollbar transitions.

## 3.3.2 (2026-12-15)

- Wide-screen independent columns now show a quiet thin pill scrollbar while hovered or scrolling (hiding again 700 ms after scrolling stops, 0 px layout shift) so it is always clear which column is moving (**Eric**).
- `/plugin/` hero cleanup: dropped Kimi Code, renamed Other MCP to 通用 MCP / General MCP, removed the 3-step text strip, right-aligned Manual installation (and matching offline package) directly under the card with a smooth bidirectional expand/collapse drawer and unified typography, restored the four watermarked special-duty cards, and extended the card's right edge by 12 px on desktop for optical balance (**Eric**).
- `scripts/pack-dsh.mjs`: excluded `/plugin/` (and its 7 MB demo videos) from `oltc-selector-dsh` so the offline zip stays at ~1.0 MB.

## 3.3.1 (2026-12-15)

- #133: longer usual-value lists. Rated kV adds 69, 138 and 330 (every `SNAP_UN` nominal); current 100–3000 A (13 values); MVA the IEC R10 steps 10–500 plus 180 / 240 / 360 (20 values).
- 自定义 sits outside the scrolling rows in every list (`.menu-list` frame, rows in `.menu-scroll`, `components/selector/menuScroll.ts`), on the edge next to the field: top when the list opens below, foot when above. A sticky row inside the scroll let numbers leak past it and jumped at the scroll's end (**Eric**: 「和其他tab一样那个固定可见」, 「为什么这个自定义不是靠近input」, 「数字会偶尔在自定义上方漏一点点」).
- #131: iOS zoomed on any tapped field. The phone rule `select, input { font-size: 16px }` lost to `.row-control`'s 14 px; a rule at the end of `globals.css` now sets 16 px on fields, `.row-control` and `.combo-mirror` for widths under 640 px and any coarse pointer (iPad, phone held sideways).
- #132: the change-over selector caution above 110 kV drops 「报价时列为可选」 / "quote it as an option" (en, zh and the four `noteI18n` languages).
- Result change moves smoothly (**Eric**: 「自然过渡」): `RollingType` aligns unchanged structural parts (`family - current / Um - tap`) and glides only changed characters over in place with a soft cross-fade (old up and out, new up and in, capped wave stagger, no empty frame). Segments, data and sketch rise 0.375rem into place, drawn from the first frame.
- Wide-screen independent two-column scroll (**Eric**: 「在宽屏模式下让两列分别下滑」): at ≥ 1024 px `.selector-page` locks to `100dvh` with `.form-col` and `.result-pane` scrolling independently (including outer margins, so no dead scroll zones); `TopBar` shows its bottom shadow when either column scrolls; phones, embed and print stay unchanged.
- Clicking empty space or label text inside a field `<label>` now closes an open `NumberCombo` or `MenuSelect` menu cleanly instead of forwarding a synthetic click that immediately reopened it (**Eric**).
- Full-family brochure withstand checks (**Eric**):
  - Off-circuit (OCTC): added `WSL` (cage brochure Table 3 & 4 — `IV Y/D`, `II Y`, `V`, `VI`, `VII`, `VIII`) and `WSG/WDG` (drum brochure Table 3 & 4) internal `a` & `b` and earth withstand checks (`40.5 kV` 85/200, `72.5 kV` 140/325 kV), `--b-li` / `--b-ac` in CLI and `b` row in `WithstandRows.tsx`. Operating positions map accurately (`8` → `9x8`, `6–11` → cage `D` Ø600, `12–17` → cage `E` Ø750, `A` ≤ 800 A); `VI` auto-picks `3x2` without Y/D; stated `b` exceeding star-neutral withstand automatically upgrades to `D` full phase insulation (`WSLIV-600D/72.5-9x8D`).
  - Non-grade & combined OLTC: wired official brochure internal (`a / b / c1 / c2`) and per-family earth withstand tables for `CV2` (CV2 brochure), `CV / SV` (CV / SV brochure), `HWV` (HWV brochure), `CVT` (CVT brochure), `CZ` (CZ brochure), `HWDK` (HWDK brochure), and `SHZVG` (SHZVG brochure C `b` = 365 LI), fixing dry-type `CVT / CZ` inheriting `CV2`'s 200/50 kV `a` ceiling.
  - Referred to simply as the catalogue list (目录表) in README, MCP and docs.
- #135: Live-tested 20 edge-case duties with Codex on ChatGPT Astra 6.3 Medium and fixed the gaps found: added `--earth-li` / `--earth-ac` (`earth_li` / `earth_ac` in MCP) so agents can pass earth BIL/AC directly without guessing Um, fixed dry-type `CZ` linear `2N+1` position counting (`±2` → `5`, not `7`), updated error and assumption wording for families without selector grades, sharpened MCP parameter descriptions and skill instructions, and added `"openai/outputTemplate"` metadata.
- AI panel / URL pre-fill never leaves a dropdown blank (**Eric**): `DutySection` now renders an option for non-preset `± 级数` (e.g. `±2` / `±3` on W or `±7` on G) and out-of-list `+N / −N` (`0` or `> 17`), `SwitchSection` guards `preferStructure` against mode mismatch, `MenuSelect` falls back to the raw value instead of empty text, and `cliToForm` + `formUrl` now forward `--earth-li` / `--earth-ac` (`eli` / `eac`) and non-GB IEC `Um` classes (`36 / 52 / 123 / 245 / 420 kV`).
- MCP side-pane scroll overflow (**Eric**): locked `html, body` to `100%` without outer scrolling, added `position: relative` on `.mcp-panel-body` and `.plate-badge` so `sr-only` text inside alternative rows can no longer push the outer frame 315 px past the footer into a blank grey band, and switched `ResultDock`'s scroll listener to `capture: true` so it responds to `.mcp-panel-body` scrolling.
- Plugin page polish & update reliability (**Eric**): added symmetric thin scrollbar (`scrollbar-gutter: stable both-edges; scrollbar-width: thin`) on `/plugin/` and dropped the trailing full-width `。` on the Chinese subtitle so the hero sits visually dead-center on Windows; matched the offline download link to the selected agent (`DeepSeek Harness` zip only for DSH, standalone `oltc-mcp.js` for Kimi/MCP, hidden for online plugin-marketplace hosts); added npm registry fallback in `lib/mcpUpdate.ts` (pointing to `/plugin/` on Vercel) and reminded agents in `SKILL.md` to surface `update.available` notices.
- Plugin page swell: 12 s per period instead of 40 s (**Eric**: 「完全看不出动」).
- AGENTS.md: release notes are written with every change and wait for Eric's check before the tag.

## 3.3.0 (2026-12-15)

The new AI plugin page makes installation easier.

- Choose your AI agent, copy the install prompt into the chat and confirm the installation. Manual commands and the DeepSeek Harness offline package are available below the prompt.
- Scroll down to watch the demo. Each example includes a prompt to copy, a wiring diagram, the selected type and the reason for the choice.
- The page moves to `/plugin/` (Eric: "页面现在还是叫 DSH"); `/dsh/` and `/mcp/` forward there keeping `?` and `#`, because published plugins and npm packages link to them. Footers, the header, plugin manifests, READMEs, docs, the DSH package's homepage, the MCP update notice and the demo video (`public/plugin/`) follow.
- MCP App: `select_tap_changer` carries `_meta.ui.resourceUri` (`ui://oltc-selector/panel.html`, `text/html;profile=mcp-app`) and an Antigravity `aux_pane` entrypoint, so hosts that support MCP Apps open the selector beside the chat. The panel is `scripts/mcp-panel.tsx` (the page's `SelectorApp`, embed build) bundled into one offline HTML by `pack:cli`; **发回对话 / Send to chat** posts the form hash, and the new read-only tool `read_selector_panel` reads it back (type, reasons, cautions). A call with no duty only opens the panel. `web` and `lang` are panel-only: the text the model reads leaves them out. New dev dependency `@modelcontextprotocol/ext-apps`.
- `/mcp/` and `/dsh/` are one page (`DshGuide`); the header has one link, 「AI 选型插件」 in Chinese (was 「AI 助手插件」).
- 单次调节比例 is a `NumberCombo` like capacity and current.
- 开关对地绝缘 keeps a value from a link or the AI that is not in the usual list (it showed blank).
- `cliToForm`: Um 24 kV maps to rated 20 kV, so a CLI call with only Um 24 fills the panel.
- Step % and current lists: six usual values each (step 1, 1.25, 1.5, 2, 2.5, 5 %; current 200–1500 A), and 自定义 is held at the foot of every number list so it shows even when a short window makes the list scroll.
- Speed: the transformer sketch remembers each fitted view box (measuring forced a page layout in the middle of every change, up to ~100 ms); the sticky result card reads its height on resize, not on every scroll; the plugin page pauses the animated background off screen; the top bar outside the selector is solid instead of a 94 % blur redrawn on each scroll frame.
- Phones: CLI flags in release notes may start a line (`<wbr>` before each), so 2.6.0's run of flags no longer pushes 更新记录 wider than the screen; /dsh/ drops the DSH guide link at the bottom.
- 绕组绝缘水平 → 填耐压值: the a / b / c1 / c2 rows slide open and shut (`.row-reveal`, grid rows 0fr → 1fr with a fade; `inert` while shut; none with reduced motion) instead of jumping in (**Eric**). 3.2.1's shunt-reactor note is rewritten in plain words (**Eric**).
- Release notes: plain, short lines without the same opening verb on each (AGENTS.md updated); 3.3.0 gets a screenshot of the new plugin page.
- Plugin page background: one swell per screen (steep front, long back; the mask period spans two screens, 40 s per loop) over a fainter, slower second swell for depth, broader mesh noise, and a dimmer screen in both themes (**Eric**: 「一个页面就一个浪」).

## 3.2.1 (2026-12-13)

More DeepSeek Harness runs and plugins for other agents (**2026-12-13 Eric**).

- The MCP tells the AI not to show the oltc command line unless asked.
- Plugins for Claude Code, Codex, WorkBuddy and Google Antigravity: one folder, `plugins/oltc-selector` (the MCP server through npx plus a `tap-changer-selection` skill), with `.claude-plugin/`, `.codex-plugin/`, `.antigravity-plugin/` manifests (Antigravity reads `mcp_config.json`) and marketplaces at the repo root (`.claude-plugin/`, `.codebuddy-plugin/`, `.agents/plugins/`). Installed in a clean Claude Code and Codex on 2026-12-13; WorkBuddy reads the Claude Code format. The DSH page shows the four as one row to pick from with one command block, using each app's own icon; Antigravity installs from a clone (`agy plugin install ./oltc-selector/plugins/oltc-selector`) (`components/OtherPlugins.tsx`, marks in `public/brand/`).
- 15 DSH runs of types (5 common, 10 special): 12 gave the CLI type on the first call. From the other three: `--range` now takes `±8x1.25%`; the MCP `series` names the Chinese wirings (VIII 串并联); `phases` says a single-phase transformer goes in `line`; `mid` says to leave it out unless the spec names it.
- DSH plugin: `engines.dsh` also takes 0.3.x (0.3.0-rc.1 refused to run 3.2.0).
- Shunt reactors above Um 72.5 kV are sized as transformers at the neutral (the list sells SHZV / CM there); HWDK reactor-type up to 72.5 kV (MCP `mount`, CLI help).
- DSH panel: a new type cross-fades in (`.plate-fade`) instead of a hard cut; off with reduced motion. Landing hero: one install sentence to copy on /dsh/, equal button padding, /mcp/ 内网部署 scrolls smoothly.
- DSH page: the special-case types from the MCP page (`LandEdges` in `components/Landing.tsx`).
- Release pictures: 3.2.1 is the plugin section; 3.2.0 keeps the dark pages on a light grey ground (near-black was too dark, **2026-12-13 Eric**). Notes say AI agent, not AI.

## 3.2.0 (2026-12-13)

DeepSeek Harness runs of real cases (**2026-12-12 Eric**), phone and landing polish.

- Dark mode (**2026-12-13 Eric**): a theme switch after the language button (follow the system, light, dark), on every page and on phones. Colours go through a few roles (`--surface`, `--surface-2`, `--surface-3`, `--ink-rgb`, `--shadow-rgb`, `--on-ink`) with dark values in `html[data-theme="dark"]`; `THEME_INIT` sets the theme before paint. The DSH plugin passes the Harness's light / dark as `?theme=` and follows a switch by message, without reloading the panel. Print stays light. The 3.2.0 release picture shows the dark pages.
- CVT is linear only: ±N is 2N+1 positions (±2 is `…-0905`, was 0907); the type check refuses a CVT above nine positions, the explainer reads 0909 as pitch 9 + 9 positions, and the Fig. 3-3 caution no longer shows for CVT, CZ and HWDK. The result caption reads 9 under 0909, not 909.
- Off-circuit ±N on the page is N+N+1 positions (±2 showed 7 beside 6x5A).
- DSH plugin panel: the same type as the tool for line ranges, Um, linear ±N and positions; an off-circuit call without a range shows the CLI's ±2 type; no panel for a call the tool refused.
- MCP: `mount=reactor` says it is the shunt reactor (电抗器), so an agent sizes a reactor with HWDK.
- Narrow card: seven type parts on two lines; the bottom bar watches the result card itself.
- MCP and DSH pages: three privacy facts on a light panel with a faint dot grid (no heading, icons in the accent; a dark one was tried and dropped); the MCP page lists four special cases with their real types; the explain example is a type that exists (`VCMIII-500Y/72.5B-10193W`). DSH page video remade (40 s).
- Fonts: `app/fonts.css` declares Plex latin / latin-ext / vietnamese with their unicode-range (the per-subset @fontsource files had none, so every visit fetched all 18 faces, 250 KB). A Chinese or English page now fetches 6 (115 KB); full load on a throttled phone 3.4 s → 2.7 s. Taps were profiled: about 10 ms each, no hot spot.
- Header on the selector page: the title on the cards' text edge, the language button ending on the cards' edge (**2026-12-13 Eric**).
- Release notes: the blue dot marks the current release, not the ones with a screenshot.
- README (en, zh) rewritten in plain words: a desktop shot in a window, two phones, four ways to use it; the hero SVG and old phone PNGs removed.

## 3.1.0 (2026-12-12)

Phone and DSH plugin UI (**2026-12-12 Eric**), and the current basis on 按电流 (#124).

- 工况: 选型方式 is a plain select; 选型电流 and 电流安全系数 sit in 工况 on both entries; a typed current is the picked basis × k (`typedDutyA`); the CLI's `--iu` takes `--basis` / `--k`.
- Narrow screens and the plugin: result first, type on one line, smaller sketch, tighter rows; the bottom bar is one line (type, shield, copy, arrow) and rises in; the embed build drops the header and foot links.
- Result: 真空复合式 under the family; a combined type's grade letter has its own cell (选择器等级); 其他可选 uses the swap arrows that part on hover, phones show the shield only and fit the type on one line; copy ⇄ 已复制 crosses over.
- Caution: the change-over tie-in resistor line asks to check with an engineer (the technical data set it by recovery voltage, 35 kV combined / 15 kV VCV, not by 110 kV).
- Fixed: a NumberCombo opened from a link drew its unit over the number.
- Release notes: 3.0.x lines rewritten as complete sentences; small releases one line; release screenshot of the phone.
- MCP: names follow `lang` as on the web page (zh domestic first, en export first; `naming` overrides). The DSH plugin stays domestic.
- MCP page: the demo is the real text answer; the intranet server is shown as steps 1–3 (no field table, no checksum file in the release); narrower column.
- Language button: tint on hover, small press, icon still.

## 3.0.4 (2026-12-12)

- 工况 has two tabs in its head, 按容量 / 按电流 (**2026-12-12 Eric**), in place of the 按电流选择 / 按变压器容量选择 menu entries.
- Capacity and current are one control each (`components/selector/NumberCombo.tsx`): typed straight in, the unit inside the box, an arrow that opens a short list (MVA as before; current 100–1000 A, eight values). The list button after the unit is gone.
- 其他可选 rows are buttons at rest, drawn like 复制型号 and lined up with the caution box (**2026-12-12 Eric**: "还是做成按钮形状吧"). 裕度充足 / 推荐 on a row is the card's own tag, smaller; the row's copy icon is larger and darker.
- Release-note screenshot of this look.

## 3.0.3 (2026-12-11)

UI polish (**2026-12-11 Eric**).

- The type's Um cell says Um kV only; the withstand levels are in the spec list under the loads. The 开关对地绝缘 menu's automatic option reads 自动, without the Um it resolves to.
- 其他可选 is always open (no toggle). Each row lights up edge to edge on hover, its type lined up with the heading.
- MCP page step one: send the config to the AI assistant and ask it to install the MCP; the Node.js line is gone.

## 3.0.2 (2026-12-11)

- Size on the lowest-tap or the rated current (**2026-12-11 Eric**: "默认填最负，系数为1. 如果填了额定，系数默认改成1.2"). The form's new 选型电流 field (`cb=rated` in the link) picks what the safety factor multiplies; the lowest-tap current stays the default. Choosing rated moves the factor from ×1 to ×1.2, and back, unless the user set their own. The type is sized on the chosen current × factor alone; the current bar reads 额定电流 ×1.2 on the rated basis.
- The safety factor is 电流安全系数 (it was 最负分接电流安全系数). On the lowest-tap basis with k above 1 the current bar names the factor too (最负分接通过电流 ×1.2), so the figure is not read as the lowest-tap current itself.
- CLI `--basis lowest|rated` (`--k` defaults to 1.2 with rated; capacity path only), MCP and DeepSeek Harness `basis`. JSON `basis` adds `currentBasis`, `safetyK` and `dutyA`; the 依据 line says 选型按额定 ×1.2 = … A.

## 3.0.1 (2026-12-11)

Tested on Eric's DeepSeek Harness desktop app (0.2.2-rc.5).

- DeepSeek Harness plugin, the panel follows the chat (**2026-12-11 Eric**): a `select_tap_changer` or `read_selector_panel` row that finishes while the user watches opens the panel on its form; a later one moves the open panel to the new form by changing only the page's fragment, so it does not reload. Rows drawn from history leave the panel alone.
- Send to chat carries the panel's changes: the page tells the panel its form with `postMessage` (`lib/frameMessage.ts`) on load and on every change, so it works when the page is on another origin. Before, a changed capacity could be lost and the panel sent the form it opened with.
- Type names, both always (**2026-12-11 Eric**: an indirect export job also uses the domestic name, so the user picks): the CLI prints 出口型号：… under the type, JSON has `modelDomestic` and `modelExport`, and the agent writes the domestic name with the export one in brackets and never asks domestic or export. 型号按国内（未指定） is gone from 假定; `--naming export` only puts the export name first.
- The panel speaks the chat's language (`?lang=` from the tool's `lang`) and shows domestic names whatever the app's language (`?naming=`). Send to chat words its message in that language, so the answer comes back in it.
- Desktop opens the plugin's own page through `dsh-app://app/oltc-selector/` instead of the public site, so it works offline and matches the plugin's version.
- Plugin page: the screenshots are replaced by a video of a real run (`public/dsh/demo.mp4`), DeepSeek Harness's window only.
- The v3.0.0 release-note image, which the 3.0.0 plugin pack was missing, is in the pack.

## 3.0.0 (2026-12-11)

The DeepSeek Harness plugin and the MCP made the release big enough for a new major number (Eric, 2026-12-11). The v2.8.1 tag was built the same day from the same work, without the current-bar change below.

- DeepSeek Harness plugin (#113): the MCP's two tools plus `read_selector_panel`. `select_tap_changer` also returns `web`, the web page's form for that duty (`lib/cliToForm.ts`, checked against the page for 16 argv cases). The chat row has Open in panel: the right sidebar shows the selector's own page, served offline from the plugin, with every parameter and the wiring sketch. Send to chat hands the changed form back and the agent reads it. Published to npm as `oltc-selector-dsh`: added by name in Plugins, and DeepSeek Harness offers its updates. `npm run pack:dsh` also makes `oltc-selector-dsh-<v>.zip` for a computer with no internet; the release uploads it. Plugin page `/dsh/` in six languages.
- CLI and MCP type names (#110): domestic by default (VCM, VCV-G, CHVT), one name only, and 型号按国内 listed under 假定 until `--naming domestic|export` (MCP `naming`) is given. `explain_type` reads either name.
- Update check (#114): the HTTP MCP server asks GitHub for the latest release at start and once a day and adds `update` to results when a newer one is out. Never installs. `OLTC_NO_UPDATE_CHECK=1` or `NO_UPDATE_NOTIFIER` turns it off. The MCP page's config runs `oltc-selector@latest` through npx, and the plugin is updated by DeepSeek Harness, so neither needs it.
- Web form (#111): winding insulation in the transformer card; the safety factor names the lowest-tap current, and the current bar is named for it (最负分接通过电流; the rated → lowest-tap line under it went the same day); the type reads two-winding / three-winding.
- No hand-picked selector grade on the web page: the grade comes from Um or the typed winding insulation (an old link's letter is dropped). The CLI keeps `--grade`; a grade below the Um default gets a caution (#109).
- Chinese cautions rewritten (**2026-12-11 Eric**): a value the program chose says so (已自动按 Um 72.5 kV 选), each fits one line on the card; the English ones and their translations are unchanged.
- Header: MCP, DSH plugin, release notes. The CLI page is linked from the MCP page.
- MCP and plugin pages redone as landings: the hero and a showcase come in on load (the MCP page plays a short conversation, the plugin page shows a real DeepSeek Harness window), steps rise in on scroll; reduced motion turns it off. The MCP page is two steps (paste one config, ask) for Claude Code, WorkBuddy or Codex; the intranet server is folded away for IT. Every subtitle fits on one line in all six languages.

## 2.8.0 (2026-12-10)

- MCP server: a second command in the npm package, `oltc-mcp`, for agent platforms that cannot run shell commands. One file (Node.js 20, no other packages, no network), stdio or Streamable HTTP at `/mcp`, an optional bearer token (`OLTC_MCP_TOKEN`), a Dockerfile.
- Two read-only tools: `select_tap_changer` (the CLI flags as parameters; the CLI's `--json` answer, plus the same run as an `oltc` command and a disclaimer) and `explain_type` (a type read part by part, and whether it exists).
- The `oltc` CLI gives the same answers as 2.7.1.
- MCP page (`/mcp/`, header link left of CLI, all six languages): download the file or a Docker image, run it on a server, add it to the agent platform, ask. Then the two tools and four facts for an IT review (no network, read-only, token, no self-update).
- Release workflow: a tag `v<version>` tests, builds and smoke-tests the Docker image for amd64 and arm64, and makes the GitHub release the page links to (the `.js`, both images, `SHA256SUMS.txt`); the image also goes to `ghcr.io/erict16/oltc-mcp`. Pull requests build and test the image too.

## Page, 2026-12-02

No new version: the CLI pack is unchanged.

- Visit statistics with Microsoft Clarity on the published site (not in dev or on a local host).
- Privacy page, all six languages: names Clarity, its cookies and what it records, in place of "no analytics".
- Vercel's content security policy lets the Clarity script and its requests through.

## 2.7.1 (2026-11-20)

- CLI page redesigned: a numbered timeline (send one line to the AI assistant, send the data, get the type), real selection cases as a list, then examples / flags / install as tabs. Light surfaces; the only dark block is the CLI output in the install tab.
- Flags table: a unit shows as a unit only when it stands alone.

## 2.7.0 (2026-11-20)

- Autotransformer tapped at the neutral end (中性点调压): a third tap point beside Series, MV end and MV line. One three-phase star-point switch (III Y) on the neutral Um class instead of three single-phase units on the MV class.
- The switch carries the common-winding current I_MV − I_HV. Regulation is variable flux, so current and Ust are taken at the worst tap; the card and the CLI show that tap and the flux, with a caution to check the maker's per-tap table. A range that would bring HV down to MV (or MV up to HV) is refused.
- New field 调压侧 / Regulated voltage (HV or MV), shown only for this tap point. CLI: `--kind auto --tap neutral` and `--regulates hv|mv`; JSON `basis.common`.
- A tender line that says 中性点调压 / "OLTC at neutral end" on an autotransformer sets the tap point; the side comes from where the ± range is written.
- Form links keep the side (`ar`). The sketch draws the autotransformer with all three tap points.

## 2.6.0 (2026-11-20)

- Selector insulation grade: one row with Auto / B / C / D / DE / enter kV values. The typed LI and AC withstand for the inner distances a, b, c1 and c2 gives the smallest grade that covers all of them. b and c2 count on three-phase units, c1 and c2 with a change-over selector. A three-phase duty whose c2 is above DE goes to three single-phase units.
- CLI: `--b-li` `--b-ac` `--c1-li` `--c1-ac` `--c2-li` `--c2-ac` and `--grade B|C|D|DE`. `--across-li` / `--across-ac` stay as distance a.
- A picked grade keeps the selection to the families that carry a grade letter. With the compound construction, or a mounting / medium that has no such family, the error says to set the grade back to Auto.
- A stated distance on a type without a grade letter shows a caution: the value was not checked.
- Phone: the LI and AC boxes sit on one row; the old stacked BIL / PF row is gone.
- Form links keep the typed values (`bli`, `bac`, `c1li`, `c1ac`, `c2li`, `c2ac`).

## 2.5.0 (2026-11-18)

Ships the two page sections below (after 2.4.1, and 2026-11-17) as a version, with:

- Tap-changer positions and terms use the standard names in all six languages: the autotransformer tap points are Series, MV end (串联绕组中压端) and MV line (中压出线); the winding's voltage is its rated voltage. The CLI output follows.
- Fewer autotransformer cautions: "combined only" and the 220 kV-class line are gone (the engine refuses a compound type with its reason); the change-over / tie-in resistor caution shows only for W and G regulation.
- Spanish "cambiador sin tensión" in a nameplate reads as off-circuit.
- Release notes: a v2.5.0 entry; v2.0.0, v1.3.0 and v2.3.0 say the page was redesigned; v2.3.0 and v2.5.0 have screenshots; past notes use the standard names.
- `scripts/changelog-shot.mjs` takes `SHOT_BROWSER` (any Chromium binary), so it runs on a Mac.

## Page, 2026-11-17

No new version: the CLI pack is unchanged.

- CLI page made simple for an ordinary user: two steps, install (with the Node.js link) and try it (one real run and what its lines mean). The AI assistant, the examples, the flags and the npm link are folded under 更多. The page menu and the hero are gone.
- Release notes page rebuilt as a Notion page: white, the app's bolt as the page icon, months as headings, one toggle per version with coloured tags (新增 green, 改进 blue, 修正 red). The newest version starts open. It has the shared header with 更新记录 marked.
- Header: the current page's link is grey, not the accent blue.
- Result card: 变压器档位 / Transformer taps beside 安装方式, read from the tap code (`transformerTapsFromCode` in `lib/tapCode.ts`): W/G is positions minus mid plus one (10193W → 17, 12233W → 21), linear and a bare count are the count. Off-circuit types show none. The 10193W cell keeps the switch's 19 positions.
- The result card moves with the page as one piece. A card that fits the window stays in view while the form scrolls; a taller one scrolls with the page until its foot shows, and comes back as you scroll up. The type no longer stays pinned at the top while the rest of the card slides under it (`components/selector/useStickyBoth.ts`).
- 其他可选 is at the foot of the card. Click a type in it and it becomes the card's type: the loads, the data, the notes, Copy and the phone bar all follow. The type it replaced moves into the list, so one click brings it back. The pick is dropped when the inputs give another first type. A row with margin on every load says 安全选项; the first type says what it is when it is in the list.
- Opening 其他可选 makes the card taller instead of taking the sketch's room, so its title does not jump up under the pointer.
- Header: the ⚡ mark, a larger name, the version as a small tag, a hairline and a soft shadow once the page scrolls under it. The language button shows which language is on (中文, EN, …). "Selection assistant" is now "CLI".
- A browser in another language no longer sees the Chinese page flash first: the page waits, at most 2.5 s, until it is drawn in the reader's language.
- CLI page (`/agents/`) redesigned. It has the selector's header (CLI marked as the current page; the name goes back to the selector) and opens with a real run of `oltc` in a terminal, in the reader's language (zh or en). A page menu (a sticky row on a phone, a side list on a wide screen) leads to four sections: AI assistant (the three steps and two more cases), Command line (install, or run with npx), Examples (six commands, click to copy, each with its type), Flags (grouped as Transformer, Duty, Tap changer, Output, each flag named by its field on the selector). The header is one component now, `components/TopBar.tsx`.
- Result card: the badge for a type with margin on every load is green and reads 裕度充足 / Ample margin (was 安全选项 / Safe choice, in the accent). The load bars are a plain blue, #0284c7: the accent #2563eb read as purple on Eric's screen. Amber and red for tight and over stay.
- Result card: insulation to earth is two cells with full names, 对地工频耐压（1 min） and 对地雷电冲击, each in kV. The Um in front is gone; it is already a cell of the type.
- Header and tab icon: a drawn yellow bolt (`components/BoltMark.tsx`, `app/icon.svg`) in place of the ⚡ emoji, so Windows no longer shows Microsoft's bolt.
- README and README.zh-CN rewritten: a page index, a line-by-line key to the output, a "you have → run → you get" table of eleven checked commands, the flags grouped like the page's cards. The npm README is now the `## CLI` section up to `## How it picks`.

## Page, after 2.4.1 (2026-11-14)

No new version: the CLI pack is unchanged.

- Safari, short window: the result card is no longer cut at the window's height. It lost its content-based minimum height because it clipped its overflow; Chromium did not. Found with Playwright WebKit at 1024 x 768 and 1280 x 720.
- Menus open under their control, at its width, and above it when there is no room below. Safari on macOS drew the system menu over the control and to its left. The list takes arrows, Home, End, typing to find, Enter and Escape, and Tab takes the highlighted option; a screen reader hears the field's name, its value and the option (`components/selector/MenuSelect.tsx`). A touch screen keeps the system picker.
- The form is wider: two parts in five of the page instead of a fixed 28rem (448 px to 474 px on a 1440 px window; 25rem is still the least). The controls take 52 % of a row, so they grow with it.
- Control borders are lighter (#aab3c1 to #c6cdd8, 1.6:1 on white). The chevron and the shadow still mark a control.
- The chosen type's own data is back on the card: arc quenching, structure, insulation to earth and mounting, in the room under the loads. The band was removed at 2.3.2 as a repeat and was missed.
- "Other types that cover the duty" sits right under the type and opens downward. At the foot of a window-high card it took its room from the sketch above, so its own title moved up under the pointer.
- One radius scale: card 12 px, control and button 8, menu 10 with 6 px items. Nine radii from 4 to 18 px were in use.
- Form rows: hairlines stop short of the card's edge and none sits under the card title; 24 px side padding; controls 36 px high in a 52 px row; 20 px between cards; a quieter chevron and hover border.
- Fixed, both from the first version of the new menus: a long menu could not be scrolled with the wheel or trackpad (each step threw the list back to its top), and in Safari a second click on an open menu opened it again instead of closing it.
- A menu's selected option is the page's blue, not the old steel blue (the list is drawn outside the page element and missed its colours).
- The header is solid white; the form showed through it in Safari. The language icon ends on the cards' right edge.
- Result card on a 4 px grid; the type's data sits 20 px from the loads on both sides of its rule; the copy icon and the chevron of an alternative end on the card's content edge.

## 2.4.1 (2026-11-14)

CLI, the rest of the flag review:

- Shorter text output. The 假定 / Assumed line names only what could change the type: a default tap point, Y or D, ± steps, step size, regulation, anything worked out from another flag. Defaults nobody questions (two-winding, star, k = 1.0, vacuum, in tank, three-phase) are in `--json` `assumptions` only, which still lists everything. Items lose their `conn=` / `reg=` / `step=` prefixes.
- The insulation to earth is said once per job: the basis line gives the value, the note says it was assumed, and the per-class line lists the alternatives. It was also in the Assumed line, and the basis line and the per-class line both said "check".
- "Other" is "Other types that cover the duty" (其他可选).
- Errors: on a Chinese run every error prints in Chinese, then English (`lib/cliErrorsZh.ts`; a test fails for a message with no row). `--lang en` prints English alone, also when the error is in the flags themselves.
- `--json`: an error is JSON on stdout and nothing on stderr; `errors` holds the same lines as the text output. `--version --json` is JSON.
- `--line` reads an all-lowercase vector group (`ynd11`, `dyn11`, `yna0d11`).
- `--line` with a bare "off-circuit" or "de-energized" is off-circuit duty ("31.5MVA 33/11 kV Dyn11 off-circuit ±2x2.5%" gave an on-load CV2). "No-load" still needs a tap word, so "no-load losses" is not read as one.
- `--conn` beside `--mva` or `--line` is an error. It used to change the current formula to S/(3U) without a word. Use `--tap line` or `--winding delta`.

## 2.4.0 (2026-11-14)

CLI:

- `--market` is removed. It had rules for Italy and Turkey only, did nothing in most cases, and its Um effect was `--earth-um` under another name (`--mva 100 --kv 220 --tap neutral --market IT` gave the same type as `--earth-um 252`). Giving it now is an error that names `--earth-um` and `--across-li` / `--across-ac`. The one thing it alone did, grade C on Turkish 110 kV-class neutrals, is reached with `--across-li`.

Page: the result card height, the insulation bar, the header mark and the dropdown borders, listed under 2.3.2 below, went live between 2.3.2 and this version.

## 2.3.2 (2026-11-14)

CLI, from a review of every flag:

- Flags that contradict each other, or cannot take effect, are errors. Before, one was picked and nothing was said: `--oil` with `--vacuum` (the last one won), `--octc` with `--duty oltc`, `--conn Y` with `--tap line`, `--hv` / `--mv` on a two-winding transformer, `--minus` on the `--iu` path, `--um` and `--earth-um` with different values (the type used one, the basis line printed the other), `--step-pct` below 0.1 (0.0125 gave Ust 7.9 V).
- Help and README: `--tap` defaults to the junction with `--kind auto`.

Page:

- The result card is as tall as the window leaves room for (never taller than the form, never shorter than its content), so both columns end on one line at the end of the page. Spare height makes the winding sketch larger. The type stays under the header on a short window. Checked at 640 to 1300 px high and 1024 to 1440 px wide, both default and autotransformer cases, alternatives open and closed. A first version stretched the card to the form's height and left an empty band; that is gone.
- The insulation bar is removed: a class is not a load, and it always read 97 to 100 % (145 / 145).
- Header: the version, and links to the assistant guide and the release notes. No mark in the header; the tab icon is the lightning bolt again. Terms and privacy sit in the card's foot on wide screens.
- Dropdown borders are lighter.
- The withstand levels to earth sit under the Um cell of the type.
- Chinese notes say 订货规范 without （OS）.
- README rewritten from checked facts, with a Chinese version.

## 2.3.1 (2026-11-14)

- CLI: every run asks npm for a newer version (it was once a day). Offline, the last answer is used. It still only prints a notice.
- `/agents/`: rewritten around the npm package. One line for the assistant (`npx -y oltc-selector@latest`); the WorkBuddy and SkillHub parts are gone.

Page:

- Result card: the row of four under the sketch (arc, structure, withstand, mounting) is removed; the withstand levels are a row beside the bars, and the notes come after the numbers.
- README: new banner, badges, phone screenshots, type anatomy and a flow chart.
- The paste box above the transformer rows and the "Copy link" button are removed. A shared link still opens with its form filled.
- 雷电冲击 / 工频耐压: the two menus share the width one menu has, so the column edge is straight.
- Autotransformer: no 开关对地绝缘 bar. The class is assumed there, so the bar compared 252 with 252.
- Autotransformer cautions in Chinese are reworded in plain words. English is unchanged.

## 2.3.0 (2026-11)

Full review, 2026-11-13. Selection:

- Off-circuit: a duty no longer reads "out of catalogue range" while a list row covers it (800 A, D, Um 72.5 now gives `WSLIV-2000D/72.5-18x17E`, as 1001 A did). When the first currents find no list row, every covering current is tried. Where there was an answer before, it is unchanged.
- Off-circuit: list rows with no size letter can be chosen (900 A, Y, Um 252, 5 positions gives `WSLIV-1000Y/252-6x5`, was the 1200 A row).
- A tap code that is not a brochure diagram always carries its note. CV2 at ±3 (`10071W`) had none.
- ± steps must be a whole number of at least 1. ±2.5 gave `10061W`; 0 and a negative fell back to ±8.
- Dry-type CVT follows its brochure: up to 9 positions (10 now goes to CZ). On a ± range it is still given, with a note that it is a linear-regulation type.
- Reactor and off-circuit duties are treated as oil inside the engine, so the page and the CLI cannot disagree.
- An autotransformer above the catalogue on both sides (765/400 kV) gets a plain refusal; the message used to end with an empty list.
- The note "Reference: 125 MVA 225/115/35 kV → 3×SHZVI-600/252D" is removed. It printed on every 252 kV autotransformer and named a family other than the answer.

CLI:

- `--line` reads full-width punctuation. A full-width slash (`110±8×1.25%／10.5 kV`) used to size the 10.5 kV winding.
- `--line` reads `110+8x1.25%-8x1.25%/10.5kV` and full-width brackets. When it cannot read a line it says which part.
- A flag that cannot take effect is an error: `--series` / `--contact` / `--structure cage|drum` without `--octc`, `--structure combined|compound` or `--vacuum` with `--octc`, `--conn D` with `--tap neutral`, `--pm` and `--pos` that disagree, `--oil` with `--mount dry`, a flag given twice.
- `--earth-um` on the `--iu` path with no winding voltage is the Um (it was dropped).
- New: `--version`, `--flag=value` for every flag, help when no flag is given, a suggestion for a mistyped flag.
- Numbers: a negative or zero value names the flag ("--iu must be greater than 0"); it used to read "Missing value".
- `--json`: exit code 1 when there is no type; an error is JSON too; new keys `version`, `resolved` (the duty as numbers) and `line`.
- Notes the page already had: a stated Um below what the winding voltage gives; a Um that is not a class says which class was used; a `--market` with no rule says it is not used.
- `--iu` with `--kv`: the basis line no longer prints `NaN A`.
- Three voltages on a line read back as three-winding. Dry-type with the ±8 default says to try `--mid 1`.
- The update notice is in Chinese and English.
- npm package: its own short README, a LICENSE file, one version number (`lib/appVersion.ts`).

Page and repository (from "Unreleased"):

- Result: at the line end (D, or Y line end) 开关对地绝缘 / Insulation to earth has the same bar and % as the load rows; it turns red only when over. Still hidden at a star neutral.
- Language menu: a small card with each language in its own name and a tick on the current one, in place of the browser's plain list.
- Notes: "OS" is written out once as 订货规范（OS） / order specification (OS), in all six languages.
- Chinese page: a note names families as the type above it does (VCV-G, VCM, CHVT), not CV2 / CM2 / SHZVG.
- Result: the badge reads 安全选项 / Safe choice, or 接近额定上限 / Close to the rating (was 综合保险方案 / 满足最低要求方案). Beside a type close to its rating, the roomier type is shown open, not folded.
- Result: with no type, the card says only why; the assumed-Um note no longer shows there.
- Insulation to earth picked below what the winding voltage gives now carries a warning (110 kV neutral at 40.5 kV gave a type without a word).
- Off-circuit: no arc row in the form or the result, the sketch says OCTC, and the type reads WSL + IV (wiring) instead of one cell "WSLIV".
- Reactor: the positions caption follows the type (HWDK …-17 read "positions 19").
- Current entry: switching from capacity keeps the computed current (25 MVA 110 kV → 145.8 A, was 400 A), and a current can be typed, not only picked from the ratings.
- A pasted "25 MVA", "38,5 kV" or "1.25%" keeps its number.
- Phones: dropdowns, the copy buttons and the language button are 44 px tall.
- The browser tab title follows the language.
- Deploy: the GitHub Pages workflow is back (the repo is public again). The page also runs at erict16.github.io/oltc-selector.
- README rewritten for the new page, with a new screenshot.
- Form: every field is one row, the name on the left and a dropdown on the right. The form is about half as tall on a phone and fits one laptop screen. Tap position, winding, on-load / off-circuit and arc mode are dropdowns too.
- Page: three white cards of rows on the left (name, framed dropdown), one result card on the right. The language switch is a dropdown.
- Result: under the type, one cell per coded part says what it means (family, phases, current, connection, Um, tap code). Loads are bars: duty / rating and the share used. The winding sketch sits beside them.
- Result: insulation to earth is the equipment's level, not a load. It is listed with the type's data as "Um 72.5 · 140 / 350 kV". At a star neutral it is no longer compared with the duty; elsewhere the row shows system Um / switch Um with a tick and no bar. The bar always read 100 %.
- Form: the tender-line box, the market row and the two OS figure rows are removed from the page (the CLI still takes them).
- Top bar: language is an icon button that opens the menu.
- Colour: neutral greys and one clear blue replace the steel blue and grey-green. Load bars use the blue.
- Icon: a drawn mark (tap contacts and the selector arm) replaces the emoji, in the top bar and the browser tab.
- Chinese notes: the resistor on the change-over selector is 电位电阻 (the page said 束缚电阻). The two notes that name it are rewritten in plain words.
- Form: "Custom" in a dropdown opens a typed field with the old value selected; the list button beside it brings the dropdown back.

- Build: IBM Plex comes from npm (@fontsource), so `next build` no longer downloads Google Fonts. A Google reply without a file extension broke the build on 2026-11-07.
- Deploy: Vercel only. The GitHub Pages workflow is gone: the repo is private, and free GitHub Pages and its artifact storage do not work for private repos.

- Tender lines: vector groups with the letter O ("YNaOd11", "YNyno") and Vietnamese "Δ/Yo-11" are read; a 400/220 kV auto was sized as a two-winding star neutral, and a 35 kV HV delta as a star.
- Tender lines: "± 1.25% in ± 12 steps" is 12 steps of 1.25 % (it was 0.104 % per step, Ust 132 V for 1588 V); "5/8 %" is 0.625 %.
- Tender lines: "On the 132 kV line end", "for 132 kV variation", "IV line end", "at the low voltage transformer terminals", "electrical centre of the higher winding" and "middle of the high voltage winding" set the tapped winding. PGCIL 200 MVA 220/132 kV: 3×CM2I-600/252D on 552 A → 3×CM2I-1200/170D on 921 A.
- Tender lines: dry-type / cast resin / 干式 / seco / kuru tip / khô / kering set the dry-type mounting.
- CLI: `--lang en` (or `OLTC_LANG=en`) prints the result, basis, notes, assumptions and JSON in English.

- A line that names only an off-circuit tap changer (DETC, OCTC, "off-load tap changer", "conmutador sin carga", "yüksüz kademe", 无载) is sized off-circuit on the page and in the CLI. "1000 kVA 10±2x2.5%/0.4 kV Dyn11, off-circuit tap changer (DETC)" gave a CV2 on-load switch. Loss words ("no-load losses") do not count.
- Page: a pasted line is read at once (a phone paste sends no Enter, and the card kept the previous job). Notes of a line hide once the box holds other text.
- Page: a new line starts from the default market, safety factor and in-tank mounting. TR from the last job turned an Indonesian 150 kV line into 72.5C; a dry-type job left the next oil line with no type.
- OS Imax / Ust: "1.200" or "1,200" is refused with a message (it meant 1200, not 1.2). An OS Imax below the rated current is not used; the full-range current stays.
- CV2 and SV use only the contacts they have (10/12; CV 10/12/14). ±6 mid 1 on CV2 is 10131W, not 14131W; ±8 mid 1 is 10171W.
- One single-phase unit per phase: a single-phase dry job is CZI-500, not 3×CZI; a two-phase delta job is 2×, not 3×.

- CLI: with `--iu`, a given `--kv` (or `--hv/--mv`) now sets the winding voltage, as the web form does. 230 kV neutral at 300 A gave CV2III-350Y/72.5; it is now the combined-only CM2III-500Y/72.5B. `--market` with no winding voltage is an error instead of being dropped, and `--um` is derived from `--kv` when left out.
- Web: the custom capacity and kV boxes read a decimal comma. "12,5" MVA used to become 125 MVA with no warning.
- Web: every dropdown has a name for screen readers; the BIL, PF and safety-factor menus are native dropdowns, so arrow keys and Tab work.
- Web: fonts are served from the site; nothing loads from Google, which was slow or blocked in mainland China. The "Auto" choice in the BIL/PF menus is translated in Vietnamese, Turkish and Indonesian.

- Star neutral → delta → star puts the neutral back. It used to stay at the line end, so 25 MVA 110 kV went from CV2III-350Y/72.5 to CV2III-350D/126 without a word. A line end the user picked stays.
- Delta: a one-line note under the tap position says why Neutral is off (also read by screen readers).
- Off-circuit with an autotransformer now really switches the form to two-winding. Before, the form only looked two-winding: Neutral clicks did nothing, and back on on-load the result read "Tap position does not fit the transformer kind".
- The Tap changer section is always open; the fold and its summary line are gone.

## 2.2.0

- CLI update notice: at most one registry call a day (cached in `~/.cache/oltc-selector/update-check.json`, 1.5 s timeout). A newer version prints two lines on stderr with the install command; nothing is installed and `--json` stdout is untouched. `--no-update-check`, `OLTC_NO_UPDATE_CHECK=1`, `NO_UPDATE_NOTIFIER=1` and `CI` turn it off. Tests never call the registry.

## 2.1.0

- The type follows the form live. The Select button and its fixed 280 ms spinner are gone, so the readouts and the type can no longer disagree (a changed form used to keep the old type, greyed, under new readouts).
- Result card: type, then a basis table that sets each duty beside the type's rating (Imax, step voltage, step capacity, switch Um) with the share of the rating used; 95 % and above reads amber. Off-circuit types drop the step rows. Max step voltage and step capacity leave the spec grid, which now holds interrupter, construction, earth PF/LI and mounting.
- The Tap changer section folds by default behind one line that lists its current values (on-load/off-circuit, interrupter, construction, mounting, plus any across-tap or safety factor that was set).
- Phones: the current type stays in a bottom bar with Copy and a jump to the full result; the bar hides while the result card is on screen. The header shows one language menu (an unlayered `.ui-track` display used to beat Tailwind's `hidden`, so both showed) and no icon. The transformer sketch is smaller.
- CLI review 2026-10-31: `--pos` on W/G is no longer replaced by the ±8 default (`--reg G --pos 27` at 300 A is `CM2III-500Y/72.5B-14273G`, was `CV2III-…-10193G`). Linear `--pm 8` means 17 positions. Linear and OCTC capacity sizing takes the minus steps from the given range, not ±8. `--kind auto` on the `--iu` path defaults to the junction (`3xCM2I-…D`) like the `--mva` path, and the echo names the connection used. `--earth-um` overrides the rule before the above-363 refusal. `--winding delta` without `--tap` sits at the line end.

## 2.0.0

- A 35 kV-class star neutral now reads 待 OS 核对 at Um 40.5; many projects want 72.5. A winding above Um 363 is refused instead of returning no class.
- Security: Vercel sends CSP, frame, referrer and HSTS headers; Next.js and build tools patched within their majors. The site stays a static export with no server code.
- Transformer kind: two-winding or autotransformer, with where the tap changer sits (neutral, line end, series–common junction, MV line lead). Current, step voltage and switch insulation come from that, not from a typed connection. An autotransformer takes the HV system's insulation (225 kV → class 252) and only combined types; the 27 Oct 2026 case gives 3×CM2I-500/252D-10193W, not CV2.
- A neutral on a winding above 72.5 kV assumes Um 72.5 and says so; set the insulation to earth from the OS to override it.
- New layout: one form sheet beside a rating plate that shows the live duty (Imax, Ust, Um, tap point) and, after Select, the type, cautions, ratings and the basis it was sized on. IBM Plex Sans; no gradients or glass.
- CLI: `--kind two|auto`, `--tap neutral|line|junction|mv-line`, `--winding star|delta`, `--hv`, `--mv`, `--earth-um`. Text output adds a basis line; JSON adds `basis`.
- Bahasa Indonesia (ID) replaces Russian in the language chips, the selector, the release notes, and the assistant guide. A saved Russian choice falls back to Chinese.
- Delta voltage caption shows the actual IEC 60038 Um of the tap-side system (22 kV → 24, 110 kV → 123, 230 kV → 245), not the catalogue class the type string snaps to. Star shows no caption: the neutral's insulation does not follow from Un.
- On wide screens the duty title sits on the language-chip row and centres on the chips.
- Chinese shows CV2 as VCV-G, the name on the Chinese catalogue (VCV-GIII-600D/40.5-10193W). CV2 stays the export code everywhere else.
- On wide screens the language chips sit at the top of the duty pane, level with the left title, instead of floating mid-page with the centred form. Phones are unchanged.

## 1.3.0

Stress review 2026-10-21 (40k random duties + replay). Each item has a regression in `lib/stressReview.test.ts`.

- Across-tap stress above every grade on the Um row returns no type. It used to hand back DE (650 kV LI @252 → `…/252DE`).
- Ust must be a number. NaN / undefined used to skip the step-voltage and step-capacity checks. 0 still means not given, and the card says so.
- W/G tap codes outside Fig. 3-3 (`10113G`, `12193W`, `12211W`) still build for special OS, with a caution.
- Duty inside the 1% commercial tolerance above a rating carries a caution with the percentage.
- Earth BIL / PF above the Um class raises Um (750 @126 → 170), not the selector grade. A typed grade that is raised says so.
- OCTC takes no Um twin: 800 A D @40.5 is `WSGII-800D/40.5-4x5A`, not `WSLIV-800D/72.5`.
- HWV says across-tap was not checked when a value is typed.
- Result cards and the CLI show these cautions (`注意：` lines, JSON `cautions`).
- Form: custom step % and k keep the typed draft (1.43 % used to become 143 %) and read `0,5`. k below 1 is refused. A +/− range left from OCTC or linear no longer overrides the ±N preset; going back to on-load restores the preset geometry. The Any connection is gone (it under-counted delta Ust by √3).
- Corner caption: star shows the earth withstand of the engine Um class (110 kV → 对地 140/350 kV); delta shows that Um (126). Un/√3 is gone.
- CLI: `1,200` is refused as ambiguous (was 1.2 A). `--iu` with `--mva`, `--k` without `--mva`, `--k` < 1, and `--step-pct` without `--mva` are errors. Missing `--ust` is echoed. `--json` runs the existence gate. `--structure toString` is rejected.

- Chinese shows the domestic type prefix: CV2→VCV, CM2→VCM, SHZVG→CHVT. Copy uses that string. English and the other languages stay on the export code. The engine and the CLI do not change. SHZV stays SHZV.
- Selector uses the split workbench: navy result on the left, duty form on the right. Chinese title is 有载开关选型. The selection-assistant bubble is off the home page. The result pane has no version mark.
- The page, the changelog notes, and the CLI help no longer name the manufacturer. The Chinese title is 有载开关选型.
- Other options walk the size ladder only as far as a row that lowers the tight axis. A same-amp neighbour is not 综合保险: CV2-600 past 95% current tags SHZV-1000, not CM2-600. CM2 still wears the tag when step voltage, step capacity, or across-tap is what is tight. CM2 does not offer SHZVG. With no relieving row, the card itself is 综合保险.
- A current inside the nameplate stays on that rating. 342 A is CV2-350, and CV2-600 is the 综合保险 step. The old top-3% bump to the next current is gone.
- Phone language chips match the desktop size. On a phone the type sits on its own row at 24px, and Copy sits under it on the left so long labels (Kopyala / Копировать) no longer squeeze the model. Duty title wraps beside the chips instead of shoving them onto a second row. Field labels wrap instead of overflowing.
- Off-circuit has no vacuum type. Choosing 无载 locks 灭弧方式 on oil and greys the control.
- The rated-voltage field has no Um caption. Selection is unchanged: 110/132/150 kV star is 72.5, 220 kV star is 252. Un/√3 is not sent into the engine.
- Capacity menu starts at 16 MVA. 6.3 and 10 stay available by typing a custom value. Switch to current from inside that menu. Imax stays on the capacity field; Um stays on the rated-voltage field; Ust stays on the step-percent field.
- The selector is type-only: no prices and no login.
- Changelog popover: 「当前」sits on the version midline; kind chips line up with the version, not the note body.
- Agent dock satellite: DeepSeek whale in place of 智谱.
- `/agents` SkillHub page and zip links both go to the SkillHub page (the old `@indiv-erict16` URL and GitHub zip were wrong).
- Desktop changelog popover sits 16px left of the form card, with the same light border as the cards.
- Result card clips the stale banner to the 10px radius so the cream strip no longer pokes out at the corners.
- Drop the false 1.2.9 note that a step-voltage menu gained 4500 / 5000 / 6000 V. First paint uses tap % and derives Ust; the volt picker is the Um-mode fallback only.
- Footer shows `v1.2.9` instead of 仅供参考. Click opens a small changelog popover (scheme A).
- Changelog popover is a timeline with 修正/新增/改进 chips, plain-language copy, and a 全部更新记录 link to the new `/changelog/` page (timeline + sticky version sidebar; major-version tabs appear once a 2.x exists). Release history rebuilt from commits: 1.2.1–1.2.6 are the assistant/CLI line; 1.2.7–1.2.9 were same-day internal numbers never shown publicly, so they merge into 1.2.9 (SDZV + oil/vacuum hard locks + three-step guide). `lib/releaseNotes.ts` is now `RELEASES` (versioned, kind-tagged, six languages).
- Agent dock bubble closes on outside pointer-down and Escape, same contract as the footer popover.
- Safety factor, structure, mounting, and across-tap insulation sit on the duty form. Imax k labels are explicit in EN / VI / ES / TR / RU.

## 1.2.9

- Vacuum arc is a hard lock too. On-tank vacuum above HWV Ust no longer falls back to oil HWDK. Catalogue pressure grid covers all families (oil/vacuum, Y/D, dry, on-tank, OCTC).

## 1.2.8

- Oil arc (`preferVacuum=false`, medium oil) is a hard lock. Vacuum families (SHZV / SHZVG / SDZV / CM2 / CV2) no longer leak through when Iᵤ exceeds oil max (screenshot: 500 MVA 110 kV oil → was `3xSHZVGI-3000`). Out of catalogue instead.

## 1.2.7

- Catalogue: **SDZV** dual-break in-tank vacuum (Ust 6000 V, step capacity 1.5× SHZV). III 400/600/1000 Y-only; I 400/600/1000/1600/2400; positions 14/27. Ranked after SHZV, before SHZVG — only when SHZV step voltage or step capacity is short. No III-D, no II, no I-1200/1500, no III-1300.
- CLI / skill pin `oltc-selector@1.2.7`.

- `/agents` WorkBuddy search block is Chinese-only. Other locales only get the send-a-line prompt.
- `/agents` step 1 is two paths (WorkBuddy search vs send-a-line). Install prompt is localized. Copy control is a sliding pill, not a whole-block button.
- `/agents` Chinese step 1 shows the WorkBuddy SkillHub search screenshot. Other locales stay prompt-only.
- `/agents` install prompt points at skillhub.cn (`https://skillhub.cn/install/skillhub.md`).
- `/agents` extra cases drop the why lines under the type chips (CZIII / three-phase vacuum ceiling).
- `/agents` second `+` disclosure (collapsed): 更多选型案例. Dry-type 33/0.4 kV → `3xCZI-500/40.5-9`; 350 MVA star-point → `3xSHZVI-2400/72.5B-12233W`. Transformer data only, no customer names.
- `/agents` install prompt temporarily points at 讯飞 Astron SkillHub because skillhub.cn is still in review.
- 1.2.6: agent skill leaves this repo. CLI version is `pack-cli.mjs` `VERSION` (1.2.6). The skill has its own repo and pins `npx -y oltc-selector@1.2.6` (no `@latest`, no Vercel link, no `npm i -g`) so SkillHub review can reproduce. `/agents` zip points at that GitHub repo.
- 1.2.5 fixes: octc no longer derives 17 positions from the oltc ±8 parser default when --contact defines the steps (only explicit --pm derives). CLI --k default is now 1.0, matching the web first paint (was 1.2), and the capacity path echoes k/step-pct when silent. Assumptions echo also covers phases. Skill rule 7 reworded: no 假定 block only means watched inputs were explicit, not that everything is confirmed; missing current/voltage still asks before running, other gaps may run but must be relayed. brochure-check adds CZ (3× I only, never CZIII). Reason strings round the duty current (no more 174.954…). pack-cli reads the version from the skill manifest so npm and skill share one number. Synced to grok-skills, ~/.grok, Desktop, and the skill's own repo.
- CLI echoes silent defaults: every run ends with a 假定 block (conn / reg / steps / medium / mount, octc shows positions + wiring + mount), defaulted values marked （默认）; block disappears when all watched inputs are explicit. `--json` carries the same as `assumptions`. npm `oltc-selector@1.2.0`. Skills bumped to 1.2.4 with a relay-the-assumptions rule, a new icon and a new display name; published to both SkillHubs (xfyun + skillhub.cn via `scripts/stage-cn.mjs`, which strips the png their package whitelist rejects and adds their slug/displayName/summary frontmatter). /agents install prompt and link now default to skillhub.cn.
- /agents polish: 50rem container, copy affordance is a bordered pill with icon, step-1 names ChatGPT, dual-duty example reads as a full sentence. CLI disclosure renamed 想自己跑 CLI？ with an engine-sharing note (same engine as the web app, the skill runs the oltc CLI) and a 240ms reveal animation. Mobile 375px verified.
- /agents rebuilt as a three-step rail (装 → 发 → 拿型号). Step 1 is assistant-agnostic: the SkillHub install prompt works for WorkBuddy, Claude Code, Cursor alike; zip upload stays as the fallback. The embedded example is now the 一拖二 dual-duty case with both type chips. CLI lives behind a disclosure. Dead guide CSS removed.
- /agents page widened (38rem → 46rem) and gains a WorkBuddy card: copy the one-line install prompt (SkillHub 对话安装 path, no zip needed) plus a link to the SkillHub detail page. Zip download stays as the any-assistant fallback. Six locales. No workbuddy:// deep link exists; the prompt is the supported one-tap path.
- Skill ships an icon as `assets/icon.png` in both variants. pack-skill only LF-normalizes text files now; binary entries stay byte-identical (a PNG through utf8 read would corrupt).
- Skill SKILL.md rewritten for two audiences: human-readable top (pitch, one in/out example, how to use) above a divider, agent instructions below. Frontmatter trimmed to name/description/allowed-tools/version so the SkillHub page stops rendering metadata as prose. Zero em/en dashes, passes the write-skill punctuation gate (zh + en). /agents guide drops 示例 4.
- Skill docs now cover the full CLI input surface: `--ust` (step voltage in volts, wins over `--step-pct`), `--mount` (in-tank/on-tank/dry, dry changes the family to CVT), `--oil`/`--vacuum`, `--phases`, with a detailed "optional inputs" section; defaults stated as the web first paint.
- Skill renamed (slug freezes at first publish; renamed while still in review). Published to SkillHub as 1.2.0 (public, pending review). Description rewritten around the real trigger vocabulary: nameplate-in → catalogue-true type out, 一拖二, WSG/CMD, 星点/线端, regulation modes; negative triggers for pricing/docs. WorkBuddy body and brochure-check reference are fully Chinese; international variant mirrors in English.
- Skill splits into two upload variants: one (WorkBuddy SkillHub, Chinese-first) and one (English-first, OpenSkills/ClawHub-compatible). `npm run pack:skill` builds both zips LF-normalized; tests pin frontmatter, manifest `description`, table sync, and zip freshness. CI runs `npm test` before the Pages build.
- Skill install path is npx-first (`npx -y oltc-selector@latest`), global `npm i -g` optional; notes the same-name package.json shadowing pitfall. Frontmatter declares `allowed-tools: Bash, Read`; manifest adds the plain `description` WorkBuddy requires.
- npm CLI published as `oltc-selector@1.1.0` under MIT (was 1.0.0 UNLICENSED), matching repo and skill versions.
- /agents guide: drop the how-the-CLI-picks lines. Add 示例 3 (350 MVA 132 kV star-point → `3xSHZVI-2400/72.5B-12233W`) and 示例 4 (38 off 33 kV station → `CV2III-350D/40.5-10091W`).
- Skill pack prepped for marketplace upload: MIT license, `manifest.yaml` in the zip, a display name with vendor scope stated up front.
- /agents guide examples are chat cards: 示例 1 on-load and 示例 2 一拖二, with the selected type strings as chips (有载/无载 tagged).
- Skill pack covers 一拖二 (无载带有载) duties: split into an on-load run and an `--octc` run, brochure-check both type strings. Zip is rebuilt with `npm run pack:skill` and a test keeps it in sync with the source.
- Home dock: hand selection to an AI assistant (scheme A). Closed state is WorkBuddy + 选型助手. Tutorial at `/agents/` with a downloadable WorkBuddy skill zip (CLI + brochure check, no prices).
- CLI package `oltc-selector` (`npm i -g oltc-selector`), command `oltc`. Same `selectOltc` engine, no prices. `--octc`, `--structure`, `--series`.
- WSL/WDL existence uses the 2025 type keys only.
- Engine drops commercial strings the brochure / type list does not have (combined III-D, CV2-500, compound grade letters, WSL rows missing from the list). CV2/HWV/CV/SV III-D still emit.

- More options: 选择器绝缘等级 is now 开关结构 (auto / compound / combined). OCTC keeps 接线方式 only.
- Safety factor on MVA duty defaults to ×1.0.
- Field captions (Imax / Um / Ust) are one step larger.
- Combined in-tank III (CM / CM2 / CMD / SHZV / SHZVG) is star-point only. Delta / line-end selects `3xCM2I-…`, not `CM2III-…D`. Compound CV/CV2/SV and on-tank HWV III still allow D.
- Result card shows construction (combined / compound / cage / drum) instead of repeating positions already in the tap code.
- Off-circuit wiring options show the brochure name (II reversing, IV linear, V single bridge, VI Y-D, VII double bridge, VIII series-parallel).
- Capacity menu is 14 steps (6.3–500 MVA). Custom still covers the rest.
- Safety factor only appears when entering transformer MVA. Typing Imax is used as-is.
- Current field is Imax / 最大通过电流, not Iᵤ.
- Off-circuit: the tap-winding control becomes wiring II / IV / V / VI / VII / VIII. On-load puts reversing / coarse-fine / linear back. Y/D stays its own field.
- Default voltage is tap-side rated kV (132 / 110 / 66…). Star 110–330 → switch Um 72.5; line-end keeps winding class. Switch Um stays as a toggle beside it.
- WSL/WDL: type list contacts (8x7/10x9/5x2/3x2…), series roman VIII/VI/V, Um 252/363. HWDK I / 40.5. CVT 9-position linear.
- Drop the 高一档 badge on alternates (it only appeared on some rows).
- Custom position count picks a brochure mid; ±N still snaps to Fig. 3-3 preferred mid.
- Um menu is just `72.5 kV` — no transformer-class parentheses.
- The selector shows types only.
- Laptop/wide: form and result sit side by side from 768px; vertical padding is tighter so a 13–14\" screen does not need to scroll before Select.
- Tap-side rated voltage defaults to 110 kV (star still Um 72.5). Rated tab still does not submit Um.
- Copy type always shows Copied / 已复制, including on narrow phones; clipboard falls back when the API rejects.
- Other options (3): skip a second current of the same family at the same Um so oil shows CMD instead of two CM rows.
- Safe through-current = Imax × factor (default 1.2, 1.1–1.8 or custom) in More. Linear taps use +/−. BIL/PF share one column.
- ± and the “19 位” hint use the same UI face as the labels (Noto Sans for Latin, not mono / SC symbols).
- Rated-kV tab does not submit Um; 220 kV star stays 252, not CV2 / 72.5. Login has Remember me; fields are 40px.
- Language choice is stored (cookie + localStorage) so the next visit opens in that language.
- Mobile: the corner avatar overlays; it no longer reserves a right gutter on the form.
- Voltage mode is a small 额定 / Um pill on the field label. Login is Tailwind Plus Sign-in Simple; back sits under the form.
- Hosted on Vercel (`oltc-selector.vercel.app`) as well as GitHub Pages.
- 中间位 stays on the form when ±N has only one brochure mid. Lower ± no longer hides it; returning to ±8 still offers 3 and 1.
- CZ dry primary is `3xCZI-…` (type list). Do not invent `CZIII`.
- Um dropdown: drop 35 / 69; labels show transformer class (`72.5 kV（66 kV）`).
- More-options lead: 调压绕组, not 级间绝缘.
- Field label: 设备最高电压 Um (highest voltage for equipment).
- Catalogue menus print the number (`400 A`, `72.5 kV`, `1500 V`). No ≤ / ≥ / >. Current list includes 600 A.
- Field labels: switch through-current, switch highest voltage, step voltage (max stays on the spec plate).
- Hairline above More options has matching space above and below.
- Scrollbar gutter is reserved on both edges so the workbench does not sit left of center.
- More options no longer nudges the workbench left when the page starts scrolling.
- Privacy / Terms contact is `eric.tan.dev@outlook.com` (no repository link).
- Docs: replay files under `docs/replay/`; dropped stale overnight notes and duplicate extracts.

## 1.1.0 — 2026-08-20

Workbench after 1.0.0: oil vs vacuum, a spec plate, and the layout Eric actually uses.

### Type

- Interrupter is a choice (vacuum or oil). Oil ranking keeps CM / CV / SV ahead of CV2 when oil families exist.
- Presets 66 / 110 / 220 kV. Click the same chip again to restore the previous inputs.
- Other options stay open independently. Spec plate: interrupter, max step voltage, step capacity, positions, earth PF/LI, mounting. Rated current, Um, and selector letter stay in the type string.

### Replay


### UI

- Last language is stored locally.
- Footer is a quiet line (disclaimer + Privacy / Terms). Hidden on the legal pages.
- Privacy / Terms: English and Chinese in two columns, wider page.
- Default layout: left and right the same height. Spare space sits empty inside the result card, under Other options. 
- More options: phases III / II / I (II noted as common on OCTC D). Interrupter above mounting. BIL and PF on one row.
- Connection labels: Y 中性点 / 星接, D 角接 / 线端.
- Native `<select>` lists are no longer clipped inside More options.
- Page shell: main scrolls, footer stays on screen.

## 1.0.0 — 2026-08-19

Shipped the selector people can actually use for a first type.

### Type

- Lowest-fit ranking: CV2 → CM2 → SHZV → SHZVG. One III unit before 3×.
- HWV when the duty is on-tank.
- Off-circuit path (More options → OCTC): WSL and WSG.
- Dry CZ (`3xCZI-…`).
- 97% current headroom keeps 349.9 A on CV2-350. 489.7 A still steps to 600.

### Replay

- 84 replay rows, 0 fail. 17 closed skips (MDU-only, CV2-500, under-duty, multi-QS).

### UI

- Empty result until Select. Stale banner if you edit after a run.
- Equal-width language chips. 中文 / EN / VI / ES / TR / RU.
