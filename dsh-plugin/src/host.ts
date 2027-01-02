/**
 * DeepSeek Harness plugin, Host entry (#113). Bundled by scripts/pack-dsh.ts
 * into the plugin's index.js, engine included, so it runs offline with no
 * dependencies. Exports only what the Harness reads: inject and apply.
 */
import { explainTool, guideTool, holdPages, panelTool, selectTool, serveWeb, WEB_PATH, type HostContext } from "./tools";

export const inject = ["tools"];

export function apply(ctx: HostContext): void {
  void holdPages();
  for (const tool of [guideTool, selectTool, explainTool, panelTool]) {
    ctx.effect(() => ctx.tools.register(tool), `oltc-selector: ${tool.name}`);
  }
  // The Web app serves this over http; Desktop forwards its dsh-app://app/
  // paths to the same Host server, so both panels open this copy, offline.
  ctx.inject(["webServer"], (scoped) => {
    scoped.effect(
      () => scoped.webServer!.register({ kind: "prefix", path: WEB_PATH, resource: serveWeb }),
      "oltc-selector: web page",
    );
  });
  // No update check of its own: installed from npm, DeepSeek Harness checks
  // for and installs new versions on its Plugins page (2026-12-11 Eric).
}
