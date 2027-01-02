/**
 * DeepSeek Harness plugin, Host half (#113): its tools and the page route.
 *
 *  - select_tap_changer and explain_type: the MCP server's two tools, same
 *    texts and results, plus the web form (`web`) the panel opens.
 *  - selection_guide: the MCP server's rules for reading the data and judging a result.
 *  - read_selector_panel: the type for a form the user changed in the panel.
 *  - /oltc-selector/: the web page itself, from the plugin's web/ folder.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { APP_VERSION } from "../../lib/appVersion";
import { isNaming, type Naming } from "../../lib/domesticModel";
import {
  EXPLAIN_DESCRIPTION,
  EXPLAIN_SHAPE,
  explainType,
  readSelectorPanel,
  runSelect,
  ANSWER_RULES,
  SELECT_DESCRIPTION,
  SELECT_SHAPE,
  selectionPanelHash,
  type SelectArgs,
} from "../../lib/mcp";
import { SELECTION_GUIDE } from "../../lib/selectionGuide";

/* Only what this plugin uses of the Harness. */
type Json = Record<string, unknown>;
interface ToolDef {
  name: string;
  description: string;
  parameters: Json;
  output: {
    schema: Json;
    render(args: unknown, value: Json): Array<{ type: "text"; text: string }>;
    presentationMeta?(args: unknown, value: Json): Json;
  };
  timeoutMs?: number;
  isConcurrencySafe?(args: unknown): boolean;
  execute(args: unknown): Promise<Json>;
}
export interface HostContext {
  tools: { register(tool: ToolDef): () => void };
  webServer?: {
    register(route: {
      kind: "prefix" | "exact";
      path: string;
      resource: (request: Request) => Promise<Response>;
    }): () => void;
  };
  effect(fn: () => unknown, label?: string): void;
  inject(names: string[], fn: (ctx: HostContext) => void): void;
}

/** Where the page is served, and the folder it is served from. */
export const WEB_PATH = "/oltc-selector";
const WEB_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "web");

const NAMING_LINE =
  "Give the type with both names, domestic first and the export name in brackets (modelDomestic, modelExport); never ask whether the job is domestic or export. " +
  "Set lang to the language the user writes in (zh or en): the panel opens in it. " +
  "The user sees the result in the OLTC selector panel, with every parameter and the wiring sketch, and can change it there. " +
  // 2026-12-31: a second call for "if it is per unit instead" left the panel on VCMI-1200 beside an answer of VCMI-500.
  "The panel shows your last select_tap_changer call: after trying other cases, call it once more for the type you recommend.";

function jsonSchema(shape: z.ZodRawShape): Json {
  const s = z.toJSONSchema(z.object(shape)) as Json;
  delete s.$schema;
  return s;
}

function parse<T extends z.ZodRawShape>(shape: T, args: unknown): z.infer<z.ZodObject<T>> {
  const r = z.object(shape).safeParse(args ?? {});
  if (!r.success) throw new Error(r.error.issues.map((i) => `${i.path.join(".") || "args"}: ${i.message}`).join("; "));
  return r.data;
}

/**
 * The Harness refuses a whole result over one undefined field ("value is not
 * lossless JSON"), where MCP's JSON.stringify drops it (2026-12-29: 3.6.2
 * failed on every type it picked). Every tool returns through here.
 */
function defineTool(tool: ToolDef): ToolDef {
  return { ...tool, execute: async (args) => JSON.parse(JSON.stringify(await tool.execute(args))) as Json };
}

const asText = (value: Json) => [{ type: "text" as const, text: JSON.stringify(value, null, 2) }];

/** The result without the panel's form, which means nothing to the model. */
function forModel(value: Json): Json {
  const { web: _web, ...rest } = value;
  return rest;
}

/** 2026-12-31: missing here until 3.6.6, so a model in the Harness never saw the rules on banks, furnaces or switch positions. */
export const guideTool = defineTool({
  name: "selection_guide",
  description: "Read this once per chat, before the first select_tap_changer or explain_type: how to read the customer's data, judge the result and explain it. 选型前先读一次。",
  parameters: jsonSchema({}),
  output: { schema: { type: "object" }, render: (_args, value) => [{ type: "text", text: String(value.guide) }] },
  timeoutMs: 10_000,
  isConcurrencySafe: () => true,
  execute: async () => ({ guide: SELECTION_GUIDE }),
});

export const selectTool = defineTool({
  name: "select_tap_changer",
  description: `${SELECT_DESCRIPTION} Call selection_guide once per chat before the first selection, and never guess where the switch sits. ${ANSWER_RULES} ${NAMING_LINE}`,
  parameters: jsonSchema(SELECT_SHAPE),
  output: {
    schema: { type: "object" },
    render: (_args, value) => asText(forModel(value)),
    presentationMeta: (args, value) => ({
      web: value.web ?? "",
      model: value.model ?? null,
      naming: value.naming ?? "domestic",
      lang: (args as { lang?: string } | null)?.lang === "en" ? "en" : "zh",
    }),
  },
  timeoutMs: 30_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(SELECT_SHAPE, args) as SelectArgs;
    const result = runSelect(a);
    // No panel link for a call the tool refused: the page would size the
    // form anyway and show a type the tool never gave (2026-12-12).
    return { ...result, web: selectionPanelHash(a, result) };
  },
});

