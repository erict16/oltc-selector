<div align="center">

**English** · [简体中文](README.zh-CN.md)

<br>

# OLTC Selector

### Enter the transformer nameplate. Get the exact tap-changer type.

On-load (OLTC) and off-circuit (OCTC) tap-changer sizing straight from the catalogue and technical brochures.<br>
Same engine in the browser and inside your AI assistant. Six languages. No prices.

<br>

[![Open Web App](https://img.shields.io/badge/Open_Web_App-oltc--selector.vercel.app-2864a8?style=for-the-badge)](https://oltc-selector.vercel.app/)
[![AI Plugin](https://img.shields.io/badge/AI_Plugin-Setup_Guide-18181b?style=for-the-badge)](https://oltc-selector.vercel.app/plugin/)

[![npm](https://img.shields.io/npm/v/oltc-selector?style=flat-square&color=2864a8&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://img.shields.io/github/actions/workflow/status/erict16/oltc-selector/deploy-pages.yml?style=flat-square&label=build)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![languages](https://img.shields.io/badge/languages-6-52525b?style=flat-square)](https://oltc-selector.vercel.app/)
[![license](https://img.shields.io/badge/license-MIT-52525b?style=flat-square)](LICENSE)

<br>

<a href="https://oltc-selector.vercel.app/">
  <img src="docs/assets/desktop.webp" alt="OLTC Selector: transformer parameters on the left; selected type, load bars, and winding sketch on the right" width="100%">
</a>

</div>

---

## Why use it

Give it what is on the nameplate or tender line — MVA, kV, tap range, and where the tap changer sits. It calculates the through-current, step voltage, step capacity, and insulation level, then picks **the smallest real catalogue type that covers the duty** and explains every step.

<table>
<tr>
<td width="50%" valign="top">

**Only real catalogue types**<br>
Every output is verified against the technical brochures and catalogue lists. It never invents a combination that cannot be built.

</td>
<td width="50%" valign="top">

**Shows the full working**<br>
Load bars against switch ratings, an interactive winding sketch, step-by-step formulas, and plain cautions for anything you still need to confirm.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**One engine, web + AI**<br>
The web app and every AI plugin run the exact same sizing code — and can also decode or check a proposed type string against a duty.

</td>
<td width="50%" valign="top">

**Local, fast, no prices**<br>
Sizing runs locally in your browser or on your machine. No account, no pricing data, light & dark themes, and full offline support in plugins.

</td>
</tr>
</table>

> [!NOTE]
> Independent engineering helper, not an official manufacturer tool. Treat the selected type as a starting point and confirm with engineering before placing an order.

---

## Use it in the browser

Open **[oltc-selector.vercel.app](https://oltc-selector.vercel.app/)** ([GitHub Pages mirror](https://erict16.github.io/oltc-selector/)).

- **Live sizing** — the type, load bars, and winding diagram update as you edit.
- **Full coverage** — two-winding and autotransformers, neutral / mid-winding / line-end / series-winding / MV-line taps, dry-type transformers, shunt reactors, and off-circuit cage or drum switches.
- **Custom withstands** — enter stated lightning impulse and AC withstand values (`a`, `a1`, `b`, `c1`, `c2`) when a tender calls for them.
- **Six languages** — English · 中文 · Tiếng Việt · Español · Türkçe · Bahasa Indonesia.

<p align="center">
  <img src="docs/assets/phones.webp" alt="Mobile layout: result on top, sticky type bar at the bottom while editing" width="640">
</p>

---

## Use it in your AI assistant

Install once from npm — no git, no GitHub access required. Works offline after install.

| Assistant | Install command | Experience |
|-----------|-----------------|------------|
| **Claude Code** | `npx -y oltc-selector@latest setup claude` | Chat tools + live selector in the sidebar |
| **Codex** | `npx -y oltc-selector@latest setup codex` | Chat tools + tap-changer skill |
| **Antigravity** | `npx -y oltc-selector@latest setup antigravity` | Chat tools + interactive offline side panel |
| **WorkBuddy** | `npx -y oltc-selector@latest setup workbuddy` | Chat tools + tap-changer skill |
| **DeepSeek Harness** | `npx -y oltc-selector@latest setup dsh` | Chat tools + offline side panel with **Send to chat** |
| **Any MCP client** | Paste the JSON snippet below | Standard stdio or HTTP MCP server |

Then just ask in plain language:

> *"Pick an on-load tap changer for 240 MVA 220±8×1.25%/15.75 kV YNd11, regulation at the HV neutral."*
>
> *"Check whether CV2III-350Y/72.5-10193W covers 40 MVA 110±8×1.25%/10.5 kV YNd11."*

<details>
<summary><b>Manual MCP config (ChatGPT, Cursor, Kimi Code, or air-gapped intranet)</b></summary>

<br>

Add this to your client's MCP settings:

```json
{
  "mcpServers": {
    "oltc-selector": {
      "command": "npx",
      "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"]
    }
  }
}
```

Step-by-step guides and offline packages: **[oltc-selector.vercel.app/plugin](https://oltc-selector.vercel.app/plugin/)** · Intranet HTTP mode: [docs/mcp.md](docs/mcp.md).

</details>

---

## Anatomy of a type string

Every segment maps directly to a physical or electrical rating:

```text
CV2   III   -   350   Y   /   72.5   -   10193W
│     │         │     │       │          └─ Tap code: pitch 10, 19 positions, 3 mid, reversing (W)
│     │         │     │       └──────────── Highest voltage for equipment Um (kV)
│     │         │     └──────────────────── Connection: Y = star point, D = delta / line end
│     │         └────────────────────────── Rated through-current Iu (A)
│     └──────────────────────────────────── Phases: III = one 3-phase unit (3x…I = three 1-phase units)
└────────────────────────────────────────── Series: vacuum, compound, in-tank
```

Domestic Chinese naming is supported automatically when using Chinese: `CV2` → `VCV-G`, `CM2` → `VCM`, `SHZVG` → `CHVT`.

<details>
<summary><b>All 18 supported tap-changer families</b></summary>

<br>

| Family (Export / Domestic) | Medium & Construction | Mounting |
|----------------------------|-----------------------|----------|
| `CV2` (`VCV-G`) | Vacuum · Compound | In tank |
| `CM2` (`VCM`) · `SHZV` · `SDZV` · `SHZVG` (`CHVT`) | Vacuum · Combined | In tank |
| `HWV` | Vacuum · Combined | On tank |
| `CV` · `SV` | Oil · Compound | In tank |
| `CM` · `CMD` | Oil · Combined | In tank |
| `CVT` · `CZ` | Vacuum · Dry-type transformers | Dry-type |
| `HWDK` | Oil · Regulating shunt reactors | Reactor |
| `WSL` · `WDL` | Off-circuit · Cage | In tank |
| `WDG` · `WLG` · `WSG` | Off-circuit · Drum | In tank |

</details>

---

## How it picks a type

```mermaid
flowchart LR
  A["Transformer<br/>MVA · kV · tap point"] --> B["Duty<br/>Iu · Ust · Um · withstand"]
  B --> C["Candidate types<br/>smallest rating first"]
  C --> D{"Exists in brochure<br/>or catalogue?"}
  D -- yes --> E["Type · working · cautions"]
  D -- no --> F["Next candidate"]
  F --> D
```

<details>
<summary><b>Engineering rules in detail</b></summary>

<br>

1. **Smallest that covers it.** On-load vacuum order: `CV2 → CM2 → SHZV → SDZV → SHZVG`. `SDZV` (double break, Ust 6000 V) is picked only when `SHZV` is short on step voltage or step capacity. One three-phase unit is preferred over three single-phase units when the `III` type exists.
2. **Catalogue-backed only.** On-load types come from the brochure and catalogue (`lib/catalog.ts`), not from price-list rows.
3. **No CV2-500.** `CV2 III` is manufactured in 350 A and 600 A only.
4. **Combined three-phase types are star point (Y).** `CM`, `CM2`, `CMD`, `SHZV`, `SDZV`, and `SHZVG` cover delta with three single-phase `3x…I-` units where available. Compound `CV` / `CV2` / `SV` and on-tank `HWV` offer `III D`. No `SDZV II`, `I-1200/1500`, or `III-1300`.
5. **Selector grades.** Compound types carry no grade letter; combined in-tank types carry `B / C / D / DE` after `Um` as required by insulation.
6. **WSL / WDL types follow the brochure and catalogue list.** Cage size (`A / B / D / E`) follows operating positions and across-tap withstand (`a`); stated phase-to-phase withstand (`b`) upgrades star neutral (`Y`) to full phase insulation (`D`) when required.
7. **Off-circuit drum (`WDG` / `WLG` / `WSG`).** Sold single-phase `WDG` / `WLG` (`3x` per three-phase set): `WDG IV` is `5x5` up to 5 positions, `V` is `6x5` up to 6, none on delta. `WSG` follows catalogue series `II / IV / V` up to 6 positions.
8. **Typed current.** Taken as the selected basis current multiplied by the safety factor `k`.
9. **Um follows the tap point** (`lib/transformer.ts`). Line end uses the winding's Um class (`132 kV → 145`, `220 kV → 252`). Neutral uses the full class up to `72.5 kV`; above that, `72.5 kV` is assumed and flagged with a caution. Autotransformers use combined types only.
10. **220 kV and above.** Tapped windings rated 220 kV and up use combined types only.
11. **Open Um.** When neutral or tap-point insulation is not fixed by the input, all valid Um options are listed for confirmation.

</details>

---

## Development

<details>
<summary><b>Build, test, and package from source</b></summary>

<br>

Requires **Node.js 22.12+** for development (the packaged MCP server runs on **Node.js 20+**).

```bash
npm install
npm run dev              # Local web app at http://127.0.0.1:3000
npm test                 # Unit & catalogue regression suite (Vitest)
npm run lint             # ESLint
npm run build            # Static export to out/
npm run mcp -- --http    # Run MCP server over HTTP from source
npm run pack:mcp         # Build npm package in pack/
npm run pack:dsh         # Build DeepSeek Harness plugin in pack-dsh/
```

| Path | Purpose |
|------|---------|
| `lib/` | Core sizing engine (`selectOltc`), catalogue data, tap codes, i18n, tests |
| `lib/mcp.ts`, `scripts/oltc-mcp.ts` | MCP server (stdio & HTTP) and `setup` installer |
| `plugins/oltc-selector/` | Plugin manifests, skill, and Claude Code sidebar hook |
| `dsh-plugin/` | DeepSeek Harness offline sidebar plugin |
| `components/SelectorApp.tsx`, `components/selector/` | Interactive web selector UI |
| `app/globals.css`, `app/styles/`, `app/fonts.css` | Tailwind v4 styles, light/dark tokens, bundled IBM Plex fonts |

Pushes to `master` run `npm test` and deploy to Vercel and GitHub Pages automatically.

> **Order regression data:** `docs/replay/` (sold-order validation data) is kept local and never committed. When present, `npm test` replays every complete order through `selectOltc` to guarantee zero illegal types; when absent, those tests skip cleanly.

</details>

---

<div align="center">

[Release Notes](https://oltc-selector.vercel.app/changelog/) · [AI Plugins](https://oltc-selector.vercel.app/plugin/) · [Terms](https://oltc-selector.vercel.app/terms/) · [Privacy](https://oltc-selector.vercel.app/privacy/) · [MIT License](LICENSE)

<sub>For engineering reference only — confirm final tap-changer selection with the manufacturer before ordering.</sub>

</div>
