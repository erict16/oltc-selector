#!/usr/bin/env node
/**
 * Smoke test for a running oltc-mcp over HTTP (CI: the Docker image).
 *   node scripts/mcp-smoke.mjs http://127.0.0.1:8787 [token] [expected-version]
 * Checks /healthz, a refused request without the token, the tool list and one
 * selection. Exit 0 when all pass. No dependencies.
 */
const [base = "http://127.0.0.1:8787", token, version] = process.argv.slice(2);
const fail = (msg) => {
  console.error(`mcp-smoke: ${msg}`);
  process.exit(1);
};

async function waitHealthy() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${base}/healthz`);
      if (r.ok) return r.json();
    } catch {
      // not up yet
    }
    await new Promise((res) => setTimeout(res, 1000));
  }
  fail(`no answer from ${base}/healthz`);
}

async function rpc(method, params, withToken = true) {
  const r = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...(withToken && token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return { status: r.status, body: r.status === 200 ? await r.json() : null };
}

const health = await waitHealthy();
if (!health.ok) fail("healthz not ok");
if (version && health.version !== version) fail(`version ${health.version}, expected ${version}`);

if (token) {
  const refused = await rpc("tools/list", {}, false);
  if (refused.status !== 401) fail(`no token gave ${refused.status}, expected 401`);
}

const init = await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "mcp-smoke", version: "0" },
});
if (init.body?.result?.serverInfo?.name !== "oltc-selector") fail(`initialize: ${JSON.stringify(init)}`);

const list = await rpc("tools/list", {});
const names = list.body?.result?.tools?.map((t) => t.name) ?? [];
if (names.join() !== "select_tap_changer,read_selector_panel,explain_type") fail(`tools: ${names.join()}`);

const call = await rpc("tools/call", {
  name: "select_tap_changer",
  arguments: { iu: 350, um: 40.5, conn: "D" },
});
const model = call.body?.result?.structuredContent?.model;
if (model !== "VCV-GIII-350D/40.5-10193W") fail(`select_tap_changer gave ${model}`);

console.log(`mcp-smoke: ok (${health.version}, ${model})`);
