# DeepSeek Harness plugin

The selector as a [DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) plugin. The agent picks the type in the chat; **Open in panel** on its row shows the selector's web page in the right sidebar, on that duty, with every parameter and the wiring sketch. Change anything there and press **Send to chat**: the agent reads the panel and tells you the new type and what changed.

Works offline: the engine and the page are inside the plugin. No prices.

## Install

1. Download `oltc-selector-dsh-<version>.zip` from the [plugin page](https://oltc-selector.vercel.app/dsh/) or the [releases](https://github.com/erict16/oltc-selector/releases).
2. Unzip it to a folder that stays put, for example `~/oltc-selector-dsh`. DeepSeek Harness loads the plugin from that folder, so do not move or delete it.
3. In DeepSeek Harness: **Plugins › Add plugin**, add from a local directory, give the folder, **Install**, then **Enable now**.

If it fails with `ERR_PNPM_ADDING_TO_ROOT`, the pnpm on the PATH is older than 10. Update pnpm and add it again.

Needs DeepSeek Harness 0.2.2-rc.5 or later. Tested with the web app (`dsh web`), which serves the page from the plugin. Where the plugin cannot serve it, the panel opens the online page instead.

## Tools

| Tool | What it does |
| --- | --- |
| `select_tap_changer` | Same parameters and JSON as the MCP tool ([mcp.md](mcp.md)), plus `web`: the page form for that duty, which the panel opens. |
| `explain_type` | A type read part by part, with its existence check. Takes domestic or export names. |
| `read_selector_panel` | `{ web, naming? }`: the type for the form the user changed in the panel. **Send to chat** gives the agent `web`. |

Type names are domestic by default (VCM, VCV-G, CHVT), and the agent says so under the assumptions. Ask for export names (CM2, CV2, SHZVG) and it passes `naming: "export"`. The page in the panel picks names by its language, as the website does.

## Updates

Once a day the plugin asks GitHub for the latest release. When a newer one is out, the panel shows a link to the plugin page; it never updates itself. To update: uninstall it in Plugins, unzip the new one and add it again. Set `OLTC_NO_UPDATE_CHECK=1` in the environment that starts DeepSeek Harness to turn the check off.

## Build

```bash
npm run pack:dsh   # OLTC_EMBED=1 next build, then scripts/pack-dsh.mjs
```

The zip is `pack-dsh/oltc-selector-dsh-<version>.zip`. The release workflow builds and uploads it with the MCP files.

The selected type is a starting point. Get engineering confirmation before an order.
