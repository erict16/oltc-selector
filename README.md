<div align="center">

**English** · [简体中文](README.zh-CN.md)

# OLTC Selector

**Type in the transformer. Get the tap-changer type.**

On-load and off-circuit tap changers, from the catalogue and technical brochures. Six languages. No prices.

[![npm](https://img.shields.io/npm/v/oltc-selector?color=2f6bff&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![license](https://img.shields.io/badge/license-MIT-0f172a)](LICENSE)

### [Open it →](https://oltc-selector.vercel.app/)

<a href="https://oltc-selector.vercel.app/"><img src="docs/assets/desktop.webp" alt="The selector: transformer and duty on the left, the type with its loads and winding sketch on the right" width="100%"></a>

</div>

<br>

## What it does

You give it what is on the transformer's nameplate or in the tender: capacity, voltage, the tap range, where the tap changer sits. It works out the current, the step voltage and the insulation level, then picks **the smallest type in the catalogue that covers them**, and says why.

- **Only real types.** Every type it gives is in the brochure or the catalogue list. It never makes one up.
- **It shows its work.** Each load as a bar against the type's rating, a sketch of the winding, and a note for anything you must check.
- **Same answer everywhere.** The web page, the AI tools and the command line run the same code.
- **Nothing leaves your machine.** No account, no prices, no data sent anywhere.

> [!NOTE]
> A private helper, not a manufacturer's site. The type is a starting point: get engineering confirmation before an order.

<br>

## Four ways to use it

### 1 · In the browser, or on your phone

Open **[oltc-selector.vercel.app](https://oltc-selector.vercel.app/)** ([mirror](https://erict16.github.io/oltc-selector/)). The type changes as you type. On a phone the result comes first, and the type stays at the bottom while you edit.

<p align="center"><img src="docs/assets/phones.webp" alt="On a phone: the result first; while you edit the form, the type stays at the bottom" width="640"></p>

Send the page's address to a colleague and they see the same selection.

### 2 · Ask your AI assistant

Works with Claude Code, Codex, WorkBuddy, ChatGPT and any other app that takes MCP. Paste this into its MCP settings:

```json
{ "mcpServers": { "oltc-selector": { "command": "npx", "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"] } } }
```

Then ask in your own words:

> Pick an on-load tap changer: 25 MVA 110±8×1.25%/10.5 kV YNd11, at the HV neutral.

Step-by-step setup: [the MCP page](https://oltc-selector.vercel.app/plugin/). For a company network without internet, see [docs/mcp.md](docs/mcp.md).

### 3 · Beside the chat in DeepSeek Harness

The plugin opens the selector next to the chat. The AI fills it in; you change anything there and send it back. Works offline. Add `oltc-selector-dsh` under Plugins ([plugin page](https://oltc-selector.vercel.app/plugin/)).

### 4 · From the command line

```bash
npx oltc-selector --line "25MVA 110±8x1.25%/10.5kV YNd11" --tap neutral --lang en
```

```text
VCV-GIII-350Y/72.5-10193W
Export name: CV2III-350Y/72.5-10193W
Minimum-adequate path: VCV-G in-tank vacuum compound OLTC (selector switch), Ium 350 A ≥ 146 A, Um 72.5 kV.
```

Every flag: [the CLI page](https://oltc-selector.vercel.app/agents/) or `npx oltc-selector --help`.

<br>

## Reading a type

| Part | In `CV2III-350Y/72.5-10193W` | Means |
|------|:----:|---------|
| Family | `CV2` | Vacuum, compound, inside the tank |
| Phases | `III` | One three-phase unit (`3x…I` is three single-phase units) |
| Current | `350` | Rated through-current, A |
| Connection | `Y` | Star point (`D` is delta) |
| Um | `72.5` | Highest voltage for equipment, kV |
| Tap code | `10193W` | Contact pitch 10, 19 positions, 3 mid positions, reversing |

The Chinese page uses the domestic names: `CV2` is `VCV-G`, `CM2` is `VCM`, `SHZVG` is `CHVT`.

<details>
<summary><b>Every family it knows</b></summary>

<br>

| Family | Kind | Mounting |
|--------|------|----------|
| `CV2` | Vacuum, compound | In tank |
| `CM2` · `SHZV` · `SDZV` · `SHZVG` | Vacuum, combined | In tank |
| `HWV` | Vacuum, combined | On tank |
| `CV` · `SV` | Oil, compound | In tank |
| `CM` · `CMD` | Oil, combined | In tank |
| `CVT` · `CZ` | Vacuum, dry-type transformers | Dry-type |
| `HWDK` | Oil, shunt reactors | Reactor |
| `WSL` | Off-circuit, cage | In tank |
| `WDG` · `WLG` · `WSG` | Off-circuit, drum | In tank |

</details>

<br>

## How it picks

```mermaid
flowchart LR
  A["Transformer<br/>MVA · kV · tap point"] --> B["Duty<br/>current · step voltage · Um"]
  B --> C["Types that cover it,<br/>smallest first"]
  C --> D{"In the brochure<br/>or the catalogue list?"}
  D -- yes --> E["Type · reasons · notes"]
  D -- no --> F["Next type"]
  F --> D
```

Where the tap changer sits decides the current, the step voltage and Um.

<details>
<summary><b>The rules in detail</b></summary>

<br>

1. **Smallest that covers it.** Order: **CV2 → CM2 → SHZV → SDZV → SHZVG**. SDZV (double break, Ust 6000 V) only when SHZV is short on step voltage or step capacity. One three-phase unit before three single-phase ones, when the III type exists.
2. **On-load types come from the brochure and catalogue** (`lib/catalog.ts`), not from price-list rows. A list row that prices `CM2III-…D` like Y does not make `CM2III-…D` a type.
3. **No CV2-500.** CV2 III comes in 350 and 600 A only.
4. **Combined three-phase types are star point (Y).** CM / CM2 / CMD / SHZV / SDZV / SHZVG cover delta with three single-phase `3x…I-` units where that type exists. Compound CV / CV2 / SV and on-tank HWV do have III D. No SDZV II, I-1200/1500 or III-1300.
5. **Compound types have no selector grade letter.** Combined in-tank types may carry B / C / D / DE after Um.
6. **WSL / WDL types follow the brochure and catalogue list.** Cage diameter (A / B / D / E) follows operating positions and across-tap withstand (a); stated phase-to-phase withstand (b) upgrades star neutral (Y) to full phase insulation (D) when needed. Missing non-brochure combinations are not given.
7. **Drum off-circuit types are the sold WDG / WLG** (single-phase, `3x` per three-phase set). WDG IV is 5x5 up to 5 positions, V is 6x5 up to 6, none on delta. WSG follows the catalogue (II / IV / V, up to 6 positions).
8. **A typed current is taken as the basis current** times the safety factor you set.
9. **Um follows the tap point** (`lib/transformer.ts`). Line end: the winding's class (132 kV → 145, 220 kV → 252). Neutral: the full class up to 72.5, above that 72.5 is assumed and flagged. Autotransformers: combined types only.
10. **Tapped windings of 220 kV and above take combined types only.**
11. **When Um is open, each choice is listed.** The tender's insulation picks one.

</details>

<br>

## Develop

<details>
<summary><b>Run, test, build</b></summary>

<br>

Node.js 22.12 or later for the repository (the published CLI runs on 20).

```bash
npm install
npm run dev              # http://127.0.0.1:3000
npm test
npm run lint
npm run build            # static site in out/
npm run oltc -- --help   # the CLI from source
npm run mcp -- --http    # the MCP server from source
npm run pack:cli         # the npm package, in pack/
```

| Path | Holds |
|------|-------|
| `lib/` | The engine (`selectOltc`), catalogue data, tap codes, translations, tests |
| `lib/cli.ts`, `scripts/oltc.ts` | The CLI |
| `lib/mcp.ts`, `scripts/oltc-mcp.ts`, `Dockerfile` | The MCP server |
| `dsh-plugin/` | The DeepSeek Harness plugin |
| `lib/formState.ts`, `lib/formEdits.ts`, `lib/formUrl.ts` | The form: state, edits, link format |
| `components/SelectorApp.tsx`, `components/selector/` | The selector page |
| `components/ChangelogView.tsx`, `lib/releaseNotes.ts` | Release notes (`npm run gen:activity` before a release) |
| `app/globals.css`, `app/fonts.css` | Styles and fonts |

Every push to `master` deploys to Vercel and GitHub Pages after `npm test`. Other branches and pull requests run lint, the type check, the tests and the build.

</details>

<details>
<summary><b>Order regression data</b></summary>

<br>

`docs/replay/` is not in the repository: it holds sold-order data and stays on the maintainer's disk. With it there, `npm test` runs every complete sold order through `selectOltc`: no illegal type may come out, and a legal sold type that covers the duty must be among the results. Without it, these tests skip.

</details>

---

<div align="center">

[Release notes](https://oltc-selector.vercel.app/changelog/) · [Terms](https://oltc-selector.vercel.app/terms/) · [Privacy](https://oltc-selector.vercel.app/privacy/) · MIT · For reference only

</div>
