# Transformer application (变压器用途): plan

Status: **P0 and P1 are both built, as 3.6.6, in one pull request (#202)**. P0 was accepted by Codex after six rounds of review and tests, P1 after five; sections 4 and 5 end with what came out differently. The figures in section 1 were run on 3.6.5 (`72c30c2`), before P0.

> **Settled on 2027-01-02: one factor, no amps.** The row is 过载倍数 (overload factor), not 最大过载电流. The capacity and the multiple already give the largest current, so a second box in amps could only repeat or contradict it. The selecting manual states a furnace's overload as a multiple, up to 2.5. It stands on the current 选型电流 names and takes the place of 电流安全系数, which is kept and does not count. Amps an order gives come in through `max_overload` or an older link and are turned into the multiple; who knows only amps enters them as 最负分接电流. On the page sizing is `multiple × current`, never below the lowest-tap current; the two formulas of section 3 stay for amps in the plugins. Where the sections below speak of the overload in amps on the page, this note holds.

The page gets one new row, **变压器用途** (Transformer application): 电力变 (power, the default) or 电炉变 (furnace). Picking 电炉变 brings out 过载倍数 (overload factor) and, on two separate windings, the existing 短路阻抗 (impedance) row. Before that row opens, the engine has to stop mixing up two currents:

- the **overload current**, which the switch carries and is sized on;
- the **calculated lowest-tap current**, without overload or safety factor, which the impedance refers to.

So the work came in two steps, **P0** (the engine) and then **P1** (the page). They ship together.

## 1. What was wrong in 3.6.5

One duty throughout: 40 MVA, 110 kV star, neutral tap, ±8 × 1.25 %, furnace, overload 2.5 times the lowest-tap current. Rated 209.9 A, lowest tap 233.3 A, overload 583.2 A.

| Input | Sized on | Short circuit | Type | |
|---|---:|---:|---|---|
| `mva`, `zk` 6, `k` 2.5 | 583.2 A | 3.89 kA | `CV2III-600Y/72.5-10193W` | right base |
| `mva`, `zk` 6, `os_imax` 583.2 | 583.2 A | **9.72 kA** | `SHZVIII-1000Y/72.5B-10193W` | fault 2.5 times too high |
| `iu` 583.2, `zk` 6 | 583.2 A | **9.72 kA** | `SHZVIII-1000Y/72.5B-10193W` | same; nothing says the amps are an overload |
| `mva`, `os_imax` 583.2, `basis` rated | **251.9 A** | – | `CV2III-350Y/72.5-10193W` | overload dropped, switch too small |
| `mva`, `sc_ka` 16 | 233.3 A | not used | `CV2III-350Y/72.5-10193W` | read as a network level, and said so |
| `mva`, `sc_ka` 16, `os_imax` 583.2 | 583.2 A | **16 kA** | `SHZVGIII-1500Y/72.5B-10193W` | the 30-times test moved with the overload |
| off circuit ±2 × 2.5 %, `zk` 6, `os_imax` 583.2 | 583.2 A | **9.72 kA** (3.68 is right) | `WSLIV-800Y/72.5-6x5A` | same fault base |

`os_imax` is the path `lib/selectionGuide.ts` tells an agent to take for a furnace, so these happen now, without any new field.

**Causes**

1. `deriveDuty` (`lib/transformer.ts`) puts a stated maximum into `maxA`. `faultAmps` (`lib/shortCircuit.ts`) takes `d.maxA` as the lowest-tap current, and `shortNeed` divides it by the impedance.
2. `isNetworkLevel` uses the same current, so its threshold of 30 times rises with the overload (7.0 kA becomes 17.5 kA).
3. `dutyA = (basis === "rated" ? ratedA : maxA) * k`: on the rated basis a stated maximum never counts, while the caution says 「已按订货表选」.

**How far it reaches.** 88 star-neutral duties (11 capacities from 10 to 120 MVA, 35 / 66 / 110 / 220 kV, ±8 and ±10 × 1.25 %), all with the overload given. Duties whose first result changes once the impedance is added:

| Overload | Duties with a type | uk 4 %: right base / today | uk 5 % | uk 6 % | uk 8 % |
|---|---:|---:|---:|---:|---:|
| 1.5 × | 88 | 37 / 64 | 11 / 55 | 2 / 37 | 0 / 6 |
| 2.0 × | 84 | 11 / 64 | 0 / 54 | 0 / 43 | 0 / 11 |
| 2.5 × | 82 | 0 / 68 | 0 / 58 | 0 / 48 | 0 / 12 |

A change is another type or no type at all: of the 48 at 2.5 × and 6 %, 6 end with no type. The right base was put in by hand for this table, so the grid was run again through the real code once P0 was in: the same counts in every cell. It is a test grid, not a count of real jobs. It says two things: the base has to be fixed first, and at a modest overload a low impedance really does decide the type, so a furnace user should be able to give it.

**Around it**

- A furnace with no overload given still shows 裕度充足.
- The overload of a furnace reads 「远高于计算值，请确认有没有填错」, although the program asked for it.
- An overload below the calculated current is held as a conflict (`conflictingDuty` waives only the upper bound), or read as reduced load at the lowest tap.
- `osOverload` waives the conflict check even on a form that is not a furnace.
- The page shows only the 80 % line. The overload and the operations a day appear in the plugin's answer and the panel read-back only (`specialDutyNotes`), and off circuit there is no furnace note at all.
- An impedance typed on a two-winding form stays in the form on 自耦变 and does not count. It is named as unused, which is right, but its size is still checked: a hidden 0.105 % turns the badge into 订货数据要核对 with no row to correct.
- Reading the panel back takes the furnace note from the tender line as well as from the form (`lib/mcp.ts`). Nobody can turn the furnace off on the page today, so it does no harm yet; with the new row it would.

## 2. Names

The field is always 变压器用途 in full, in the form, cautions, release notes and docs. Never shortened in Chinese, and never "Purpose" in English. 类型 (two-winding / autotransformer) stays as it is.

| | Field | Power (default) | Furnace | Overload row |
|---|---|---|---|---|
| zh | 变压器用途 | 电力变 | 电炉变 | 过载倍数 |
| en | Transformer application | Power | Furnace | Overload factor |
| vi | Ứng dụng máy biến áp | Điện lực | Lò điện | Hệ số quá tải |
| es | Aplicación del transformador | Potencia | Horno | Factor de sobrecarga |
| tr | Trafo uygulaması | Güç | Ocak | Aşırı yük katsayısı |
| id | Aplikasi trafo | Daya | Tungku | Faktor beban lebih |

The furnace words use the same terms as `lib/noteI18n.ts`. The page speaks six languages, the tools Chinese and English, as today. In code: `input.furnace` stays; i18n keys `application`, `appPower`, `appFurnace`, `overloadTimes`; form field `overloadTimes`.

Two options only. Arc, ladle and submerged-arc furnaces are worked out alike, so three names would promise a difference that is not there. Rectifier duty has a note but no rule; ester is a liquid and cold is a site condition, so neither belongs in this menu.

**Width.** A pre-check with the existing row and the new words, on the built page in headless Edge: 变压器用途 takes 70 px and the widest name tried for the overload 84 px of 97 / 114 / 147 px at 320 / 360 / 390 px, one line each. The other languages wrap to two lines at most, as their neighbours do today, and no value is cut. No new column rule is expected; P1 measures the real controls.

## 3. What shows and what counts

Shown and counted are two questions. A hidden value never counts; it stays in the form and comes back with its row. One set of helpers in `lib/formState.ts` answers both for the form, the engine input, the data check and the panel read-back.

| Case | 变压器用途 | 过载倍数 | 短路阻抗 | Calculation |
|---|---|---|---|---|
| New form | 电力变, muted | hidden | hidden | as today |
| 电炉变, two-winding, on load | 电炉变 | shown, empty | shown last in 变压器, empty | 80 % of step voltage and step capacity; sized on the overload; impedance on the calculated lowest-tap current |
| 电炉变, autotransformer | 电炉变 | shown, counts | hidden, does not count; a kept value is named as unused | no `I / z`; the maker's current through the switch only |
| 电炉变, off circuit | 电炉变 | shown, counts | two-winding: shown, counts | no 80 %, no operations a day; overload and short circuit are checked |
| Back to 电力变 | 电力变 | hidden, kept, does not count | a value stays shown and counts; empty goes away | no furnace rule, note or overload left; same result as if it had never been on |
| 电力变 with an impedance from a link | 电力变 | hidden | shown, counts | as today |
| Two-winding → auto → two-winding | kept | kept | hidden, then back with its value | follows the row |
| From a link or the plugin | as sent, can be changed | as sent, can be changed | as sent, can be changed | the form in force counts, not the line it was read from |
| Another tender line | as the line says | emptied | emptied unless the line gives it | nothing of the last transformer is left |
| Reset | 电力变 | empty | empty | clean form |

**How sure the result is.** Neither row is ever filled in by the program, neither with 2.5 times nor with a typical impedance. Without the overload there is no word on the margin. With it the margin reads like any transformer's, and what goes to the factory stands in the cautions (settled 2027-01-02):

| Given | Badge, for the first type and the alternatives |
|---|---|
| No overload | 需要过载倍数, and one caution that says what to send |
| Overload | 裕度充足 or 接近额定上限 as on any transformer; what goes to the factory is a caution |
| A catalogue limit is exceeded | as today |
| Figures that contradict each other | 订货数据要核对, as today |

The panel read-back and the check of an existing type say the same. With neither an impedance nor a short-circuit current that counts, the short circuit is not checked; no type is held back for it. On a furnace or a rectifier with two windings a caution says so since 2027-01-02 (未填短路阻抗，短路电流没有核对。); on 电力变 nothing is said, because at the least impedance of IEC 60076-5 none of 212 ordinary duties changes type.

**Which current sizes the switch**

| 选型电流 | Furnace with an overload | No furnace, with the order's maximum |
|---|---|---|
| Lowest tap | `overload × k` | as today |
| Rated | `max(rated × k, overload)` | `max(rated × k, order's maximum)` |

The overload in both lines is first raised to the calculated lowest-tap current if it is below it (on current entry, the typed current is that figure; a rated one is raised over the range). On an autotransformer it is also raised to the maker's own current where that is given: 600 A from the maker, 500 A overload and 400 A calculated is sized on 600 A. So a slip in the overload never sizes below the plain duty.

On the rated basis `k` stands for the rise to the lowest tap, which an overload already covers, so it is not applied twice. This needs no new default, and no knowledge of whether 1.2 was typed or filled in (a link does not tell). On the lowest-tap basis a `k` of about 1.5 or more beside an overload gets a caution: the overload may be counted twice.

**Which current the impedance refers to**

| Entry | Furnace | No furnace |
|---|---|---|
| Capacity | the calculated lowest-tap current | the larger of the calculated and the order's maximum |
| Current | the typed current; a rated one is raised over the range, as today | the same |

Typed amps on a furnace with no separate overload may be the overload itself. The check still runs on them: dropping it would let a smaller switch through (`iu` 209.9, `basis` rated, `zk` 4 needs 5.83 kA and a 600 A switch; unchecked, 350 A comes out). When they are given as the lowest-tap current, a caution says the short-circuit figure is then too high, and asks for the capacity. In P1 the overload has a place of its own.

An autotransformer has no lowest-tap formula to borrow: its base is the worst tap, and it has no `I / z`.

**The 30-times test** uses the same base. On typed amps of unknown meaning it cannot tell a network level reliably, and the answer does not claim it did.

**An overload that looks wrong.** Below the calculated current: the calculated one is used, and a caution says so; the other conflict checks (step voltage, wiring) stay. Up to 2.5 times: no remark. Above, with a tolerance of 1 %: a caution asks to confirm it. Above 5 times: 订货数据要核对, as for a misplaced decimal point. These are checks of the data, not limits of a switch, and the caution names the current they are counted from.

**Order of trust:** what the user sets on the page, then what the link carries, then the tender line, which only fills the form once. In the plugin a line that says 电炉变 still wins over `furnace: false`, because agents send false as a mere default, and losing the furnace rule in silence is the worse mistake. The answer then says the furnace was read from the line.

## 4. P0: the engine

No change to the form's rows. All of it applies to the page, the MCP server and the DeepSeek Harness panel at once. Each row is a commit of its own.

| # | Change | Files |
|---|---|---|
| 1 | `DutyBasis` gets the calculated current as its own figure, including the step that a stated `ust` implies, and never an overload. `faultAmps` and the 30-times test use it. A winding with no minus taps (+N / −0) has its rated current as the base, where today it has none | `lib/transformer.ts`, `lib/shortCircuit.ts`, `lib/formState.ts`, `lib/cli.ts` |
| 2 | Sizing as in section 3; the caution for a large `k` beside an overload | `lib/transformer.ts`, `lib/cli.ts`, `lib/formState.ts`, `lib/safetyK.ts` |
| 3 | A furnace overload below the calculated current is no conflict and no reduced load. The waiver counts only with a furnace. The overload no longer reads as a slip | `lib/transformer.ts` (`deriveDuty`, `conflictingDuty`), `lib/reviewSelection.ts` |
| 4 | The result keeps which current really decided the size; the sizing row, the basis lines and the rated-current caution read it, and 计算过程 shows the overload as a step of its own. The new symbol is named in six languages | `components/selector/resultParts.tsx`, `lib/cli.ts`, `lib/working.ts`, `lib/i18nWorking.ts`, `lib/formEdits.ts` |
| 5 | No 裕度充足 on a furnace without its overload; the badges above, `conditional` in the plugin | `components/selector/useSelection.ts`, `lib/dutyReview.ts`, `lib/reviewSelection.ts`, `lib/mcp.ts` |
| 6 | One source of furnace notes for page, adapter, panel and an existing type; a note off circuit; the panel takes the furnace from the form, and the range still from the line | `lib/engine.ts`, `lib/cli.ts`, `lib/noteI18n.ts`, `lib/reviewSelection.ts`, `lib/mcp.ts` |
| 7 | Operations a day, on load only: the limit that applies to the type shown, from the three the guide already holds (50, 200, 500) | `lib/selectionGuide.ts`, `lib/engine.ts` |
| 8 | CV2 sized above 500 A on a furnace goes into the factory review line: the 10-contact curve in the CV2 brochure carries a mark at 500 A for industrial transformers. The mark says neither that it is a limit nor that less is approved. The line must not lower the confidence score, which settles ties in the ranking | `lib/factoryReview.ts`, `lib/engine.ts` |
| 9 | The size of an impedance is not judged on an autotransformer; the note that it was not used stays | `lib/inputSanity.ts` |
| 10 | The rules for the agent say the same as the engine | `lib/selectionGuide.ts`, `lib/mcp.ts` |
| 11 | No furnace: the order's maximum is the least the switch is sized on, on the rated basis too. 55 MVA, 110 kV, `os_imax` 365, `basis` rated is sized on 346.4 A today and takes a 350 A switch | `lib/transformer.ts` |
| 12 | No furnace: reduced load at the lowest tap does not reduce the fault. 215 A gives 3.58 kA today where 233.3 A gives 3.89 | `lib/shortCircuit.ts` |

Rows 11 and 12 change ordinary duties. They are related to the furnace (one current used for two things) but have formulas of their own, hence their own commits. The running current stays the order's maximum, as `lib/engine.final.test.ts` asserts.

**The 80 % rule stays** (`stepShare` in `lib/catalog.ts`): step voltage and step capacity both, in picking and in checking. The manual gives the 80 % for the step voltage at rated current, while the program also takes it off the step capacity, and checks that at the overload current. Whether that counts the overload twice is a question for the factory, not for this change.

**First step:** the tests of row 1 written from the hand-worked figures in section 1, failing, and then row 1.

**Built differently, or more than planned** (from the acceptance review)

- A stated step voltage counts in the fault base from the first volt. Within 3 % of the default step it used to be ignored there, and MVA and amps could disagree at the 30-times limit.
- Row 3: the overload does not stand in for the maker's current of a neutral-end autotransformer with a loaded tertiary, nor for its tap table. Such a duty stays held, and the answer says why.
- From MVA to A: the calculated current goes into the box and the overload stays apart. This was planned for P1, but the panel can already be turned to A on a link that carries an overload. The form marks a current it worked out itself (`ampsFromMva`, `af` in a link). Only such a current keeps the base of its capacity; a typed one is judged on its own figure.
- The plugins read a range with no minus taps (`+8/-0`).

**Left as in 3.6.5**, found in the review and not made worse:

- A current worked out from MVA is shown, and sized on, to 0.1 A. Times `k`, it can fall just on the other side of a rating: 53.35 MVA, rated basis, `k` 1.25 is 350.02 A from MVA and 350.00 A from the 280.0 A shown.
- A rated current typed by hand on an autotransformer is raised over the range for the 30-times test by the two-winding formula, as nothing gives its worst tap.
- A short uneven range (`+8/-0`, `+2/-6`) without a stated regulation is read as linear by the plugin, but the page's form is not, so the plugin offers no panel for it instead of a wrong one.

## 5. P1: the page

| Change | Files |
|---|---|
| `overloadTimes` and the helpers for shown and counted | `lib/formState.ts`, `lib/formEdits.ts`, `lib/formReview.ts` |
| 变压器用途 after 类型; 过载倍数 right under the capacity or current; 短路阻抗 stays last | `components/selector/FormPanel.tsx`, `components/selector/useFormActions.ts` |
| 需要过载倍数 opens the overload row, as the earth reminder does | `components/selector/ResultCard.tsx`, `components/SelectorApp.tsx` |
| Links, below | `lib/formUrl.ts`, `lib/linkFault.ts`, `lib/cliToForm.ts` |
| `--max-overload` / `max_overload`, with `mva` or with `iu` | `lib/cli.ts`, `lib/mcp.ts` (`SELECT_SHAPE`), `lib/selectionGuide.ts` |
| Labels | `lib/i18n.ts`, `lib/i18nTransformer.ts` |
| A furnace duty with an overload in the plugin's smoke check | `dsh-plugin/calls.ts` |
| Rules to rewrite in the same commit: 短路阻抗 (on 电力变 it stays off the page), Furnace and ester (the furnace now has a row), Three groups (row order), Rating, Short-circuit rules, Missing duty data | `AGENTS.md` |

**`os_imax` and the overload are two things.** `os_imax` is the transformer maker's greatest current through the switch. On an autotransformer it also answers for a loaded tertiary and counts as a tap table; an overload does neither. On a two-winding furnace `os_imax` keeps working as the overload, for agents that learned it so.

**Links**

Links carry no format number, and a key a copy does not know is skipped without a word: 3.6.5 sizes `mva=40&fu=1&mo=2.5` on 233.3 A and gives a 350 A switch. Installed panels are offline copies, so releasing in order does not help them. A new link therefore also carries the duty in the old keys, in the one form an old copy cannot read too small: **the final sizing current, on the lowest-tap basis, with `k` 1**. Copying the overload alone is not enough: on the rated basis 3.6.5 ignores `oi` and sizes on 251.9 A.

- Capacity: the sizing current goes into `oi` + `ov`. Current: into `a`.
- What the user entered goes into new keys, which are read first: `mo`, the basis and `k`, the typed current, and on an autotransformer the maker's own current.
- An older copy then sizes on the same current; its short-circuit figure may be higher, so it may pick a larger switch, never a smaller one. A test runs the 3.6.5 decoder on every entry. If a duty turns up that the old keys cannot carry, its link is not handed to an older panel.
- A loaded tertiary has no field in the form, in 3.6.5 or here: the plugin holds such a duty before any type or link exists, and that stays.

| Link | Read as |
|---|---|
| `fu` | 电炉变, overload missing |
| `fu` + `oi` + `ov` | 电炉变 with that overload |
| `fu` + `oi` | two-winding: the overload; autotransformer: the maker's current |
| `oi` | the order's maximum, no furnace |
| `oi` + `ov`, no `fu` | the order's maximum, and the conflict check is not waived |
| `mo` with old keys other than this form would write | a conflict: the page names it, the panel read-back refuses |
| `mo`, no `fu` | kept, hidden, not counted |
| `mo` not a number, twice, or too long | the page names it, the panel read-back refuses |

**Behaviour**

- The new rows open with `.row-reveal` / `.steps-reveal`, which already respect reduced motion and keep closed rows out of the tab order. Both open below 变压器用途, so the control in hand does not move.
- Only the control opens a menu. Styles go in `app/styles/form.ts` if any are needed; no new utilities.
- Going back to 电力变 also drops the "being edited" mark of an empty impedance row, or it would stay open.
- 选型电流 stays where it is: it still decides on which current `k` acts.
- Switching between MVA and A converts the calculated current, never the overload (today 583.2 A lands in the current box). The capacity is worked back from the typed current, never from the overload.
- Typing an impedance replaces a short-circuit current that came with a link, as today: a value on view takes the place of one that is not.
- 改一项就能选 never offers to change 变压器用途: it is the transformer's, not the switch's.

**Built differently, or more than planned**

- P1 is in the same pull request and version as P0, 3.6.6, not in one of its own.
- 需要过载倍数 stays a badge and is no button, as `AGENTS.md` asks. The overload's row opens right under the capacity, and the caution says what to send.
- The form had one field for two currents (`osImaxA` with a mark, `osOverload`). The mark is gone: `osImaxA` is the order's or the maker's own current, `overloadTimes` the overload.
- `os_imax` on an autotransformer furnace is now the maker's current only. P0, never released, had taken it for the overload.
- A furnace with an order's maximum but no overload asks for the overload, and the fault stands on the calculated current there too.
- On a furnace, the maker's current is no conflict for being well above the calculated one, as it may hold the overload; below the rated current it still is one.
- A current typed by hand stands in for the maker's own current, as it does without a furnace; a current turned from MVA keeps it.
- `om` or `mo` marks a link written in the new way. An old link that is hand-edited into two readings is refused, and so is `mo` alone beside `fu`.
- Reading another tender line clears a linked short-circuit current as well, which had no row to empty.
- Picking 电力变 by hand writes `fu=0`, so the choice outlives the line after a reload.
- 电力变 links carry the final current as well where 3.6.5 would size on less: the order's maximum above rated × k on the rated basis (55 MVA, 365 A: 346.4 A there), and a maximum below the rated current beside a stated step voltage. All other 电力变 links are written as before. A type held on the order's own maximum is written with that figure in `oi`, so that an older copy holds it too.
- A current turned from MVA is taken again when 变压器用途 or the overload changes, because the order's maximum below the calculated current is left out beside an overload. MVA to A first or 电炉变 first gives the same type, and 电力变 gives the old figure back (63 MVA, 340 A from the order, 345 A overload: 367.4 A both ways; 340 A without the furnace).
- What a link is said to have wrong is left out of the sizing too: an unreadable `ov` clears the overload. `mo` or one of the new keys written twice is named even with the same value; the old keys keep their rule that the same value twice contradicts nothing. The order's maximum has no row, so entering a current settles a fault in it, once and for all (`settleOrder`); turning MVA to A does not.
- Checked against the released 3.6.5 itself, outside the repository: random links, 119,112 of furnaces and 114,072 of power transformers, were never sized on less current there, and none of 53,022 duties held on the order's data got a type there. Its type can differ by its own short-circuit rules: with the higher fault of a furnace it takes three single-phase 1200 A switches for one of 1500 A, and on a power transformer it still checks the lower fault that P0 corrected, which no link can change.
- Checked against the code before P1: 17,449 random power-transformer duties through the plugin and as many links, every answer and every sizing the same.

**Page check** (the built site in a browser, 2027-01-01): 320 / 360 / 390 / 430 / 1024 / 1280 px, the four themes, six languages, 144 combinations with all three rows open. No sideways scroll, one left and one right edge for all rows, one row height per width (60 px on a phone, 52 px above), closed rows take no room, no value of the new rows cut and no label of theirs over two lines. The control in hand moves by 0 px while the rows open, and keeps the focus. At 320 px some older rows are cut or take three lines (类型 and 选型电流 in English, Spanish and Vietnamese, the safety factor in Spanish); they were so before.

**Later, when there are figures for it:** how the switch is connected (straight to the tapped winding, or through a series transformer, where neither current nor step voltage follows from MVA and kV), operations a day as an input, kinds of furnace, impedance per tap.

### 整流变, the third choice (2027-01-01)

| | 电炉变 | 整流变 |
|---|---|---|
| 过载倍数, 短路阻抗 (two windings) | shown, count; typed by hand they count on these two only | the same |
| Step voltage and step capacity | 80 % on load | full ratings |
| Overload asked about | above 2.5 times, a data error above 5 | a data error from ten times, the moved decimal point; no multiple is in the manual |
| Operations a day | 50 / 200 / 500 | not given by the manual; the factory gets the operations a year |
| `os_imax` alone, two windings | stands for the overload | the order's own maximum, as on 电力变 |
| Badge | 需要过载倍数, then 裕度充足 or 接近额定上限 as on any transformer; the cautions say what goes to the factory | the same |
| A type with arcing in oil | 电炉变用油灭弧开关时，建议配滤油机。 | 整流变用油灭弧开关时，建议配滤油机。 |
| In a link | `fu` | `rf`, which 3.6.5 skips |

The selecting manual asks for the current waveform of a rectifier and recommends an oil filter beside arcing in oil, and the curve of CV2 carries a mark for industrial transformers at 500 A. Nothing else is said of rectifiers, so nothing else is a rule here.

Checked against the released 3.6.5, outside the repository: 41,472 rectifier links, none read as a furnace, none sized on less current (36,288 on the same, 5,184 held in both). 4,608 links of 3.6.5 give the same current, step voltage and type as on this branch before the change.

## 6. Tests

整流变 in `lib/rectifier.test.ts`, what is missing by its name in `lib/missingData.test.ts`.

P0, in `lib/furnace.test.ts`, `lib/orderMax.test.ts` and `lib/weakSpots.cases.ts` (worked out by hand first):

- [x] `k` 2.5 and `os_imax` 583.2 give the same current within 0.1 A (583.18 and 583.20), 3.89 kA and the same type.
- [x] `basis` rated with `os_imax` 583.2 is sized on 583.2 A, with `k` left out and with 1.2 typed; no line calls it the rated current.
- [x] `k` 2.5 with `os_imax` 583.2 on the lowest tap is sized on 1458 A, with the caution.
- [x] 16 kA is a network level with and without the overload; with `zk` 6 beside it the impedance is used. Just under and just over 30 times; peak only; duration only.
- [x] `iu` 209.9, `basis` rated, `zk` 4 keeps 5.83 kA and the 600 A switch. `iu` 583.2 with `zk` 6 keeps 9.72 kA and says it may be too high.
- [x] Off circuit: 3.68 kA with and without the overload, and a furnace note. +1 / −0 has a base.
- [x] An overload of 200 A and of 215 A: a type on 233.3 A and a caution, on the rated basis with `k` 1 too; typed 400 A with an overload of 300 A is sized on 400 A. A wrong step voltage is still held. 583.2 A (2.50008 times) gets no remark.
- [x] The grid of section 1 through the real code: the result changes only where the right base asks for it.
- [x] Autotransformer: overload counts, impedance does not, its size is not judged, and a loaded tertiary without the maker's current is still held.
- [x] `osOverload` without a furnace waives nothing.
- [x] A furnace without its overload reads neither 裕度充足 nor 接近额定上限; with it both go by the same rule as on other duties (300 A on a 350 A type ample, 336 A close, 700 A on a 1000 A type ample).
- [x] An emptied 每级调压 gives no type on the page or in the panel read-back, on load and off circuit, and is asked for by name; a step voltage in its place gives the range exactly (793.9 V: 233.3 A, as 1.25 %). 3.6.5 sized 40 MVA, 110 kV, ±8 on the rated 209.9 A. With 每级调压 filled in nothing changes: 6,362 duties, page and plugin, compared with the commit before.
- [x] CV2 at 499.9 / 500 / 500.1 A: the review line, and the order of the list unchanged.
- [x] Without a furnace, every existing case keeps its type, apart from rows 11 and 12 and the wider fault base of row 1 (a step voltage that implies another step, no minus taps).
- [x] Page, adapter, MCP answer, panel read-back and the check of an existing type give the same notes and status.

P1, in `lib/application.test.ts` and `lib/furnace.test.ts`, the last two in the browser:

- [x] Autotransformer: maker 600 A, overload 500 A, calculated 400 A is sized on 600 A.
- [x] Every line of the matrix in section 3, and there and back: 电力变 ↔ 电炉变, two-winding ↔ auto, on load ↔ off circuit, reset, another tender line.
- [x] 40 MVA with 583.2 A turned to A shows 233.3 A, or 209.9 A on rated, and keeps 583.2 A apart; back to MVA gives 40.
- [x] A bank of single-phase units: the overload is not multiplied by 3, and 40 MVA a unit equals 120 MVA a bank.
- [x] A property test: for any form, a hidden row changes nothing in the engine input.
- [x] Every line of the link table; new links through the 3.6.5 decoder, never a smaller current: capacity and current, both bases, `k` other than 1, an overload below the typed current, an autotransformer with both currents.
- [x] Panel turned to 电力变 on a line that says 电炉变: no furnace note comes back, also after a reload.
- [x] Typing an impedance over a linked short-circuit current clears its current, peak and duration together.
- [x] 320 / 360 / 390 / 430 / 1024 / 1280 px, six languages, 浅色, 深色, 浅海, 深海, both options of the menu.
- [x] Keyboard order, focus after a row opens, reduced motion; `aria-label` of every new control reads "name: value".

Both, before each release: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run pack:mcp`, `npm run pack:dsh`, and the DeepSeek Harness zip really installed: restart, select, edit in the panel, send back.

## 7. Release

- P0 changes types, so the page, the npm package and the DeepSeek Harness plugin go out as one version, 3.6.6. #201 was opened under the same number: if it is merged later, it takes another one. P1 goes out with it.
- Notes go into `lib/releaseNotes.ts` in six languages with equal counts, and into `CHANGELOG.md`, in the same commit as the change: a short lead for each line, like things in one line, eight at most. The field is written 变压器用途 with a few words on what it is, and no flag names. The Chinese title and lines are approved before any tag.
- The version moves in every place at once: `package.json`, the lock file, `lib/appVersion.ts`, the three plugin manifests, `RELEASE_META`.
- `npm run gen:activity`, then the merge, then the tag. `PLUGIN_SINCE` moves only if a file under `plugins/oltc-selector` changes.

The lines are in `lib/releaseNotes.ts` under 3.6.6, for approval before the tag.

## 8. Questions for factory engineering

None of these blocks P0 or P1. A furnace stays "to be confirmed" until the first four are answered.

1. Which connections are usual on furnace transformers, and what has to be given when the switch is not on the tapped winding itself?
2. The 80 %: at rated or at overload current, and for the step capacity as well?
3. The overload: times what (rated or lowest-tap current), for how long, how often? The page follows 选型电流 and starts on the lowest-tap current, the larger of the two. In the example 2.5 times the rated current is 524.8 A and 2.5 times the lowest-tap current 583.2 A.
4. CV2 on a furnace: is 500 A a limit, is it the rated or the overload current, and does it hold for other contact counts?
5. Operations a day per series, and oil filtering for the types that arc in oil. Above 200 a day the guide names CM2, SHZV and SHZVG, above 500 generally CM or CM2: which holds for CM?
6. The impedance: at which tap, and with or without a series reactor that can be taken out?
7. HWDK on a furnace up to Um 72.5 kV, as `lib/mcp.ts` says: on what basis?
8. Do arc, ladle and submerged-arc furnaces need rules of their own?
