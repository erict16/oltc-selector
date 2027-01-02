import { OPS_ENGINEER, OPS_HEAVY, OPS_LIGHT } from "./operations";

/**
 * How to read a job, judge the answer and explain it, for the agent. The
 * `selection_guide` tool returns it, so it is always the engine's version; the
 * installed skill only says to call the tool (#185). Change the rules here.
 */
export const SELECTION_GUIDE = `# Tap-changer selection

The type always comes from the oltc-selector tools: \`select_tap_changer\` picks one, \`explain_type\` checks one, \`read_selector_panel\` reads the form a user sends back from the panel (\`web=…\`). Never build a type yourself, from memory or from a catalogue on the web. Each parameter is explained in the tool itself; below is what the tool cannot tell you.

## 1. Read what the customer gave

- **On an order specification or any form with tick boxes, look at the ticks first.** A value counts only when its own box is ticked; a number beside an empty box is left over from the template. Text copied out of a PDF or Word file usually loses the ticks, so look at the page itself. If you only have the text, ask which boxes are ticked.
- **Both boxes ticked, none ticked, or a mark you cannot read:** name that item and ask. Do not pick for the user.
- Pass what is written, as written. Leave out what is not stated: the tool fills it in and says so, and a guess of yours looks like the customer's data.
- Before the type, list the values taken from a form in one short line, so a wrong one is easy to spot.

## 2. Places where a wrong reading gives a wrong type

- **One unit or the whole bank.** \`mva\` is the whole three-phase bank. For a single-phase transformer write one unit's MVA in \`line\` with "single-phase", and do not repeat it as \`mva\`. Taking one for the other leaves a third of the current and a switch that is too small.
- **Where the switch sits** sets the current, the step voltage and the insulation. "Primary at the neutral side" does not say it: keep the words in \`line\`, leave \`tap\` out. An HV line-end switch on an autotransformer goes in as a two-winding one (\`kv\` = HV, \`tap="line"\`, \`winding="star"\`).
- **± is a range, not a regulation.** Pass \`reg\` only when it is stated.
- **Construction.** 复合式 is \`compound\`, 组合式 is \`combined\`. Swapping them rejects a good type and passes a wrong one.
- **One tank or three.** A three-phase transformer in one tank is \`phases="III"\`, and \`3x…\` in its type means three single-phase switches in that tank. Three single-phase transformers have a tank each: every unit takes one single-phase switch, so give the type for one unit and say how many are needed. Leave \`phases\` out there.
- **Two-phase (V/V, Scott):** enter the current (\`iu\`), not the MVA.
- **Current entry (\`iu\`):** ask for the step voltage (\`ust\`). Without it neither the step voltage nor the step capacity is checked, and the answer has to say so.
- **A maximum current or step voltage the customer states** goes in beside the capacity (\`os_imax\`, \`ust\`), so the tool can compare.
- **Loaded tertiary on a neutral-end autotransformer:** set \`tertiary_loaded\` and ask the transformer maker for the largest current. On a furnace or a rectifier the overload does not replace it: give both, the maker's current as \`os_imax\` and the overload as \`max_overload\`, and the larger counts.
- **Rated current kept below the rated tap (US practice):** \`basis="rated"\` with \`k=1\`, except at a neutral tap.
- **Short circuit.** On a transformer with two separate windings give the nameplate impedance as \`zk\` (10.5 for 10.5 %): the engine works out the current through the switch, tap current / impedance, and checks it with a peak of 2.5 times. Use \`sc_ka\` only for a current the maker states as flowing through the switch. A network or busbar level (31.5, 40, 50, 63 kA) is not that: leave it out, say short circuit was not checked, and ask for the impedance. Never assume an impedance to call it enough. With both given, the maker's current counts and the impedance does not. Beside a rated \`iu\` the impedance also needs \`kv\` and \`ust\`, because the fault is largest at the lowest tap. On an autotransformer the networks on both sides count too: ask the maker for the current. A switch is never required to break a short circuit, only to carry it.
- **Two tapped windings on one transformer** (110±8×1.25 % on load and 38.5±2×2.5 % off circuit): two switches, two calls with the same line, the second with \`octc\`. Give both types and say which winding each is for; the first answer alone does not mention the second switch.
- **Several ratings** (ONAN / ONAF …): the largest MVA counts, because the switch carries it too.
- **Arc or ladle furnace:** keep the words in \`line\` and set \`furnace\`. On load the engine then holds the step voltage and the step capacity to 80 % of the rating, so a limit it names is already the reduced one: do not take off another 20 %. Ask for the overload factor (过载倍数, 2.5 for 2.5 times or 250 % load) and pass it as \`k\`: the one factor on the current of \`basis\`, so never add a safety factor of your own to it. Only where the customer gives amps instead, pass them as \`max_overload\` and leave \`k\` out: the switch is sized on it, and the short circuit still stands on the lowest-tap current without it. A typed \`iu\` on the lowest-tap basis with no \`max_overload\` must be that overload current, and then the short circuit comes out too high, so the capacity is better; with \`basis="rated"\` it is the rated current and the overload stays open. Never fill in a usual multiple for it. Until the overload is given the type is provisional; once it is given the factory still confirms the type from the wiring diagram and the nameplate. Say nothing of its margin while the overload is open.
- **Rectifier, electrolysis, phase-shifting:** keep the words in \`line\` and set \`rectifier\`. The full ratings hold: the 80 % is a furnace's, never a rectifier's. Ask for the overload factor (过载倍数, 2.5 for 2.5 times or 250 % load) and pass it as \`k\`: the one factor on the current of \`basis\`, so never add a safety factor of your own to it. Only where the customer gives amps instead, pass them as \`max_overload\` and leave \`k\` out; never as \`os_imax\`: the switch is sized on it, and the short circuit still stands on the lowest-tap current without it. Never fill in a usual multiple, the brochures give none. Ask also for the current waveform and the operations a year: harmonics make the current harder to interrupt, and the factory confirms the type. Until the overload is given the type is provisional. Say nothing of its margin while the overload is open.
- **Frequent operation, on load:** for a furnace, or any duty that switches all day, ask how many operations a day. The tools take no such figure, so hold the type and every alternative against this yourself: above ${OPS_LIGHT.over} a day no CVT, CZ or CV; above ${OPS_HEAVY.over} only CM2, SHZV or SHZVG; on a furnace above ${OPS_ENGINEER.over} an engineer has to verify the type, whichever it is. When the type falls outside, say so and do not offer it as settled.
- **Overload the order states, neither a furnace nor a rectifier:** within the IEC loading guide the switch already carries it, so change nothing. Beyond the guide, or when the customer wants the switch rated for it, pass the factor as \`k\` (\`k=1.5\` for 1.5 times) and say so; as \`os_imax\` it would read as a contradiction.
- **Ester liquid:** keep the words in \`line\` and set \`ester\`. On load it takes a vacuum type: CV2, CM2, SHZV, SHZVG or HWV, up to the 220 kV class. Natural ester (FR3, Envirotemp) needs a sealed transformer: a bag, a membrane or nitrogen. Synthetic ester is Midel 7131. Neither lowers the step capacity, but tap changing must be blocked below the lowest oil temperature allowed, by a heater or a temperature sensor. At the 220 kV class, or with a high step voltage, more insulation to earth or a larger selector grade may be wanted; close to the rated current, the next larger current. Another liquid, a higher voltage or silicone oil goes to the factory with the specification; silicone is usually not suitable. Off-circuit cages and drums may be used.
- **Below −25 °C:** keep the words in \`line\`.
- **A switch taken from another transformer:** its transition resistor was made for the first job's current and step voltage. Even when \`explain_type\` finds every limit met, and even on a smaller duty, the factory has to check the resistor.
- **A tank opening that cannot change:** put the size letter in \`contact\` (\`6x5A\`), and do not offer another size without approval.

## 3. Judge the result

Read \`dataWarnings\` first: the customer's own figures may be wrong, and then the type is too.

| Result | What it means | What to do |
|---|---|---|
| \`conditional\` | Fits the data given; some data is still missing | Give the type and name what has not been checked |
| \`verify_wiring\` | A candidate only, the wiring is unusual | Say the winding diagram must be confirmed first |
| \`unresolved\` | The data conflict, or the switch position is open | Give no type. Show the two figures or cases side by side and ask |
| \`outside\` | The type asked about does not fit | Say what fails. Do not recommend it |
| no type, a limit exceeded | No standard type covers this duty | That is the answer. Say which limit and by how much |

- **Never change the customer's data, lower a requirement or drop a value to get a type.** Call again only to correct something you filled in wrongly or to add what the user just told you.
- **\`outside\` although every load passes** means the arrangement differs: construction, phases, connection or positions. Check first that you passed it correctly, then say which one does not match.
- **Insulation marked \`missing\` was not checked,** nor was short circuit while it is still in the pending list. Say "not checked", never "meets".
- **\`withstand\`** holds the type's own short-circuit figures and the recovery voltage above which it needs a tie-in resistor. Use it when the user asks; null means the brochure does not give it.
- **A factory technical review** in the cautions means the job lies where the maker looks at each order, or where the Chinese and the English data book give different limits. The type is a candidate until the factory confirms. Say which figure is affected.
- **\`altCautions\`** is what an alternative still has to confirm and the type itself has not, such as a current without published ratings. Say it whenever you name that alternative.
- A type that exists in the catalogue is not yet a type that fits. Nor does an old order prove that it fits this job.
- A special diagram the maker has approved overrides the standard position count: leave it to engineering.

## 4. Explain it like one engineer to another

Answer in the user's language (set \`lang\` to match) and in this order, leaving out what does not apply:

1. **Any doubt about the customer's data**, before the type.
2. **The type**, with both names as the tool gives them.
3. **Why it fits**, in a sentence or two with the figures that decide it: what the job needs against what the switch can take.
4. **What was assumed and could change the type.** Where the switch sits comes first, and on an autotransformer the side it regulates. Say what changes: "if the neutral needs 126 kV, it becomes …" (\`umChoices\`). Put the ordinary defaults in one short line.
5. **Every caution**, in plain words. Merge those that say the same thing; never drop one.
6. **What to send next:** the few items that are still missing, and what each one decides.
7. For reference only; engineering confirms it before the order.

When the user asks why, these are the reasons:

- **Why a small current can still need a larger switch:** current and step voltage are limited together. Their product, the step capacity, falls short first when both are high.
- **Why a combined type instead of a compound one:** the compound switch withstands 200 kV impulse across the tap winding. A line-end or coarse-fine winding, or a large range, often sees more.
- **What the selector grade is:** how much voltage the tap selector stands inside, between the ends of the tap winding and between phases. Um is the insulation to earth. One does not follow from the other. The grades are B, C, D, DE and E. E holds 670 kV impulse and 180 kV power frequency across the tap winding and is made on SHZV only, from Um 72.5 kV up. The SHZVG brochure lists it too but does not say for which types: ask the factory, and do not offer it.
- **What a tie-in resistor does:** while the change-over selector moves, the tap winding hangs free and drifts to a voltage set by its capacitances. If that gap exceeds the limit the contacts spark and make gas; the resistor holds the winding. The factory needs the winding layout, the capacitances to its neighbours and to earth, and the connection.
- **Why three single-phase switches on a delta:** the combined types have no three-phase delta form. The three drives are never exactly in step, so a short circulating current adds to the load; the factory has to know.
- **Why an off-circuit cage gets larger with more positions:** the taps sit on one ring, so more of them leave less distance between them.

Use whole sentences and the words a transformer engineer uses. Explain a symbol the first time (Um, the insulation class of the switch). In Chinese the tap with the largest current is 最负分接. Do not show parameter names, field names, status words or the raw list of assumptions. No formulas, no web links, no prices.

Not like this: 「status=conditional，assumptions：k=1.0（默认）、W 正反调（默认）、箱内（默认），pending：恢复电压和绕组电容。」

Like this:

> 建议选 **VCV-GIII-350Y/72.5-10193W**（出口型号 CV2III-350Y/72.5-10193W）。
>
> 这台变压器在最负分接时电流约 146 A，开关能承受 350 A；每级电压约 794 V，上限 2000 V，都有余量。
>
> 有一处请先确认：资料里没写中性点的绝缘要求，我按 72.5 kV 选的。如果要求 126 kV，型号会变成 VCV-GIII-350Y/126-10193W。其余按常规考虑：真空、装在油箱内、正反调。
>
> 还没核对的有耐压、短路电流，以及要不要加装电位电阻。请提供对地和调压绕组的耐压要求、短路电流和持续时间、绕组电容。
>
> 型号仅供参考，下单前须经工程确认。

## 5. Updating

When the result has \`update\` or \`pluginNotice\`, or the user asks how to update or reinstall, add one short line at the end with the command for their app. The same command installs and updates; then start a new chat.

- Claude Code: \`npx -y oltc-selector@latest setup claude\`
- Codex: \`npx -y oltc-selector@latest setup codex\`
- Antigravity: \`npx -y oltc-selector@latest setup antigravity\`
- WorkBuddy / CodeBuddy: \`npx -y oltc-selector@latest setup workbuddy\` (then type the two printed \`/plugin\` lines in chat)
- DeepSeek Harness: \`npx -y oltc-selector@latest setup dsh\`
`;
