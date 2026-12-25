<div align="center">

<br>

<a href="https://oltc-selector.vercel.app/">
  <img src="plugins/oltc-selector/assets/icon.svg" width="56" height="56" alt="OLTC Selector">
</a>

# OLTC Selector

**Enter the transformer nameplate. Get the exact catalogue tap-changer type.**

On-load (OLTC) and off-circuit (OCTC) sizing verified against technical brochures and catalogue tables.<br>
One deterministic engine in your browser and inside your AI assistant · 6 languages · Zero pricing data.

<br>

**[Open Web App](https://oltc-selector.vercel.app/)** &nbsp;·&nbsp; **[AI Plugin Setup](https://oltc-selector.vercel.app/plugin/)** &nbsp;·&nbsp; **[Changelog](https://oltc-selector.vercel.app/changelog/)** &nbsp;·&nbsp; **[npm](https://www.npmjs.com/package/oltc-selector)** &nbsp;·&nbsp; **[简体中文](README.zh-CN.md)**

<br>

<a href="https://oltc-selector.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/desktop.webp">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/desktop.webp">
    <img src="docs/assets/desktop.webp" alt="OLTC Selector — transformer parameters on the left; catalogue type, load margins, and interactive winding schematic on the right" width="100%">
  </picture>
</a>

</div>

---

### What it solves

Sizing a tap changer from a tender line or order specification means juggling tap-point currents, variable-flux autotransformer turns, step voltages, selector grades (`B / C / D / DE`), and per-family insulation tables (`Um`, `a`, `a1`, `b`, `c1`, `c2`) — while avoiding catalogue combinations that do not exist.

OLTC Selector computes the duty locally and returns **the smallest real catalogue type that covers it**, with every formula, load ratio, and engineering caution laid out in the open.

- **Catalogue-exact** — every emitted designation is checked against technical brochures and catalogue tables; it never invents a buildable-looking phantom type.
- **Full working, not a black box** — load bars against switch ratings, an interactive IEC winding schematic, step-by-step KaTeX formulas, and upfront sanity checks for swapped `LI / AC`, `a1 > a`, or 3× / √3× current mismatches.
- **Transformer & switch cleanly separated** — enter the transformer's earth and winding withstands (`LI / AC kV`) directly; the engine maps them to each family's real table and checks them against any switch `Um` or selector grade floor.
- **Same engine in web & AI** — runs offline in your browser or as a local MCP server across Claude Code, Codex, Antigravity, WorkBuddy, and DeepSeek Harness.

> [!NOTE]
> Independent engineering helper, not an official manufacturer tool. Treat the selected type as a starting point and confirm with engineering before placing an order.

---

### Real example, end to end

```text
Input      240 MVA · 220±8×1.25% / 15.75 kV · YNd11 · HV neutral
           ──────────────────────────────────────────────────────
Duty       Imax = 699.8 A  ·  Ust = 1588 V  ·  Pst = 1111 kVA  ·  Um = 72.5 kV (assumed)
           ──────────────────────────────────────────────────────
Selected   SHZVIII-1000Y/72.5B-10193W   (smallest catalogue type covering all limits)
Cautions   Neutral Um assumed 72.5 kV (alternates: 126 / 170 / 252 kV)
           Reversing > 121 kV: confirm tie-in resistor from winding capacitances
```

---

### Anatomy of a type string

```text
CV2   III   -   350   Y   /   72.5   -   10193W
│     │         │     │       │          └─ Tap code: pitch 10, 19 positions, 3 mid, reversing (W)
│     │         │     │       └──────────── Highest voltage for equipment Um (kV)
│     │         │     └──────────────────── Connection: Y = star point, D = delta / line end
│     │         └────────────────────────── Rated through-current Iu (A)
│     └──────────────────────────────────── Phases: III = one 3-phase unit (3x…I = three 1-phase units)
└────────────────────────────────────────── Series: vacuum, compound, in-tank
```

Chinese mode automatically displays domestic designations first (`VCV-G` for `CV2`, `VCM` for `CM2`, `CHVT` for `SHZVG`); English mode displays export designations first.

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

### Use it in your AI assistant

Install or update with one npm command — no git, no GitHub access required. Works offline after install.

| Assistant | Install / update command | Experience |
|-----------|--------------------------|------------|
| **Claude Code** | `npx -y oltc-selector@latest setup claude` | Chat tools + live selector in the sidebar |
| **Codex** | `npx -y oltc-selector@latest setup codex` | Chat tools + tap-changer skill |
| **Antigravity** | `npx -y oltc-selector@latest setup antigravity` | Chat tools + interactive offline side panel |
| **WorkBuddy** | `npx -y oltc-selector@latest setup workbuddy` | Chat tools + tap-changer skill |
| **DeepSeek Harness** | `npx -y oltc-selector@latest setup dsh` | Chat tools + offline side panel with **Send to chat** |
| **Any MCP client** | Paste the JSON snippet below | Standard stdio or intranet HTTP MCP server |

Then ask in plain language:

> *"Pick an on-load tap changer for 240 MVA 220±8×1.25%/15.75 kV YNd11, regulation at the HV neutral."*
>
> *"Check whether CV2III-350Y/72.5-10193W covers 40 MVA 110±8×1.25%/10.5 kV YNd11."*

<details>
<summary><b>Manual MCP config (Cursor, Kimi Code, or air-gapped intranet)</b></summary>

<br>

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

Full setup guide and offline zips: **[oltc-selector.vercel.app/plugin](https://oltc-selector.vercel.app/plugin/)** · Intranet HTTP mode: [docs/mcp.md](docs/mcp.md).

</details>

---

### Engineering rules

<details>
<summary><b>All 11 catalogue & sizing rules</b></summary>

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

### Development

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
| `lib/` | Core sizing engine (`selectOltc`), catalogue data, OCTC rules, tap codes, i18n, tests |
| `lib/mcp.ts`, `scripts/oltc-mcp.ts` | MCP server (stdio & HTTP) and `setup` installer |
| `plugins/oltc-selector/` | Plugin manifests, skill, and Claude Code sidebar hook |
| `dsh-plugin/` | DeepSeek Harness offline sidebar plugin |
| `components/SelectorApp.tsx`, `components/selector/` | Interactive web selector UI |
| `app/styles/`, `app/fonts.ts` | TypeScript CSS pipeline (lightningcss), light/dark tokens, bundled IBM Plex fonts |

> **Order regression data:** `docs/replay/` (sold-order validation data) is kept local and never committed. When present, `npm test` replays every complete order through `selectOltc` to guarantee zero illegal types; when absent, those tests skip cleanly.

</details>

---

<div align="center">

[Web App](https://oltc-selector.vercel.app/) · [GitHub Pages Mirror](https://erict16.github.io/oltc-selector/) · [AI Plugins](https://oltc-selector.vercel.app/plugin/) · [Changelog](https://oltc-selector.vercel.app/changelog/) · [Terms](https://oltc-selector.vercel.app/terms/) · [Privacy](https://oltc-selector.vercel.app/privacy/) · [MIT License](LICENSE)

<sub>For engineering reference only — confirm final tap-changer selection with the manufacturer before ordering.</sub>

</div>
