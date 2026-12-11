## Try it

No install. Node.js 20 or later:

```bash
npx -y oltc-selector@latest --lang en --mva 25 --kv 110 --tap neutral
```

```text
VCV-GIII-350Y/72.5-10193W
Minimum-adequate path: VCV-G in-tank vacuum compound OLTC (selector switch), Ium 350 A ≥ 146 A, Um 72.5 kV.
Basis: I = S/(√3×110 kV) = 131.2 A, lowest tap 145.8 A · Ust 793.9 V · neutral Um 72.5
Note: Neutral insulation not given: sized at Um 72.5 kV; the order specification (OS) decides.
By insulation class: Um 72.5 → VCV-GIII-350Y/72.5-10193W · Um 126 → VCV-GIII-350Y/126-10193W (set it with --earth-um)

Other types that cover the duty
VCV-GIII-600Y/72.5-10193W

Assumed: step 1.25% · lowest tap at −8 (not stated) · W reversing · ±8 steps · domestic type names (not stated)
```

| Line | Tells you |
|------|-----------|
| 1 | **The type.** Copy it into the inquiry. |
| `Minimum-adequate path` | Why this type: its rating against the duty. |
| `Basis` | Where the current, step voltage and Um came from. |
| `Note` | What you must still check. Act on these. |
| `By insulation class` | The type at each Um, when the insulation to earth is open. |
| `Other types` | Larger types that also cover the duty. |
| `Assumed` | Every default that could change the type. |

## Install

```bash
npm i -g oltc-selector
```

Then `oltc --help`. You can also skip the install and run `npx -y oltc-selector@latest` with the same flags.

## Recipes

Find the row that matches what you have.

| You have | Run | You get |
|----------|-----|---------|
| Max current and Um | `oltc --iu 350 --um 40.5 --conn D` | `VCV-GIII-350D/40.5-10193W` |
| Capacity and voltage, tapped at the star point | `oltc --mva 25 --kv 110 --tap neutral` | `VCV-GIII-350Y/72.5-10193W` |
| The same, tapped at the line end | `oltc --mva 16 --kv 22 --tap line --winding star` | `VCV-GIII-600D/40.5-10193W` |
| An autotransformer | `oltc --mva 125 --kind auto --hv 225 --mv 115` | `3xCM2I-500/252D-10193W` |
| An autotransformer tapped at the neutral end | `oltc --mva 125 --kind auto --tap neutral --hv 225 --mv 115` | `VCMIII-500Y/72.5B-10193W` |
| A line from the tender | `oltc --line "125MVA 225±8x1,25%/115/35kV YNa0d11"` | `3xCM2I-500/252D-10193W` |
| An uneven range | `oltc --mva 40 --kv 110 --range +4/-12x1.25%` | `VCV-GIII-350Y/72.5-10193W` |
| Insulation to earth from the OS | `oltc --mva 25 --kv 110 --tap neutral --earth-um 126` | `VCV-GIII-350Y/126-10193W` |
| An off-circuit duty | `oltc --octc --iu 800 --um 72.5 --conn D --series II --contact 6x5` | `WSLII-800D/72.5-6x5A` |
| A dry-type transformer | `oltc --mva 1.6 --kv 33 --tap line --mount dry --reg 0 --pm 4` | `3xCZI-500/40.5-9` |
| A combined type wanted | `oltc --iu 600 --um 72.5 --structure combined` | `VCMIII-600Y/72.5B-10193W` |
| A script to feed | `oltc --json --iu 350 --um 40.5 --conn D` | One JSON object |

Output is Chinese by default. `--lang en` (or `OLTC_LANG=en`) prints English. On a Chinese run an error prints in Chinese, then English.

Each run asks npm for a newer version and prints a notice on stderr when there is one. It never installs anything. `--no-update-check`, `OLTC_NO_UPDATE_CHECK=1`, `NO_UPDATE_NOTIFIER=1` or `CI=1` turn the check off.

## Flags

Grouped like the cards of the web page.

<details>
<summary><b>Transformer</b></summary>

<br>

| Flag | Meaning | Default |
|------|---------|---------|
| `--line "text"` | Tender line: MVA, kV ratio with ±N×x%, vector group. Reads autotransformer from `YNa0` / auto / `OSFPSZ`, delta line end from `D`, star neutral from `Y`, and "OLTC at neutral end" / 中性点调压 on an autotransformer. Flags given beside it win. `--nameplate` is the same | |
| `--basis lowest\|rated` | Current the safety factor multiplies: the lowest-tap current (default) or the rated current. With `rated` the factor defaults to 1.2. Capacity path only |
| `--kind two\|auto` | Transformer kind. `--auto` is `--kind auto` | two-winding |
| `--tap` | Where the tap changer sits: `neutral` / `line` (two-winding), `junction` / `mv-line` / `neutral` (autotransformer). Sets current, Ust and Um | neutral; junction with `--kind auto` |
| `--regulates hv\|mv` | Autotransformer tapped at the neutral: the voltage the ± range is on. The other one stays constant. Current and Ust are taken at the worst tap (variable flux) | hv |
| `--winding star\|delta` | Tapped winding connection (two-winding). Star I = S/(√3U), delta I = S/(3U) | star |
| `--kv` | Rated voltage of the tapped winding (kV). With `--iu`, it sets the winding voltage for the 220 / 330 kV rules | |
| `--hv` `--mv` | Autotransformer HV / MV rated voltage (kV) | |
| `--earth-um` | Insulation to earth from the OS or maker (kV). Overrides the rule | rule |

