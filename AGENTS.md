# Agent notes — OLTC Selector

## Labels and descriptions

Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining. **2026-11-03 Eric: permanent.** Hierarchy, grouping and clear controls carry the meaning; no caption that the page still makes sense without. Keep error messages, action feedback, and cautions the user must act on (assumed Um, 须工程确认).

## Icons

**Do not invent or hand-draw icons** (Unicode glyphs like `▾`/`→`, DIY SVGs, emoji decoys, Imagine-drawn icons). They look wrong in this UI. **2026-09-11 Eric: 记死了. Match the app or use an open-source set already in the repo. Native `<select>` keeps the system arrow.**

Use **[@heroicons/react](https://heroicons.com/)** (official Tailwind CSS icon set):

```tsx
import { ChevronDownIcon } from "@heroicons/react/24/outline";
// <ChevronDownIcon className="h-4 w-4" />
```

Prefer `24/outline` for chrome; keep stroke consistent with surrounding muted ink.

One exception: the tab icon is a drawn yellow bolt, `app/icon.svg` (**2026-11-17 Eric**: "你自己画一个吧，和苹果的闪电稍微像一点就行"; the ⚡ emoji showed Microsoft's bolt on Windows, and Apple's emoji art cannot be used). **2026-11-17 Eric: no bolt in the page header** — the header starts with the name; the bolt is the tab icon only.

## OCTC wiring

When `dutyKind=octc`, the form swaps **调压方式** (W/G/0) for **接线方式** (WSL/WSG roman II/IV/V/VI/VII/VIII). Option labels follow WSL brochure 表1: II 正反调, IV 线性调, V 单桥跨接, VI Y-D转换, VII 双桥跨接, VIII 串并联. On-load puts 调压方式 back. Y/D is a separate field and does not pick the roman. Default is 自动, resolved by the engine as the CLI does (IV; WSG on D → II). I and III are not in the 2025 list — do not invent them.

Result card **开关结构** (not 工作位置): CV/CV2/SV/CVT/CZ → 复合式; CM/CM2/SHZV/SDZV/CMD/HWV → 组合式; WSL/WDL → 笼式; WDG/WLG/WSG → 鼓式. Positions stay in the type string (`10193W` = 19 mech / 17 transformer steps).

## CLI

CLI: `npm run oltc -- <args>` in this repo (published pack: `npx -y oltc-selector@3.0.2`). Same engine as the web app. `--kind auto --tap junction --hv 225 --mv 115` for autotransformers (`--tap neutral` with `--regulates hv|mv` for neutral-end regulation: one III Y switch on the common-winding current, worst tap); the tap point, not a typed Y/D, sets current, Ust and Um (`lib/transformer.ts`). No prices. `--octc`, `--structure combined|compound|cage|drum`, `--series II…VIII`. `--grade B|C|D|DE`, or stated withstand `--across-li/-ac` (a), `--b-li/-ac`, `--c1-li/-ac`, `--c2-li/-ac`. WSL/WDL existence is `lib/listIndex.ts` (keys only). Do not commit list RMB, coefficients, or the 2025 xlsx.

No agent dock on `/` (removed 2026-11-13); the CLI page `/agents/` has no header tab since **2026-12-11** (Eric: users take the MCP; the MCP page links to it) (the CLI page, **2026-11-20 redesign**: the release notes' narrow column; a numbered timeline — send this line to the AI assistant, send the data, get the type — then real questions as a list, then examples / flags / install as tabs; light surfaces, the only dark block is the CLI output in the install tab; no Node.js line, the pack is on npm). `/agents/` and `/changelog/` share the white `.doc-page` ground (modelled on Linear / Cursor / Vercel): **2026-11-17 Eric: no Notion style**, no toggles or Notion tag colours; release notes are all open with version and month in a sticky left column. `/terms/` and `/privacy/` (**2026-11-18**) use the release-notes column and header bar, one language at a time from `lib/legalText.ts` (all six); pills above the title switch the two. Its examples are real CLI runs: re-run them when the engine changes a type. Agent skill is a separate private repo (not in this tree). Selection only; after `oltc`, check brochure existence and explain why the type is correct.

## MCP

`lib/mcp.ts` (tools) and `scripts/oltc-mcp.ts` (stdio / `--http`) are a layer on `runCli` and `parseTypeString`: no selection logic of their own, so a change to the engine or a CLI flag reaches the MCP without an edit, except a new flag, which needs a parameter in `SELECT_SHAPE` (the test fails without one). Parameters are the flag names in snake_case. One network call only: **2026-12-11 Eric (#114)** the MCP asks GitHub for the latest release number at start and once a day (`lib/mcpUpdate.ts`), in the background, and adds `update` to results when a newer one is out. Never installs; offline it is silent; `OLTC_NO_UPDATE_CHECK=1` turns it off for an intranet that must not call out. Customer names, hosts and deployment notes stay out of this repository.

The page `/mcp/` (`components/McpGuide.tsx`, copy in `lib/i18nMcp.ts`; header tab, **2026-12-10**) downloads from the GitHub release of tag `v<APP_VERSION>` (`lib/mcpRelease.ts`). Page subtitles (`.cli-lead`) and step lines (`.cli-step-b`) stay on one line at desktop width in every language (**2026-12-11 Eric**): about 40 Chinese characters or 80 Latin. A release: merge the version commit, then push the tag; `.github/workflows/release.yml` tests, builds the amd64 and arm64 images, smoke-tests each (`scripts/mcp-smoke.mjs`) and uploads the files. Until the tag is pushed the page's download links 404. npm publish stays manual: `npm run pack:cli && npm publish ./pack` (the `./` matters: a bare `pack` is read as a package name).

## DeepSeek Harness plugin (#113)

`dsh-plugin/` (**2026-12-11 Eric**: "ai agent 选好后，用户去插件就能直接看得到，要改变参数什么的也可以直接上手改"). Host side `src/host.ts` + `src/tools.ts`: the MCP's two tools plus `read_selector_panel`, which reads the page's own form hash (`decodeForm` → `selectOltc`). `select_tap_changer` also returns `web`, the page hash for that duty, built by `lib/cliToForm.ts` through the page's own edit functions (`lib/cliToForm.test.ts` checks the page gives the CLI's type). The plugin serves the static page (`OLTC_EMBED=1` build: basePath `/oltc-selector`, no Clarity) at `/oltc-selector/` on the dsh web server; the client `src/client.ts` shows it in the right sidebar with **Send to chat**, and a tool-row card with **Open in panel**. The panel follows the chat (**2026-12-11 Eric**): a tool row that finishes live opens it, a later one moves it by changing only the fragment; it opens in the chat's language (`?lang=`, from the tool's `lang`) and with domestic names (`?naming=`, `lib/typeNaming.ts`) whatever the app's language; the page posts its form to the panel (`lib/frameMessage.ts`) so Send to chat carries the user's edits. Desktop serves the page through `dsh-app://app/oltc-selector/`, the Host's copy, not the public site. Published to npm as `oltc-selector-dsh` (**2026-12-11 Eric**): users add it by name and DeepSeek Harness offers updates, so the plugin has no update check of its own and never goes online. `npm run pack:dsh` builds `pack-dsh/oltc-selector-dsh/` (publish by hand: `npm publish ./pack-dsh/oltc-selector-dsh`) and the zip for offline computers; the release workflow uploads the zip. Page `/dsh/` (`components/DshGuide.tsx`, `lib/i18nDsh.ts`), header tab after MCP, with a real DeepSeek Harness run as video `public/dsh/demo.mp4` (poster `demo.webp`), recorded window-only with ScreenCaptureKit so no other window shows (**2026-12-11 Eric**: "只保留dsh的窗口"; collapse DSH's left sidebar first). MCP and plugin pages: one button height (36px), roomy cards, nothing extra (**2026-12-11 Eric**: "不要把页面做的太 noisy"). The zip install is from a local folder (dsh links it), so that folder must stay; dsh needs pnpm 10+. Both pages are landings (`components/Landing.tsx`, `.land*` CSS; **2026-12-11 Eric**: "landing 炫技的感觉，但是不 overwhelming"): hero and showcase animate in on load with CSS only, steps rise in on scroll, reduced motion turns it off. The MCP page is for ordinary users: paste one npx config (`oltc-selector@latest`, stdio) and ask; the intranet HTTP server sits in a closed `<details>`. Checked on Eric's DeepSeek Harness 0.2.2-rc.5 with real model calls (2026-12-11): panel opens and follows, Chinese and English, Send to chat.

