"use client";

import { useState } from "react";
import { CopyBtn, type CopyProps } from "@/components/AgentsGuide";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** 2026-12-13 Eric: the same selector as a plugin for Claude Code, Codex and
 *  WorkBuddy, under the DSH plugin on its page, each with its own mark and
 *  colour (Claude orange, Codex black and white, WorkBuddy green, Antigravity
 *  its own gradient mark, added the same day). One plugin folder serves all
 *  four; Antigravity reads `.antigravity-plugin/plugin.json` and
 *  `mcp_config.json` there and installs a local folder (its plugin docs) (`plugins/oltc-selector`, marketplaces at the
 *  repo root). Codex and Claude Code installs were tried on 2026-12-13;
 *  WorkBuddy reads the Claude Code format (its plugin docs). Marks are the apps'
 *  own icons (Eric: the drawn ones were wrong): Claude and Antigravity from
 *  their installed app bundles, Codex from the Codex app (light and dark, the
 *  dark one in the dark theme), WorkBuddy from workbuddy.cn. */
const REPO = "erict16/oltc-selector";
const ID = "oltc-selector@oltc-selector";

export const PLUGIN_HOSTS = [
  {
    id: "claude",
    name: "Claude Code",
    cmds: [`/plugin marketplace add ${REPO}`, `/plugin install ${ID}`],
  },
  {
    id: "codex",
    name: "Codex",
    cmds: [`codex plugin marketplace add ${REPO}`, `codex plugin add ${ID}`],
  },
  {
    id: "workbuddy",
    name: "WorkBuddy",
    cmds: [`/plugin marketplace add ${REPO}`, `/plugin install ${ID}`],
  },
  {
    id: "antigravity",
    name: "Antigravity",
    cmds: [`git clone https://github.com/${REPO}`, "cd oltc-selector", "agy plugin install plugins/oltc-selector"],
  },
] as const;

const MARK = { claude: "claude.webp", codex: "codex.webp", workbuddy: "workbuddy.webp", antigravity: "antigravity.webp" };

function Mark({ id }: { id: (typeof PLUGIN_HOSTS)[number]["id"] }) {
  return (
    <span className="plug-mark" aria-hidden>
      <img src={`${BASE}/brand/${MARK[id]}`} alt="" width={40} height={40} />
      {id === "codex" && <img className="is-dark" src={`${BASE}/brand/codex-dark.webp`} alt="" width={40} height={40} />}
    </span>
  );
}

/** 2026-12-13 Eric ("参考一下别人怎么做的"): the install-page pattern — the
 *  four apps as one row to pick from, one command block under it with the
 *  copy action in its corner — instead of four stacked cards. */
export function OtherPlugins({ title, ...copyProps }: { title: string } & CopyProps) {
  const [cur, setCur] = useState<(typeof PLUGIN_HOSTS)[number]["id"]>("claude");
  const h = PLUGIN_HOSTS.find((x) => x.id === cur)!;
  return (
    <section className="cli-sec land-sec" aria-labelledby="plug-h">
      <h2 id="plug-h" className="cli-sec-h">
        {title}
      </h2>
      <div className="plug-box">
        <div className="plug-hosts" role="tablist" aria-labelledby="plug-h">
          {PLUGIN_HOSTS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`plug-tab-${x.id}`}
              aria-selected={x.id === cur}
              aria-controls="plug-panel"
              className={`plug-host${x.id === cur ? " is-on" : ""}`}
              onClick={() => setCur(x.id)}
            >
              <Mark id={x.id} />
              <span>{x.name}</span>
            </button>
          ))}
        </div>
        <div className="plug-panel" id="plug-panel" role="tabpanel" aria-labelledby={`plug-tab-${cur}`}>
          <code className="plug-cmds" translate="no">
            {h.cmds.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </code>
          <CopyBtn id={`plug-${h.id}`} text={h.cmds.join("\n")} small {...copyProps} />
        </div>
      </div>
    </section>
  );
}
