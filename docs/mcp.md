## MCP server

For any agent that speaks MCP (ChatGPT, Claude Code, WorkBuddy, an in-house agent on a self-hosted model). Same engine as the web page: the same input gives the same type. Works offline, no prices.

### Get it

The [MCP page](https://oltc-selector.vercel.app/plugin/) and each [GitHub release](https://github.com/erict16/oltc-selector/releases) have `oltc-mcp-<version>.js` and the Docker image for x86 (`-docker-amd64.tar.gz`) and ARM (`-docker-arm64.tar.gz`). With internet on the server: `docker pull ghcr.io/erict16/oltc-mcp:<version>`, or the npm package (`oltc-mcp`).

### Rules for the agent

`selection_guide` returns how to read a job, judge the result and explain it. Agents call it once per chat, so they always follow the version that ships with the server.

### Check the Codex plugin

From an installed npm package, run `oltc-mcp doctor codex`. This offline check compares the package version and skill text with the local marketplace copy and the Codex cache. Exit status 1 means the expected files could not be verified. It cannot tell which skill an existing chat has loaded. To refresh a managed installation, run `npx -y oltc-selector@latest setup codex` and open a new chat. For custom marketplaces check the source before replacing it.

Only the local stdio server can attach a plugin reminder to the first selection or explanation. In Claude Code and CodeBuddy it reads the version of the plugin folder the app loaded; Claude Code reads a local marketplace in place, so its cache folders are not checked. Set `OLTC_NO_UPDATE_CHECK=1` to disable notices. The HTTP service and DeepSeek Harness do not inspect local plugin caches. Update the Harness through its own distribution channel.

### Run it

One file, Node.js 20 or later, no other packages:

```bash
oltc-mcp --http --host 0.0.0.0 --port 8787
```

The endpoint is `http://<host>:8787/mcp` (Streamable HTTP, stateless). `GET /healthz` gives the version.

| Way | Command |
|-----|---------|
| HTTP, for a platform | `oltc-mcp --http` (`--port`, `--host`, or `PORT`, `HOST`) |
| stdio, for a local agent | `oltc-mcp` |
| Docker | `docker load -i oltc-mcp-<version>-docker-amd64.tar.gz`, then `docker run -d -p 8787:8787 -e OLTC_MCP_TOKEN=<token> oltc-mcp:<version>` |
| Token | `OLTC_MCP_TOKEN=<token>`: every request needs `Authorization: Bearer <token>` |

With no internet on the server, download on a PC and copy the file or the image archive across.

A local agent's config:

```json
{ "mcpServers": { "oltc": { "command": "npx", "args": ["-y", "-p", "oltc-selector", "oltc-mcp"] } } }
```

### Tools

| Tool | Does |
|------|------|
| `select_tap_changer` | Picks the type from the duty. Parameters use snake_case, for example `earth_um`; `line` takes a tender line as written. Returns the selected model, reasons, assumptions, cautions and `disclaimer`. Both names come back (`modelDomestic`, `modelExport`); as on the web page, `lang: "zh"` puts the domestic name in `model` and `lang: "en"` the export name, the other one in brackets; the agent does not ask which. `naming` overrides it |
| `explain_type` | Reads a type string part by part (family, phases, current, Y/D, Um, grade, tap code) and says whether it `exists` in the brochure or catalogue list. Takes either name and returns both (`modelExport`, `modelDomestic`) |

Both are read-only. A failed run comes back with `isError` and the reasons in `errors`.

The server tells the agent to relay `why`, every `cautions` item and every `assumptions` item with the type, and to ask when an assumption may be wrong.

### Updates

It never updates itself. Each answer carries `version`. Once a day it asks GitHub for the latest release (nothing about your selection is sent); when a newer one is out, the answer carries `update: { current, latest, url }` and the agent tells the user once. Replace the file or the image for the new one. Set `OLTC_NO_UPDATE_CHECK=1` on a server with no internet, or to keep the server from calling out.

### Preliminary OLTC review

Pass the transformer inputs as the optional `duty` object of `explain_type`.
A catalogue match alone does not establish suitability. Check `review.checks`,
`review.pending`, and any alternate catalogue spelling. For `unresolved`
selections, compare `scenarios` and obtain the winding diagram before retrying.
The 95% current warning asks for overload data without changing the rating.

Optional. To compare with your own past selections, set
`OLTC_PRIVATE_REPLAY_DIR` in the MCP server environment to the absolute path
of an approved local replay directory. This is off by default. Only the year,
Imax, step voltage and step count of up to three matches are returned to the
agent. Matches use the same reference type, the same ± steps if supplied,
and a 2% tolerance for current and voltage. Verify the actual winding connection
and insulation separately. Do not distribute the source files.
