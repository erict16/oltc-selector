/**
 * DeepSeek Harness plugin, Host half (#113): its tools and the page route.
 *
 *  - select_tap_changer and explain_type: the MCP server's two tools, same
 *    texts and results, plus the web form (`web`) the panel opens.
 *  - read_selector_panel: the type for a form the user changed in the panel.
 *  - /oltc-selector/: the web page itself, from the plugin's web/ folder.
 */
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { APP_VERSION } from "../../lib/appVersion";
import { webHashFromArgv } from "../../lib/cliToForm";
import { displayModel, isNaming, type Naming } from "../../lib/domesticModel";
import { selectOltc } from "../../lib/engine";
import { formSelectInput } from "../../lib/formState";
import { decodeForm } from "../../lib/formUrl";
import {
  EXPLAIN_DESCRIPTION,
  EXPLAIN_SHAPE,
  explainType,
  runSelect,
  SELECT_DESCRIPTION,
  SELECT_SHAPE,
  selectArgv,
  type SelectArgs,
} from "../../lib/mcp";
import { updateField } from "../../lib/mcpUpdate";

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
  "Type names are domestic by default (VCM, VCV-G, CHVT); if the user has not said domestic or export, ask, and call again with naming = export for an export job. " +
  "The user sees the result in the OLTC selector panel, with every parameter and the wiring sketch, and can change it there.";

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

const asText = (value: Json) => [{ type: "text" as const, text: JSON.stringify(value, null, 2) }];

/** The result without the panel's form, which means nothing to the model. */
function forModel(value: Json): Json {
  const { web: _web, ...rest } = value;
  return rest;
}

export const selectTool: ToolDef = {
  name: "select_tap_changer",
  description: `${SELECT_DESCRIPTION} ${NAMING_LINE}`,
  parameters: jsonSchema(SELECT_SHAPE),
  output: {
    schema: { type: "object" },
    render: (_args, value) => asText(forModel(value)),
    presentationMeta: (_args, value) => ({ web: value.web ?? "", model: value.model ?? null }),
  },
  timeoutMs: 30_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(SELECT_SHAPE, args) as SelectArgs;
    return { ...runSelect(a), web: webHashFromArgv(selectArgv(a)) };
  },
};

export const explainTool: ToolDef = {
  name: "explain_type",
  description: EXPLAIN_DESCRIPTION,
  parameters: jsonSchema(EXPLAIN_SHAPE),
  output: { schema: { type: "object" }, render: (_args, value) => asText(value) },
  timeoutMs: 10_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(EXPLAIN_SHAPE, args);
    return explainType(a.type, a.lang);
  },
};

const PANEL_SHAPE = {
  web: z.string().describe("The form the panel sent, as given in the user's message (web=…)."),
  naming: z.enum(["export", "domestic"]).describe("Type names. Default domestic.").optional(),
};

/** The type for the form the user left in the panel. */
export function readPanel(web: string, naming: Naming = "domestic"): Json {
  // "default": the panel sent the untouched form, whose link is empty.
  const { form } = decodeForm(web === "default" ? "" : web.replace(/^#/, ""));
  const sized = formSelectInput(form);
  if (!sized.ok) {
    const why = "msgKey" in sized ? sized.msgKey : (sized.duty.errorEn ?? "");
    return { ok: false, version: APP_VERSION, errors: [why], web };
  }
  const out = selectOltc(sized.input);
  const best = out.results[0];
  const name = (m: string) => displayModel(m, naming);
  return {
    ok: best != null,
    version: APP_VERSION,
    naming,
    model: best ? name(best.model) : null,
    alts: out.results.slice(1, 4).map((r) => name(r.model)),
    throughCurrentA: sized.input.throughCurrentA,
    umKv: sized.input.umKv,
    stepVoltageV: sized.input.stepVoltageV ?? null,
    why: best?.reasonsZh ?? [],
    cautions: best?.cautionsZh ?? [],
    errors: out.errorsZh,
    web,
    ...updateField(APP_VERSION),
  };
}

export const panelTool: ToolDef = {
  name: "read_selector_panel",
  description:
    "The user changed parameters in the OLTC selector panel and sent the form back (web=…). " +
    "Read it, give the type it now picks, what changed, and the cautions. " +
    "用户在选型面板里改了参数并发回（web=…）：读出面板现在选的型号、变化和须注意事项。",
  parameters: jsonSchema(PANEL_SHAPE),
  output: {
    schema: { type: "object" },
    render: (_args, value) => asText(forModel(value)),
    presentationMeta: (_args, value) => ({ web: value.web ?? "", model: value.model ?? null }),
  },
  timeoutMs: 10_000,
  isConcurrencySafe: () => true,
  async execute(args) {
    const a = parse(PANEL_SHAPE, args);
    return readPanel(a.web, isNaming(a.naming) ? a.naming : "domestic");
  },
};

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

/** A file of the page, or null. Never leaves the web folder. */
export async function webFile(root: string, pathname: string): Promise<{ file: string; type: string } | null> {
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
    const st = await stat(file).catch(() => null);
    if (st?.isFile()) {
      const type = TYPES[path.extname(file).toLowerCase()];
      return type ? { file, type } : null;
    }
  }
  return null;
}

export async function serveWeb(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url, "http://x");
  if (pathname === `${WEB_PATH}/__plugin`) {
    return new Response(JSON.stringify({ version: APP_VERSION, ...updateField(APP_VERSION) }), {
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const hit = await webFile(WEB_ROOT, pathname);
  if (!hit) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain" } });
  const body = request.method === "HEAD" ? null : await readFile(hit.file);
  const immutable = pathname.includes("/_next/static/");
  return new Response(body, {
    headers: {
      "content-type": hit.type,
      "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      "x-content-type-options": "nosniff",
    },
  });
}