export const explainTool = defineTool({
  name: "explain_type",
  description: EXPLAIN_DESCRIPTION,
  parameters: jsonSchema(EXPLAIN_SHAPE),
  output: { schema: { type: "object" }, render: (_args, value) => asText(value) },
  timeoutMs: 10_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(EXPLAIN_SHAPE, args);
    return explainType(a.type, a.lang, a.duty);
  },
});

const PANEL_SHAPE = {
  web: z.string().describe("The form the panel sent, as given in the user's message (web=…)."),
  naming: z.enum(["export", "domestic"]).describe("Which name comes first. Default domestic.").optional(),
  lang: z.enum(["zh", "en"]).describe("The language the user writes in; the panel shows it. Default zh.").optional(),
};

/** The type for the form the user left in the panel. */
function readPanel(web: string, naming: Naming = "domestic", lang: "zh" | "en" = "zh"): Json {
  return readSelectorPanel({ web, naming, lang }, { includeUpdateCheck: false });
}

export const panelTool = defineTool({
  name: "read_selector_panel",
  description:
    "The user changed parameters in the OLTC selector panel and sent the form back (web=…). " +
    "Read it, give the type it now picks, what changed, and the cautions, in the language the user has been writing in. " +
    "web is the page's own link: do not explain its keys or ask about them. " +
    "Give the type with both names, domestic first and the export name in brackets (modelDomestic, modelExport). " +
    "用户在选型面板里改了参数并发回（web=…）：用用户一直在用的语言，读出面板现在选的型号、变化和须注意事项。web 是网页自己的链接，不要解释或追问里面的参数代码。",
  parameters: jsonSchema(PANEL_SHAPE),
  output: {
    schema: { type: "object" },
    render: (_args, value) => asText(forModel(value)),
    presentationMeta: (args, value) => ({
      web: value.web ?? "",
      model: value.model ?? null,
      naming: value.naming ?? "domestic",
      lang: (args as { lang?: string } | null)?.lang === "en" ? "en" : "zh",
    }),
  },
  timeoutMs: 10_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(PANEL_SHAPE, args);
    const lang = a.lang === "en" ? "en" : "zh";
    return readPanel(a.web, isNaming(a.naming) ? a.naming : lang === "en" ? "export" : "domestic", lang);
  },
});

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

/** Every file under the web folder, read once. */
async function readAll(dir: string, into: Map<string, Uint8Array<ArrayBuffer>>): Promise<typeof into> {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) await readAll(f, into);
    else into.set(f, new Uint8Array(await readFile(f)));
  }
  return into;
}

let pages: Promise<Map<string, Uint8Array<ArrayBuffer>>> | undefined;
/**
 * The page is held in memory from the moment the plugin loads. An update
 * replaces the files on disk while the Harness still runs the old engine
 * (2026-12-30: 9 of 14 page files gone, a blank panel): the open copy keeps
 * its own page until the Harness restarts.
 */
export function holdPages(root = WEB_ROOT): Promise<Map<string, Uint8Array<ArrayBuffer>>> {
  return (pages ??= readAll(root, new Map()).catch(() => new Map()));
}

/** A file of the page, or null. Never leaves the web folder. */
export function webFile(
  root: string, pathname: string, files: { has(file: string): boolean },
): { file: string; type: string } | null {
  let rel: string;
  try {
    rel = decodeURIComponent(pathname.slice(WEB_PATH.length)) || "/";
  } catch {
    return null;
  }
  if (rel.includes("\0")) return null;
  const tries = rel.endsWith("/") ? [`${rel}index.html`] : [rel, `${rel}/index.html`, `${rel}.html`];
  for (const t of tries) {
    const file = path.resolve(root, `.${t}`);
    if (file !== root && !file.startsWith(root + path.sep)) return null;
    if (files.has(file)) {
      const type = TYPES[path.extname(file).toLowerCase()];
      return type ? { file, type } : null;
    }
  }
  return null;
}

export async function serveWeb(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url, "http://x");
  if (pathname === `${WEB_PATH}/__plugin`) {
    return new Response(JSON.stringify({ version: APP_VERSION }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const files = await holdPages();
  const hit = webFile(WEB_ROOT, pathname, files);
  if (!hit) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
  const body = request.method === "HEAD" ? null : files.get(hit.file)!;
  const immutable = pathname.includes("/_next/static/");
  return new Response(body, {
    headers: {
      "content-type": hit.type,
      "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      "x-content-type-options": "nosniff",
    },
  });
}