</details>

<details>
<summary><b>Duty</b></summary>

<br>

| Flag | Meaning | Default |
|------|---------|---------|
| `--mva` | Transformer capacity. With `--kv`: Imax from rated current at the lowest tap | |
| `--iu` / `--imax` | Max through-current Imax (A). **No** safety factor | required unless `--mva` |
| `--os-imax` | Capacity path: the Imax the OS or maker states at the lowest tap. `--imax` beside `--mva` means this | |
| `--k` | Safety factor ≥ 1, **capacity path only** | 1.0 |
| `--reg W\|G\|0` | Reversing / coarse-fine / linear | W |
| `--pm` | ± steps, a whole number | 8 |
| `--pos` / `--positions` | Operating positions (linear and off-circuit; on W/G the Fig. 3-3 row with that count) | |
| `--range +a/-b[xs%]` | Uneven range. W/G takes the Fig. 3-3 row the maker sells (+4/-12 → 10193W); the lowest tap uses −b | |
| `--minus` | Minus steps for the lowest-tap current, beside `--pm` / `--pos` | ± steps |
| `--step-pct` | Step as a percent (1.25 means 1.25 %). Capacity path only | 1.25 |
| `--mid 1\|3` | Mid positions of the W/G diagram, when Fig. 3-3 has the pair | brochure |
| `--ust` | Step voltage (V). Given, it is the OS figure and a floor | derived on the capacity path |
| `--um` | Equipment Um (kV) | derived from `--kv` |
| `--conn Y\|D` | Switch at the star point / line end. `--iu` path only; with `--mva` or `--line` use `--tap` | Y |
| `--phases` | `I` / `II` / `III` | III |

</details>

<details>
<summary><b>Tap changer</b></summary>

<br>

| Flag | Meaning | Default |
|------|---------|---------|
| `--octc` | Off-circuit (WSL cage; WDG / WLG / WSG drum). `--duty octc` is the same | on-load |
| `--structure` | `auto` / `combined` / `compound` / `cage` / `drum` | auto |
| `--series` | Off-circuit wiring `II` `IV` `V` `VI` `VII` `VIII` | auto: linear IV for Y and D; II for WSG on D |
| `--mount` | `in-tank` / `on-tank` / `dry` / `reactor` (oil HWDK) | in-tank |
| `--vacuum` / `--oil` | Switching medium | vacuum (on-load) |
| `--contact` | Off-circuit contact, e.g. `6x5` | |
| `--across-li` `--across-ac` | Stated LI / AC withstand across the tap winding, distance a (kV). Sets the selector grade B / C / D / DE | |
| `--b-li` `--b-ac` | Stated withstand between tap windings of different phases, distance b (kV). Three-phase units | |
| `--c1-li` `--c1-ac` | Stated withstand from the change-over selector to the take-off terminal, distance c1 (kV). W or G regulation | |
| `--c2-li` `--c2-ac` | Stated withstand between change-over selectors of different phases, distance c2 (kV). Three-phase units, W or G | |
| `--grade` | Selector grade picked by hand: `B` / `C` / `D` / `DE`. Raised, with a note, when the duty needs more. On-load only | auto |

</details>

<details>
<summary><b>Output</b></summary>

<br>

| Flag | Meaning |
|------|---------|
| `--json` | One JSON object on stdout. Keys below. An update notice still goes to stderr |
| `--lang en\|zh` | Output language. `OLTC_LANG=en` also works. Default zh |
| `--naming domestic\|export` | Which name comes first: domestic as the Chinese brochures print them (VCM, VCV-G, CHVT; default), or export (CM2, CV2, SHZVG). The other name is on the next line (出口型号：… / 国内型号：…) and in JSON as `modelDomestic` and `modelExport` |
| `--version` / `-v` | Print the version |
| `--help` / `-h` | The flag list. Also shown when no flag is given |
| `--no-update-check` | Skip the npm version check |

</details>

Every flag with a value also takes `--flag=value`. A flag that cannot take effect is an error, not a silent default: `--series` or `--contact` without `--octc`, `--conn D` with `--tap neutral`, `--pm` and `--pos` that disagree, `--vacuum` with `--octc`, a flag given twice.

With no `--octc` and `--structure auto` the CLI matches the web page's first paint: on-load, in-tank vacuum, minimum-adequate ranking.

**Exit code:** `0` a type was found (or help / version). `1` no type, or bad input.

<details>
<summary><b><code>--json</code> keys</b></summary>

<br>

For bad input the object holds only `ok`, `version`, `model` and `errors`.

| Key | Holds |
|-----|-------|
| `ok` | `true` when `model` is a type |
| `version` | The CLI version |
| `model`, `why`, `alts` | The type, one line of reason, other types that cover the duty |
| `cautions` | Notes you must act on |
| `resolved` | What the engine was asked, as numbers: `throughCurrentA`, `umKv`, `stepVoltageV`, `connection`, `phases`, `regulation`, `plusMinusSteps`, `positions`, `dutyKind`, `mounting`, `medium` |
| `line` | The `--line` read-back: `kind`, `mva`, `voltagesKv`, `vectorGroup`, `warnings` (or `null`) |
| `basis` | Where current, Ust and Um came from on the capacity path (or `null`). `basis.common` for an autotransformer tapped at the neutral end |
| `umChoices` | The type at each Um class when the insulation to earth is open |
| `assumptions` | Every default that was applied, as text. The text output names only those that could change the type |
| `errors` | Why there is no type. Chinese then English; English alone with `--lang en` |

</details>
