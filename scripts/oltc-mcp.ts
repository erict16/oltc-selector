#!/usr/bin/env node
/**
 * oltc-mcp: the selection engine as an MCP server.
 *
 *   oltc-mcp                         stdio (an agent starts it as a child process)
 *   oltc-mcp setup <agent>           install the plugin from this package (scripts/oltc-setup.ts)
 *   oltc-mcp --http [--port 8787] [--host 127.0.0.1]
 *                                    Streamable HTTP at /mcp, for an intranet agent platform
 *
 * OLTC_MCP_TOKEN set: every /mcp request needs `Authorization: Bearer <token>`.
 * Never updates itself. Once at start and then daily it asks GitHub for the latest
 * release number, so results can say a newer one is out (#114). OLTC_NO_UPDATE_CHECK=1
 * turns that off; offline it is silent.
 */
import { timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { APP_VERSION } from "../lib/appVersion";
import { createOltcServer } from "../lib/mcp";
import { mcpUpdateCheckEnabled, startMcpUpdateCheck } from "../lib/mcpUpdate";
import { fileURLToPath } from "node:url";
import { marketSource, runSetup } from "./oltc-setup";
import { localDoctor, reminder } from "./oltc-doctor";

const HELP = `oltc-mcp ${APP_VERSION} — OLTC/OCTC type selection as an MCP server (no prices)

  oltc-mcp                     stdio
  oltc-mcp doctor codex       check installed plugin and skill against this package (offline)
  oltc-mcp setup <agent>       install the plugin: claude, codex, workbuddy, antigravity, dsh
  oltc-mcp --http              Streamable HTTP at http://<host>:<port>/mcp
    --port <n>                 default 8787 (or PORT)
    --host <addr>              default 127.0.0.1 (or HOST); 0.0.0.0 to serve the network
  OLTC_MCP_TOKEN=<token>       require Authorization: Bearer <token> on /mcp
  OLTC_NO_UPDATE_CHECK=1       do not ask GitHub for a newer release
  --version, --help
`;

type Opts = { http: boolean; port: number; host: string };

function parseArgs(argv: string[]): Opts | "help" | "version" {
  const opts: Opts = {
    http: false,
    port: Number(process.env.PORT) || 8787,
    host: process.env.HOST || "127.0.0.1",
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--help" || a === "-h") return "help";
    if (a === "--version" || a === "-v") return "version";
    if (a === "--http") opts.http = true;
    else if (a === "--port" || a === "--host") {
      const v = argv[++i];
      if (!v) throw new Error(`Missing value for ${a}`);
      if (a === "--port") {
        const p = Number(v);
        if (!Number.isInteger(p) || p <= 0 || p > 65535) throw new Error(`--port must be 1-65535 (got ${v})`);
        opts.port = p;
      } else opts.host = v;
    } else throw new Error(`Unknown flag: ${a}. Run oltc-mcp --help.`);
  }
  return opts;
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
}

class BodyTooLargeError extends Error {}

function tokenMatches(got: string | undefined, expected: string): boolean {
  const want = `Bearer ${expected}`;
  if (!got) return false;
  const a = Buffer.from(got, "utf8");
  const b = Buffer.from(want, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > 1_000_000) {
      req.destroy();
      throw new BodyTooLargeError("body too large");
    }
    chunks.push(c as Buffer);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : undefined;
}

function serveHttp({ port, host }: Opts) {
  const token = process.env.OLTC_MCP_TOKEN;
  const http = createServer(async (req, res) => {
    let url: URL;
    try {
      url = new URL(req.url ?? "/", "http://localhost");
    } catch {
      return sendJson(res, 400, { error: "malformed URL" });
    }
    if (url.pathname === "/healthz") return sendJson(res, 200, { ok: true, version: APP_VERSION });
    if (url.pathname !== "/mcp") return sendJson(res, 404, { error: "not found; the endpoint is /mcp" });
    if (token && !tokenMatches(req.headers.authorization, token)) {
      return sendJson(res, 401, { jsonrpc: "2.0", error: { code: -32001, message: "Unauthorized" }, id: null });
    }
    // Stateless: one server and transport per request, nothing kept between calls.
    if (req.method !== "POST") {
      return sendJson(res, 405, { jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed" }, id: null });
    }
    let body: unknown;
    try {
      body = await readBody(req);
    } catch (e) {
      if (e instanceof BodyTooLargeError) {
        return sendJson(res, 413, { jsonrpc: "2.0", error: { code: -32000, message: "Payload too large" }, id: null });
      }
      return sendJson(res, 400, { jsonrpc: "2.0", error: { code: -32700, message: "Parse error" }, id: null });
    }
    const server = createOltcServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (err) {
      process.stderr.write(`oltc-mcp: ${err instanceof Error ? err.message : String(err)}\n`);
      if (!res.headersSent) {
        sendJson(res, 500, { jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null });
      }
    }
  });
  http.listen(port, host, () => {
    process.stderr.write(
      `oltc-mcp ${APP_VERSION} on http://${host}:${port}/mcp${token ? " (token required)" : ""}\n`,
    );
  });
}

async function main() {
  // npx -y oltc-selector@latest setup codex (#149): install, then exit; no server.
  const source = marketSource(fileURLToPath(import.meta.url));
  if (process.argv[2] === "doctor") {
    if (process.argv[3] && process.argv[3] !== "codex") {
      console.error("Usage: oltc-mcp doctor codex");
      process.exitCode = 2;
      return;
    }
    const report = localDoctor(source);
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) {
      console.error("Check the plugin source. To refresh Codex, run npx -y oltc-selector@latest setup codex and start a new chat.");
      process.exitCode = 1;
    }
    return;
  }
  if (process.argv[2] === "setup") {
    process.exitCode = await runSetup(process.argv.slice(3), fileURLToPath(import.meta.url));
    if (process.exitCode === 0 && process.argv[3] === "codex" && !process.argv.includes("--help")) {
      if (!localDoctor(source).ok) {
        console.error("Could not verify the installed Codex skill. Run oltc-mcp doctor codex to inspect it.");
        process.exitCode = 1;
      }
    }
    return;
  }
  let opts: ReturnType<typeof parseArgs>;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    process.exit(1);
  }
  if (opts === "help") return void process.stdout.write(HELP);
  if (opts === "version") return void process.stdout.write(`oltc-mcp ${APP_VERSION}\n`);
  // In the background: no tool call waits for it, and offline it is silent.
  startMcpUpdateCheck({ env: process.env });
  if (opts.http) return serveHttp(opts);
  // stdout carries the protocol; anything for people goes to stderr.
  const notify = mcpUpdateCheckEnabled(process.env) ? reminder(source, process.env) : undefined;
  await createOltcServer(notify).connect(new StdioServerTransport());
}

void main();