## Selector grade on the page

No hand-picked 选择器绝缘等级 on the web form (**2026-12-11 Eric**, after the 252C case #109): the grade comes from Um or the typed 绕组绝缘水平; `formSelectInput` drops a letter from an old link. The CLI keeps `--grade` and says when it is below the Um default.

## Type names (#110)

The engine works on export codes (CM2, CV2, SHZVG). The CLI and MCP give both names, domestic first (VCM, VCV-G, CHVT, from `domesticCode` in `lib/catalog.ts` via `lib/domesticModel.ts`): the CLI's second line is 出口型号：…, JSON has `modelDomestic` and `modelExport`, and the agent writes 国内（出口型号 …）. Nobody asks domestic or export: an indirect export job also uses the domestic name (**2026-12-11 Eric**: "间接出口项目也用的是国内的…两个都给"). `--naming export` (MCP `naming`) only puts the export name first. `explain_type` and `commercialTypeExists` read either name. The web page still picks the name by language.

## Tap codes

Brochure Fig. 3-3: `P = 2 × (±N) + mid`. See `lib/tapCode.ts`. Never invent non-catalogue codes; mid and ±N are paired connection diagrams.

## Type existence (not “always 3×”)

Emit only a commercial type that exists in the brochure / 2025 list. `CM2III-500D` is not a type (CM2 III is star-point Y). Covering delta with `3xCM2I-…` is because that single-phase type exists, not because every D job is 3×. `CV2III-…D` and `HWVIII-…D` exist — emit them. 3× I and CM2/CM/CMD II omit Y/D after current. CV2 has no II. WSL/WDL rows must exist on the 2025 list (gate in `lib/typeExists.ts`). SHZVG has no brochure extract; III-Y-only is assumed from catalogue notes. SDZV is the dual-break vacuum family (Ust 6000 V, III 400/600/1000, I 400/600/1000/1600/2400, positions 14/27). No `SDZVIII-…D`, no II, no I-1200/1500, no III-1300.

Form **开关结构**: OLTC 自动 / 复合式 / 组合式; OCTC 自动 / 笼式 / 鼓式. **选择器绝缘等级** is one row: 自动 / B / C / D / DE / 填耐压值 (rows a, b, c1, c2, each 雷电 + 工频 kV; OCTC has 自动 / 填耐压值 and row a only). A picked letter keeps to the families with `usesSelectorSize`; compound + letter is an error, not a silent drop. b and c2 count on three-phase units, c1 and c2 with a change-over selector (`statedDistances` in `lib/engine.ts`). **接线方式** (II/IV/V…) stays a separate OCTC field (winding scheme, not cage vs drum).

工况 card: **按容量 / 按电流** are tabs in the card head; both values are a `NumberCombo` (typed, unit inside, arrow opens a short list; current 100–1000 A) (**2026-12-12 Eric**). 其他可选 rows are buttons at rest with the card's own tag.

Default form: **单次调节比例** (tap %) plus rated kV → derived Ust caption. The volt dropdown is the Um-mode fallback only (`ustV == null`). Do not changelog `STEP_VOLTAGE_MENU` as a first-paint control.

## Release notes page

`/changelog/` shows the work (**2026-11-17 Eric**: "we update the app extremely frequently, I want to demonstrate the efforts"; narrow column, not Linear's layout). Top: totals (releases, commits, changes, days) and a bar per day of commits with release days marked. Below: a timeline; every release has a one-line `title` in all six languages, and `RELEASE_META` in `lib/releaseNotes.ts` holds its exact day and, for a big redesign only (**2026-11-18 Eric**: "only big change"), a screenshot of that tag (`public/changelog/`). Before a release: add the notes and title, then `npm run gen:activity` (rewrites `lib/activity.ts` from git). For a new look, take the screenshot with `scripts/changelog-shot.mjs`; never show a price in one.

## Caution wording

Chinese cautions (`cautionsZh` in `lib/transformer.ts`, `lib/engine.ts`) are one line on the result card (about 45 characters) and say who decided: a value the program picked reads 「已自动按 … 选，请以订货规范为准」, never 「先按」 or 「暂按」 (**2026-12-11 Eric**: "要说明清楚是自动选的。另外行数不要超"). The English text feeds `lib/noteI18n.ts` for vi / es / tr / id: change it only together with those patterns.
