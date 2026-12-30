# Catalogue source notes

`lib/catalog.ts` current axes are **not invented**. They come from:

1. **Technical brochures** (the public technical brochures)
2. **Commercial model headers** in the commercial catalogue list (type keys only)

Brochure text extracts are kept off the repository.

## Critical correction (2026-07)

Early scaffold put **CV2 currents = 350 / 500 / 600**.  
**CV2-500 does not exist.**

| Family | III currents (catalogue) | Notes |
|--------|--------------------------|--------|
| **CV2** | **350, 600 only** | Um 40.5 / 72.5 / 126 / 145; **III and I only** (no CV2II). positions 12 / 23; step 2000 V (10 ct) / 1500 V (12 ct); step capacity 700 / 800 kVA |
| CV | 350 (I also 700) | Um 40.5 / 72.5 |
| **SV** | **500** | Oil compound 500 A — not CV/CV2 |
| CM / CM2 | III/II **500, 600**; I 500/600/800/1200/1500 | Um 72.5 / 126 / 170 / 252 |
| SHZV | III/II 400/600/1000; I +1200/1500/1600/2400 | Um to 252 commercially; brochure also 300/363. SHZVG: III 1300/1500, I 1300/1500/2000/2400/3000/3600, 6000 V |
| **SDZV** | III **400/600/1000**; I 400/600/1000/1600/2400 | Dual-break vacuum. **Ust 6000 V**. III-Y only. No II, no I-1200/1500, no III-1300. Positions 14 / 27. 2024-11-13 技术数据 + 样本 |
| CMD | III 400/600/1000; I +1600/2400 | Positions 14 / 27 |
| HWV | 400 / **800** / 1000 | No 600 A; Um 17.5 / 40.5 / 72.5 |
| CVT | 160 / 200 | Um **12** only |
| CZ | 500 / 600 | Um 40.5 / 72.5; **always `3×CZI-…`** (catalogue list has no CZIII row) |
| HWDK | 1500 / 2000 / 2500 | 35 / 69 kV |
| **WSL / WDL** | **600 / 800 / 1000 / 1200 / 1600 / 2000 / 2400** | Um 12 / 72.5 / 126 / 145 / 170 / 252. OCTC (无载). `dutyKind=octc` only. Wiring roman II/IV/V/VI/VII/VIII is a form field (no I/III). Auto is linear WSLIV for both Y and D. Explicit roman wins (WSLII or WSLV on D 6x5 when the order says so). Cage diameter A (≤800 A, 2–5 pos) / B (2–5 pos) / D (2–11 pos) / E (2–17 pos) follows operating positions and across-tap withstand (a); stated phase-to-phase withstand (b) upgrades Y neutral to D full phase insulation when needed. Follows the WSL technical brochure and catalogue list. WSG/WG is drum OCTC — a separate family. |

## OCTC / 无载 (WSL · WDL)

De-energized cage tap changers. **Not** in the OLTC ranking (CV2→CM2→SHZV). Engine path is `dutyKind: "octc"` only; unset keeps today’s OLTC-only behaviour.

Commercial string: `WSLIV-800Y/170-6x5B` (family + roman series + Iᵤ + Y/D + Um + contact + size). List lookup uses the **CMA7** column on `WSL(WDL)` — never the hand-wheel cell, never an invented row. WSG A follows drum brochure Table 1-2 and drawings 10–12. Use only the three-phase wiring and contacts listed there, up to 1000 A at 12, 40.5, 72.5 and 126 kV. The reduced star insulation applies to C, not A. WDG is one phase, WLG two. One assembly does not determine the quantity for another transformer.

For B cages with 6–11 positions, the Chinese cage brochure Table 3, pp. 7–8 (edition 2013), distinguishes IV Y, IV D, V and VII. Keep the D/E default for IV, V and VII unless the opening is specified. Check the stated opening on its own table. VIII uses the English edition, p. 14. Missing internal withstand levels are not inherited from another voltage class. A historical type may be readable without qualifying as a standard recommendation.

## Compound vs combined

- **Combined** (SHZV/SDZV/CM/CM2/CMD/HWV): model may include selector grade `B|C|D|DE` after Um.
- **Compound** (CV/CV2/SV/CVT/CZ): **no** grade letter. Connection Y/D sits after current (`CV2III-350Y/40.5-…`).

## Ranking (worked cases)

Minimum adequate:

| Case | Answer |
|------|--------|
| 10 MVA 33 kV Δ CF | `CV2III-350D/40.5-10193G` |
| 103 MVA 138 kV Y W, across BIL 285 | `CM2III-600Y/72.5C-10193W` |
| 120 MVA 132 kV Δ, Um 145 | `CV2III-600D/145-12233W` |
| 220 MVA Δ, I≈626 > CM2 III | `3xCM2I-800/72.5C-10191W` |

Compound fails when across-tap LI ≳ 200 kV (CV2 internal a). Then combined + grade letter.

**Type existence:** emit only brochure types. CM / CM2 / CMD / SHZV / SDZV / SHZVG III is star-point Y — there is no `CM2III-…D` / `SDZVIII-…D`. Covering that duty with `3x…I-` is because the I type exists. Compound CV/CV2/SV and on-tank HWV III D are real types. **SHZVG III is Y only.** **SDZV axes follow its technical data. Do not copy the 2020 export booklet III-1300 / I-3000.** CM2/CM/CMD II list rows omit Y/D after current (`CM2II-500/72.5B`). WSL/WDL OCTC rows follow the WSL technical brochure and catalogue list (e.g. `WSLIV-600D/72.5-9x8D` is valid; `7x6E` at 170 kV or Um 40.5/145 outside the list is not). A list Y/D alias is not a type.

## Do not

- Invent intermediate currents (especially **CV2-500**).
- Put selector grade on CV/CV2.
- Use CM III 800/1000 — three-phase CM/CM2 stop at 600 A; go SHZV/CMD or single-phase for higher I.
- Default-rank SHZV when CV2/CM2 already meet the duty.
- Invent combined III-D (`CM2III-…D/`, `SHZVIII-…D/`, `SDZVIII-…D/`). A Y/D alias is not a type.
- Invent SDZV II, I-1200/1500, III-1300, or 18-contact / 35-position SDZV (brochure drawings stop at 14273W).

### 3.4.0 audit · WSL catalogue boundaries

- The English cage brochure and the Chinese data sheet both include 3000 A in Table 1. Above the regular 2400 A range, automatic selection requires a complete indexed three-phase WSL 3000 A row. A listed 2500 A type remains available for lookup with an engineering review note.
- Size B with 6–11 positions (e.g. `WSLVII-600D/72.5-10x9B`) is in the list and in the Chinese data sheet of **2013**, an older edition that is still in circulation. The 2021 book and the leaflet of July 2026 stop size B at 5 positions and draw the 12×11 ring for D and E only. So IV, V and VII take D or E from 72.5 kV up; a stated B opening is still checked, on a from the 2013 table and b from the 2021 one, with a factory review.
- Where the Chinese and English books differ (CM2, CZ, SHZV with 16 or 18 contacts, CMD 400 A, drum short circuit), the type stays and `lib/factoryReview.ts` says what to confirm. Never take the higher figure in silence.
- Reproduce the synthetic checks with `npx vitest run lib/selector390.test.ts`. Set `OLTC_AUDIT` to a writable JSON path for per-case results. The cross-surface checks run the internal argument adapter, in-memory MCP, web form decoder and panel readback without a browser.
