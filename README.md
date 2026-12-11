<div align="center">

**English** · [简体中文](README.zh-CN.md)

<img src="docs/assets/hero.svg" alt="OLTC Selector: the type string CV2III-350Y/72.5-10193W with each coded part named" width="100%">

# OLTC Selector

**Transformer duty in. The smallest catalogue tap-changer type that covers it out.**

On-load and off-circuit · 2025 catalogue · six languages · no prices

[![npm](https://img.shields.io/npm/v/oltc-selector?color=2f6bff&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![license](https://img.shields.io/badge/license-MIT-0f172a)](LICENSE)

### [Open the web page](https://oltc-selector.vercel.app/) · [Mirror](https://erict16.github.io/oltc-selector/) · [CLI page](https://oltc-selector.vercel.app/agents/) · [DeepSeek Harness plugin](https://oltc-selector.vercel.app/dsh/) · [npm](https://www.npmjs.com/package/oltc-selector) · [Release notes](CHANGELOG.md)

</div>

> [!NOTE]
> A private helper, not a manufacturer's site. It gives no prices. The type is a starting point: get engineering confirmation before an order.

**On this page:** [Read the type](#read-the-type) · [Web page](#web-page) · [AI assistant](#ai-assistant) · [CLI](#cli) · [MCP server](#mcp-server) · [How it picks](#how-it-picks) · [Develop](#develop)


<br>

## Read the type

| Part | In `CV2III-350Y/72.5-10193W` | Meaning |
|------|:----:|---------|
| Family | `CV2` | Vacuum, compound (selector switch), in tank |
| Phases | `III` | One three-phase unit. `3x…I` is three single-phase units |
| Current | `350` | Rated through-current, A |
| Connection | `Y` | Star point. `D` is delta |
| Um | `72.5` | Highest voltage for equipment, kV |
| Tap code | `10193W` | Contact pitch 10, 19 positions, 3 mid positions, reversing (`W`) |

The Chinese page shows three families by their Chinese catalogue names: `CV2` as `VCV-G`, `CM2` as `VCM`, `SHZVG` as `CHVT`. The CLI and the other languages use the codes above.

<details>
<summary><b>All families the selector knows</b></summary>

<br>

| Family | Kind | Mounting |
|--------|------|----------|
| `CV2` | Vacuum, compound | In tank |
| `CM2` · `SHZV` · `SDZV` · `SHZVG` | Vacuum, combined | In tank |
| `HWV` | Vacuum, combined | On tank |
| `CV` · `SV` | Oil, compound | In tank |
| `CM` · `CMD` | Oil, combined | In tank |
| `CVT` · `CZ` | Vacuum, for dry-type transformers | Dry-type |
| `HWDK` | Oil, for reactors | Reactor |
| `WSL` | Off-circuit, cage | In tank |
| `WDG` · `WLG` · `WSG` | Off-circuit, drum | In tank |

</details>

## Web page

<p align="center">
<img src="docs/assets/phone-form.png" alt="The form on a phone: the transformer and duty cards, with the type in a bar at the bottom" width="280">
&nbsp;&nbsp;&nbsp;
<img src="docs/assets/phone-result.png" alt="The result on a phone: the type, its coded parts, the loads as bars and the winding sketch" width="280">
</p>

| Card | What you set |
|------|--------------|
| **Transformer** | Kind, where the tap changer sits, tapped winding, rated voltage, insulation to earth |
| **Duty** | Capacity or through-current, regulation, ± steps, step size, mid positions, phases |
| **Tap changer** | On-load or off-circuit, arc quenching, construction, mounting, selector insulation grade (a letter, or the stated withstand values), Imax safety factor |

The result card shows the type with a copy button, one cell per coded part, the loads as bars (current, step voltage, step capacity), the switch data (construction, withstand to earth, mounting, transformer taps), a winding sketch, the notes you must act on, and the other types that cover the duty. Click another type in that list to put it on the card.

<details>
<summary><b>Good to know</b></summary>

<br>

- **Custom** in a dropdown opens a typed field.
- The form lives in the address after `#`. Send the address and the other person sees the same selection.
- Click a point on the winding sketch to move the tap changer there.
- On a phone the type stays in a bar at the bottom. Its arrow jumps to the full result.
- Printing gives the result card only.
- Languages: 中文, English, Tiếng Việt, Español, Türkçe, Bahasa Indonesia. The first visit follows the browser language.

</details>

## AI assistant

Any assistant that can run shell commands works (Claude, ChatGPT, Codex). Send it this line:

```text
Use oltc-selector from npm to pick a tap-changer type for me. Run npx -y oltc-selector@latest --help first, then ask me for any missing data.
```

Then send the transformer data the way you would write it in a chat:

> Pick one for a transformer with both on-load and off-circuit taps: 110 kV, on-load ±8×1.25%, off-circuit 5 positions, 350 A, taps at the HV neutral.

It runs the CLI once for each tap changer and answers with two types, on-load and off-circuit, each with its reasons and notes. The [CLI page](https://oltc-selector.vercel.app/agents/) has the line and more examples in six languages.

## CLI

The command-line tool is on npm: **[oltc-selector](https://www.npmjs.com/package/oltc-selector)**. Its page has the install line, examples and every flag.

```bash
npm i -g oltc-selector
```

The web page, the AI assistant, the CLI and the MCP server run the same engine (`selectOltc`), so they give the same type.

## MCP server

For any agent that speaks MCP: ChatGPT, Claude Code, WorkBuddy or an in-house agent on a self-hosted model. The npm package has a second command, `oltc-mcp`: one file, Node.js 20, works offline. Its one outside call is a daily check for a newer release (`OLTC_NO_UPDATE_CHECK=1` turns it off).

```bash
oltc-mcp --http --host 0.0.0.0 --port 8787   # endpoint /mcp
```

Two read-only tools: `select_tap_changer` (the CLI flags as parameters, the CLI's JSON back) and `explain_type` (a type read part by part, with its existence check). Docker, stdio and the token are in [docs/mcp.md](docs/mcp.md).

## DeepSeek Harness plugin

The agent picks the type and the selector's web page opens beside the chat by itself, with every parameter and the wiring sketch, in the chat's language; it follows as the chat changes things. Change it there and **Send to chat** for the new type. Offline, no prices. Add it by name in Plugins: `oltc-selector-dsh` ([plugin page](https://oltc-selector.vercel.app/dsh/), [docs/dsh.md](docs/dsh.md)).

## How it picks

```mermaid
flowchart LR
  A["Transformer<br/>MVA · kV · tap point"] --> B["Duty<br/>Imax · Ust · Um"]
  B --> C["Rank the types that cover it<br/>CV2 → CM2 → SHZV → SDZV → SHZVG"]
  C --> D{"In the brochure<br/>or the 2025 list?"}
  D -- yes --> E["Type · reasons · notes"]
  D -- no --> F["Next type in the ranking"]
  F --> D
```

The tap point sets the current, the step voltage and Um. A typed Y or D does not.

<details>
<summary><b>The eleven selection rules</b></summary>

<br>

1. **Minimum-adequate, not SHZV-by-default.** Rank **CV2 → CM2 → SHZV → SDZV → SHZVG**. SDZV (dual-break, Ust 6000 V) only when SHZV step voltage or step capacity is short. Prefer one three-phase unit over `3×` singles when a brochure III type exists.
2. **OLTC existence comes from brochure / catalogue axes** (`lib/catalog.ts`), **not price-list Y/D twins**. A 2025 list row that prices `CM2III-…D` the same as Y does **not** make `CM2III-…D` a type.
3. **No CV2-500.** CV2 III currents are 350 and 600 only.
4. **No combined III-D.** CM / CM2 / CMD / SHZV / SDZV / SHZVG three-phase strings are star-point Y. Cover delta with `3x…I-` when that I type exists. Compound **CV / CV2 / SV** and on-tank **HWV** III-D **do** exist. No SDZV II, I-1200/1500, or III-1300.
5. **Compound has no selector grade letter.** No `CV2III-350Y/40.5B-…`. Combined in-tank may have B/C/D/DE after Um.
6. **WSL / WDL existence is 2025-list row keys without prices** (`lib/listIndex.data.json`). Missing rows (no `WSLIV-2000D/126`, no `7x6E` @ 72.5) are not emitted.
7. **Drum OCTC is the sold WDG / WLG** (single-phase, `3x` per three-phase set, no Y/D in the string). Existence is the distinct sold OS rows (`DRUM_SOLD_ROWS` in `lib/listIndex.ts`). WDG IV is 5x5 up to 5 positions, V is 6x5 up to 6; no WDG on D. **WSG** is catalogue axes only (II/IV/V, 4x5/6x5, up to 6 positions) and stays for the D quote `WSGII-800D/40.5-4x5A`.
8. **Typing Imax (`--iu`) does not apply a safety factor.** `--k` only applies on the transformer-capacity (`--mva`) path.
9. **Um is set where the tap changer sits** (`lib/transformer.ts`). Line end: the winding system's class (132 kV → 145, 220 kV → 252). Neutral: the full class up to 72.5; above that 72.5 is assumed (126 for the 400 kV class) and flagged. Autotransformer, combined types only (no CV / CV2 / SV): series winding at the HV class, MV line at the MV class, neutral end as any neutral.
10. **Tapped windings on 220 kV class and above take combined types only.** 2025–2026 OS: 67 of 67 were CM / CM2 / SHZV.
11. **An open Um is shown as a choice.** Star points above 72.5 and autotransformers list the type at each Um class; the tender's insulation picks one (`--earth-um`, or a row on the card).

</details>

## Develop

Node.js 22.12 or later for the repository (the published CLI runs on 20).

```bash
npm install
npm run dev        # http://127.0.0.1:3000
npm test
npm run lint
npm run build      # static export to out/
npm run oltc -- --help   # the CLI from source
npm run mcp -- --http    # the MCP server from source
npm run pack:cli   # the npm package, in pack/
```

| Path | Holds |
|------|-------|
| `lib/` | The engine (`selectOltc`), catalogue data, tap codes, translations, tests |
| `lib/cli.ts`, `scripts/oltc.ts` | The CLI and its entry |
| `lib/mcp.ts`, `scripts/oltc-mcp.ts`, `Dockerfile` | The MCP server (on the CLI's code), its entry, its image |
| `docs/cli.md`, `docs/mcp.md` | The CLI and MCP docs. `npm run pack:cli` makes them the npm page |
| `lib/formState.ts`, `lib/formEdits.ts`, `lib/formUrl.ts` | The form: its state, each edit, the link format |
| `components/SelectorApp.tsx`, `components/selector/` | The selector page and its parts |
| `components/AgentsGuide.tsx`, `lib/i18nAgents.ts` | The CLI page and its copy |
| `components/ChangelogView.tsx`, `lib/releaseNotes.ts`, `lib/activity.ts` | The release notes page. Run `npm run gen:activity` before a release |
| `components/LegalView.tsx`, `lib/legalText.ts` | Terms and Privacy |
| `app/globals.css` | Styles |

Every push to `master` deploys to Vercel and to GitHub Pages; both run `npm test` before the build. A pull request, or a push to any other branch, runs lint, the type check, the tests and the build (`.github/workflows/test.yml`).

<details>
<summary><b>OS regression data</b></summary>

<br>

`docs/replay/` is not in the repository: it holds sold-order data (buyer names, serials) and stays on the maintainer's disk. There, `2025-os-sales.xlsx` and `2026-os-sales.xlsx` hold the sold type and its duty (Imax, Um, Ust, ±, Y/D, phases, serial). Rebuild them from JSON:

```bash
python scripts/os-to-excel.py
```

With the data on disk, `npm test` runs `selectOltc` on every complete row: no illegal type may come out, and a legal sold type that covers the duty must appear in the ranked results. CI and a fresh clone do not have the data, so these tests skip there.

</details>

---

<div align="center">

[Terms](https://oltc-selector.vercel.app/terms/) · [Privacy](https://oltc-selector.vercel.app/privacy/) · MIT · For reference only

</div>
