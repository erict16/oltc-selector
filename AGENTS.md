# Agent notes — OLTC Selector

Rules from Eric. Each holds until he says otherwise.

## Page and copy

- **No needless labels.** Layout, grouping and clear controls carry the meaning; drop any caption the page makes sense without. Keep errors, action feedback and cautions the user must act on (assumed Um, 须工程确认).
- **Icons:** only [@heroicons/react](https://heroicons.com/) `24/outline`, in the surrounding muted ink. Never invent or hand-draw one (Unicode `▾`/`→`, DIY SVG, emoji). A native `<select>` keeps the system arrow. The one exception is the tab icon, the drawn yellow bolt `app/icon.svg`; no bolt in the page header.
- **Words for users** (release notes, page copy, cautions; read by transformer engineers):
  - One complete sentence per change, in natural words: what changed, then what the user can do now. The group headings already say 新增 / 改进 / 修正, so don't open every line with the same verb (修改了… 修改了… was too stiff, **2026-12-14 Eric**). Say 「AI 选型插件」 or 「用 AI 助手…时」, never a bare 「AI」.
  - A field named in 「」 gets a few words on what it is: 新增选项「选型电流」，用来选按哪个电流选开关.
  - No screen parts (页签、框、箭头、标签、图标、按钮, tab, box, icon, pill, card, row) and no selling words (一眼、更清楚、更直观).
  - Not: 「工况」右上角加了两个页签，右边的箭头可以展开常用值。 Yes: 修改了变压器容量和电流的填写方式：可以直接输入，也可以从常用值里选。
  - A big new feature may open with a livelier word: 上线了 DeepSeek Harness 插件 (Launched …), not 新增.
  - A small release gets one line. Only a big one (new feature, redesign) lists details and gets a screenshot, so attention goes to it. Keep each release-note item cleanly to **one line** (≤ 36 Chinese / ≤ 76 Latin chars) or **two full lines** (~50–72 Chinese chars) at desktop `/changelog/` width — never leave a few orphan characters dangling on a new line (**2026-12-15 Eric**). Notes before 3.0.0 stay as written.
- **Cautions** (`cautionsZh` in `lib/transformer.ts`, `lib/engine.ts`): one line on the result card (about 45 characters). A value the program picked reads 「已自动按 … 选。」, never 「先按」/「暂按」 and never 「请以订货规范为准」 (2026-12-18 Eric). Write each line in full: grades as 「D 级」, voltages with kV; the plain neutral one is just 「未填中性点绝缘强度，自动按开关设备电压 72.5 kV 填入。」（Chinese cautions say 开关设备电压, not Um, 2026-12-18 Eric) (one line on a phone). The English text feeds `lib/noteI18n.ts` for vi / es / tr / id: change them together.

## Light and dark

- The header has a theme switch after the language button: 跟随系统 / 浅色 / 深色 (`components/ThemeSwitcher.tsx`, kept in localStorage like the language). `THEME_INIT` in `lib/theme.ts` sets `html[data-theme]` before paint, so no flash.
- Colours go through the roles at the top of `app/globals.css` (`--surface`, `--surface-2`, `--surface-3`, `--ink-rgb`, `--shadow-rgb`, `--on-ink`, …); `html[data-theme="dark"]` at the end gives each its dark value. Never a fixed white background (a test fails), never a new fixed tint without its dark value. Text on an ink background uses `--on-ink`.
- The DSH panel follows the Harness: the plugin passes `?theme=` from `body[data-ds-dark-theme]` and posts `THEME_MESSAGE` when it changes (no reload). The address theme is never stored. Printing is always light.

## Selector form

- **开关位置** two-winding: 中性点 / 绕组中部 / 线端. 绕组中部 (`winding_mid`, `--tap mid`) carries line-end current and step voltage; earth insulation defaults to the line-end class with a caution, a lower stated class is normal.
- **需要提供更多参数**: a type with an assumed value that could change it carries this tag beside the badge. Autotransformer junction with no earth Um: MV class, at least 170, never above the HV class (`deriveDuty`), tagged — never a red error on switching to 自耦变.

