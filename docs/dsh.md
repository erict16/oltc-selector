# DeepSeek Harness plugin

The selector as a [DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) plugin. The agent picks the type in the chat, and the selector's web page opens in the right sidebar by itself, on that duty, with every parameter and the wiring sketch, in the chat's language. Each new pick in the chat moves the panel to it; **Open in panel** on a row opens that one again. Change anything there and press **Send to chat**: the agent reads the panel and tells you the new type and what changed.

Works offline: the engine and the page are inside the plugin. No prices.

## Install

In DeepSeek Harness: **Plugins › Add plugin**, enter `oltc-selector-dsh`, **Install**, then **Enable now**. Or from a terminal:

```bash
dsh plugin --profile <profile> add oltc-selector-dsh
```

No internet on that computer: download `oltc-selector-dsh-<version>.zip` from the [plugin page](https://oltc-selector.vercel.app/plugin/) or the [releases](https://github.com/erict16/oltc-selector/releases), unzip it to a folder that stays put and add that folder as a local directory. If that fails with `ERR_PNPM_ADDING_TO_ROOT`, update pnpm to 10 or later.

Needs DeepSeek Harness 0.2.2-rc.5 or later (tested up to 0.4.0-rc.1). Tested with the web app (`dsh web`), which serves the page from the plugin. Where the plugin cannot serve it, the panel opens the online page instead.

## Tools

| Tool | What it does |
| --- | --- |
| `select_tap_changer` | Same parameters and JSON as the MCP tool ([mcp.md](mcp.md)), plus `web`: the page form for that duty, which the panel opens. |
| `selection_guide` | How to read the customer's data, judge a result and explain it. Read once per chat. |
| `explain_type` | A type read part by part, with its existence check. Takes domestic or export names. |
| `read_selector_panel` | `{ web, naming? }`: the type for the form the user changed in the panel. **Send to chat** gives the agent `web`. |

The agent gives both names, domestic first (VCM, VCV-G, CHVT) and the export name (CM2, CV2, SHZVG) in brackets, and never asks which. The panel shows the domestic name whatever the app's language (`?naming=domestic`), and the export one only when the agent passed `naming: "export"`.

## Updates

Installed from npm, DeepSeek Harness handles updates: **Refresh** on the Plugins page checks for a newer version, and the plugin's page offers **Update**. The plugin itself never contacts the network. A copy added from the zip is not updated this way; uninstall it and add the new one.

## Build

```bash
npm run pack:dsh   # OLTC_EMBED=1 next build, then scripts/pack-dsh.ts
```

The package is `pack-dsh/oltc-selector-dsh/`; publish it by hand after the release (`npm publish ./pack-dsh/oltc-selector-dsh`). The zip is `pack-dsh/oltc-selector-dsh-<version>.zip`; the release workflow builds and uploads it with the MCP files.

The selected type is a starting point. Get engineering confirmation before an order.
