/**
 * DeepSeek Harness plugin, Host entry (#113). Bundled by scripts/pack-dsh.mjs
 * into the plugin's index.js, engine included, so it runs offline with no
 * dependencies. Exports only what the Harness reads: inject and apply.
 */
import { startMcpUpdateCheck } from "../../lib/mcpUpdate";
import { explainTool, panelTool, selectTool, serveWeb, WEB_PATH, type HostContext } from "./tools";

export const inject = ["tools"];

export function apply(ctx: HostContext): void {
  for (const tool of [selectTool, explainTool, panelTool]) {
    ctx.effect(() => ctx.tools.register(tool), `oltc-selector: ${tool.name}`);
  }
  // The Web app has an HTTP server; Desktop has none, and its panel opens
  // the public page instead.
  ctx.inject(["webServer"], (scoped) => {
    scoped.effect(
      () => scoped.webServer!.register({ kind: "prefix", path: WEB_PATH, resource: serveWeb }),
      "oltc-selector: web page",
    );
  });
  ctx.effect(() => {
    const stop = startMcpUpdateCheck({ env: process.env });
    return () => stop?.();
  }, "oltc-selector: update check");
}