- **工况** rows in order: 选型方式 (plain select 按容量 / 按电流, no tabs), 选型电流 (额定 / 最负分接), capacity or current, the range rows, 相数, 电流安全系数 last. A typed current is the picked basis current × k (`typedDutyA`, `lib/safetyK.ts`; the CLI's `--iu` takes `--basis` / `--k` the same way); the factor never switches the entry. One name per current: 额定电流, 最负分接电流; the result adds ×k only when k ≠ 1.
- Capacity and current are a `NumberCombo`: a click opens a short list ending in 自定义 (only then a caret and the phone keyboard; a second click closes it, no ring left), the unit sits right after the number in the same ink ("25 MVA"). Every list's 自定义 (also ± 级数 and 电流安全系数, any `<option data-custom>` in a `FieldSelect`) is pinned on the edge next to the field (top when the list opens below, foot when above) and never jumps at the scroll's end, so the lists may be long (#133).
- Default step entry is **单次调节比例** plus rated kV; the volt menu (`STEP_VOLTAGE_MENU`) is the Um-mode fallback only.
- **开关结构**: OLTC 自动 / 复合式 / 组合式; OCTC 自动 / 笼式 / 鼓式. On the result: CV/CV2/SV/CVT/CZ 复合式; CM/CM2/SHZV/SDZV/CMD/HWV 组合式; WSL/WDL 笼式; WDG/WLG/WSG 鼓式. The first cell under the type reads interrupter and structure as one word, no dot: 真空复合式.
- **绕组绝缘水平 and 选择器等级** (2026-12-18 Eric): 绕组绝缘水平 is 自动 / 填耐压值; 选择器等级 自动 / B 级 / C 级 / D 级 / DE 级 sits in the **开关** card after 开关结构 (on-load combined only; the grade belongs to the switch, not the transformer or the winding: never put it in the 变压器 card or in one select with 绕组绝缘水平). They never clear each other: a picked letter is the floor and typed values raise it when they need more, as the CLI's `--grade` with `--across-li` (`resolveSelectorSize`, `raisedFrom`). 填耐压值 opens rows a, a1 (调压级间), b (three-phase), c1 and c2 (only 粗细调 on the page), each 雷电 + 工频 kV. a1 is the same on every grade and is checked per series (`a1Withstand` in `lib/catalog.ts`: CM/CM2/CMD/SHZV/HWV 150/30, CV2 200/50; others not checked, with a caution). The engine still counts stated c1 / c2 with any change-over selector (`statedDistances`).
- **OCTC**: 调压方式 (W/G/0) becomes **接线方式**, WSL brochure 表1: II 正反调, IV 线性调, V 单桥跨接, VI Y-D转换, VII 双桥跨接, VIII 串并联. No I or III. Y/D does not pick the roman. 自动 resolves as the CLI does (IV; WSG on D → II).
- **Narrow screens** (< 1024 px and the plugin panel): result first, type on one line (font from its length, `--chars`), sketch at most 15rem, tighter rows, the bottom bar's arrow goes up to the result. The `OLTC_EMBED` build has no header and no MCP / plugin / release-notes links.

## Types

- Emit only a type that exists in the brochure / catalogue list (`lib/typeExists.ts`; WSL/WDL catalogue keys in `lib/listIndex.ts`, plus WSL brochure Table 1 & Table 3 cage/insulation rules). Not "always 3×": `CM2III-500D` does not exist (CM2 III is Y); `3xCM2I-…` covers delta because that single-phase type exists. `CV2III-…D` and `HWVIII-…D` exist. 3× I and CM2/CM/CMD II omit Y/D after the current. CV2 has no II. SHZVG: III Y only (catalogue notes). SDZV: Ust 6000 V, III 400/600/1000, I 400/600/1000/1600/2400, positions 14/27; no III D, no II, no I-1200/1500, no III-1300.
- Tap codes: `P = 2 × (±N) + mid` (brochure Fig. 3-3, `lib/tapCode.ts`). Never invent one. `10193W` = 19 mechanical / 17 transformer positions.
- **Names** (#110): the engine uses export codes (CM2, CV2, SHZVG). CLI and MCP give both (`domesticCode` in `lib/catalog.ts`): second line 出口型号：…, JSON `modelDomestic` / `modelExport`. The CLI puts domestic first; `--naming export` swaps the order. The web page and the MCP pick by language: Chinese domestic first (国内（出口型号 …）), English export first. Never ask domestic or export.

## Internal selection adapter

The standalone CLI was retired in 3.4.0. The npm package exposes only `oltc-mcp`. The flags below describe internal adapter arguments. Same engine as the page, no prices. Autotransformer: `--kind auto --tap junction --hv 225 --mv 115`, or `--tap neutral --regulates hv|mv` (one III Y switch on the common-winding current, worst tap); the tap point sets current, Ust and Um (`lib/transformer.ts`). `--octc`, `--structure combined|compound|cage|drum`, `--series II…VIII`, `--grade B|C|D|DE` (says when below the Um default), or withstand `--across-li/-ac`, `--b-…`, `--c1-…`, `--c2-…`. After `oltc`, check brochure existence and explain the type.

**Never commit** list RMB, coefficients, the 2025 xlsx, customer names, hosts or deployment notes. Never show a price in a screenshot.

## MCP

`lib/mcp.ts` and `scripts/oltc-mcp.ts` (stdio / `--http`) only wrap `runCli` and `parseTypeString`. A new CLI flag needs a snake_case parameter in `SELECT_SHAPE` (a test fails otherwise). Its one network call: the latest release number from GitHub at start and daily (`lib/mcpUpdate.ts`), adding `update` to results; silent offline, off with `OLTC_NO_UPDATE_CHECK=1`; never installs.

Release: merge the version commit, then push tag `v<APP_VERSION>`; `.github/workflows/release.yml` tests, builds and smoke-tests the images and uploads the files the `/plugin/` page links to (404 until the tag). npm by hand: `npm run pack:mcp && npm publish ./pack` (the `./` matters).

## DeepSeek Harness plugin (#113)

`dsh-plugin/`: the MCP's two tools plus `read_selector_panel` (reads the page's form hash). `select_tap_changer` also returns `web`, the page hash built by `lib/cliToForm.ts` (its test checks the page gives the CLI's type). The plugin serves the `OLTC_EMBED=1` build (basePath `/oltc-selector`, no Clarity) in the right sidebar with **Send to chat**. The panel follows the chat: opens on a finished tool row, moves on later ones by fragment only, uses the chat's language (`?lang=`) and domestic names (`?naming=`); the page posts its form back (`lib/frameMessage.ts`) so edits reach the chat. Desktop uses the Host's copy, not the public site. Published as `oltc-selector-dsh`; no update check, never online. The `/plugin/` download shows the zip's size (`DSH_FILE_SIZE` in `lib/mcpRelease.ts`; `pack:dsh` warns when it no longer matches). `npm run pack:dsh`, then `npm publish ./pack-dsh/oltc-selector-dsh`; the release workflow uploads the offline zip (installed from a folder that must stay; dsh needs pnpm 10+).

## Plugins for Claude Code, Codex, WorkBuddy and Antigravity

`plugins/oltc-selector`: the MCP through `npx -y -p oltc-selector@latest oltc-mcp` and the `tap-changer-selection` skill. Manifests `.claude-plugin/plugin.json` (Claude Code, WorkBuddy), `.codex-plugin/plugin.json` and `.antigravity-plugin/plugin.json` (Antigravity reads `mcp_config.json`, a copy of `.mcp.json`; installed by `git clone` + `agy plugin install <folder>`); marketplaces `.claude-plugin/`, `.codebuddy-plugin/`, `.agents/plugins/` at the repo root. Versions follow `APP_VERSION` (a test). Check with `claude plugin validate .` and `codex plugin marketplace add ./`. On `/plugin/` (`components/OtherPlugins.tsx`, 2026-12-15 direction A): pick the agent (pill slides), one sentence to copy (the core), three steps that light once it is really copied, an example that plays once on screen with a real CLI type, then the DSH offline zip in its own box below (the biggest customer uses it, but the prompt comes first), the commands folded. Kimi Code goes in as an MCP server. Marks are the apps' own icons (`public/brand/*.webp`, cut from the app bundles to one rounded square, same size and radius; Codex has a dark one).

Claude Code sidebar (2026-12-18 Eric 「看 DSH 插件是怎么弄的」): `plugins/oltc-selector/sidebar/sidebar.ts`, a hooks module named by `hooks` in `.claude-plugin/plugin.json`. On each `select_tap_changer` answer it opens the public page on the answer's form in the desktop app's browser pane (`Claude Browser` → `navigate`, then `ccd_view` → `show_pane`), never a redrawn card. It reads the MCP answer's second text block (`web`, `lang`, `naming`); keep that block. `lib/claude-code-shim.d.ts` only lets the repo's tsc pass; `claude plugin validate plugins/oltc-selector` checks the module.

## Other pages

- `/plugin/` is the one AI 选型插件 page (2026-12-15; `/dsh/` and `/mcp/` forward to it through `components/MovedTo.tsx` and stay, because published plugins and npm packages link there). It is a landing (`components/Landing.tsx`): CSS-only motion, off with reduced motion, 36px buttons, nothing extra. Subtitles and step lines stay on one line at desktop width (about 40 Chinese or 80 Latin characters). `/mcp/` is for ordinary users: one npx config; the intranet HTTP server sits in a closed `<details>`. Its 特殊工况也能选 list (`EDGE_TYPES` in `components/Landing.tsx`, also on `/dsh/`; on both, right under the video, above the install steps) is real CLI runs: re-run them when the engine changes a type. The `/plugin/` video (`public/plugin/`) is window-only: `demo.mp4` in Chinese, `demo-en.mp4` (the same asks in English) for every other language; each poster (`demo.webp`, `demo-en.webp`) is its video's first frame — re-make it with the video.
- `/agents/` (CLI page) has no header tab; the MCP page links to it. Its examples are real CLI runs: re-run them when the engine changes a type.
- `/agents/`, `/changelog/`, `/terms/`, `/privacy/` share the white `.doc-page` column; no Notion style.
- **Release notes with every change** (2026-12-15 Eric: 「每次有更新自动写更新记录，然后需要人工核验」): any change a user can see gets its lines in `lib/releaseNotes.ts` (all six languages, same counts) and `CHANGELOG.md` in the same commit, unasked. If the last tag already holds the current `APP_VERSION`, bump the patch first (`package.json`, `package-lock.json`, `lib/appVersion.ts`, the three plugin manifests, `RELEASE_META`). Eric checks the wording before the release: show him the Chinese lines when reporting, and never push the `v…` tag until he has said they are fine.
- `/changelog/`: totals and a commits-per-day bar on top, then every release open, with a one-line `title` in all six languages. `RELEASE_META` in `lib/releaseNotes.ts` holds the day and, for a big redesign only, a screenshot (`scripts/changelog-shot.mjs`). Before a release: notes and title, then `npm run gen:activity`.
