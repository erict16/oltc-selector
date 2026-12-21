/**
 * #114 (2026-12-11 Eric): the MCP says when a newer release is out, so the
 * agent can tell the user. It never downloads or installs anything.
 * One request to GitHub's latest release when the server starts, then once a
 * day; a tool call never waits for it. Offline, blocked or slow: no field, no
 * error. Only the version number is asked for; nothing about the duty leaves.
 * OLTC_NO_UPDATE_CHECK=1 (or NO_UPDATE_NOTIFIER / CI) turns it off.
 */
const LATEST_RELEASE = "https://api.github.com/repos/erict16/oltc-selector/releases/latest";
const NPM_LATEST = "https://registry.npmjs.org/oltc-selector/latest";
export const UPDATE_PAGE = "https://oltc-selector.vercel.app/plugin/";
const DAY_MS = 24 * 60 * 60 * 1000;

let latestSeen: string | null = null;

/** True when `latest` is a higher x.y.z than `current`. Anything unparsable is not newer. */
export function isNewer(latest: string, current: string): boolean {
  const parse = (v: string) => {
    const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v.trim());
    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
  };
  const a = parse(latest);
  const b = parse(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a[i]! !== b[i]!) return a[i]! > b[i]!;
  }
  return false;
}

async function fetchLatestRelease(timeoutMs: number): Promise<string | null> {
  try {
    const res = await fetch(LATEST_RELEASE, {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/vnd.github+json" },
    });
    if (res.ok) {
      const body = (await res.json()) as { tag_name?: unknown };
      if (typeof body.tag_name === "string") return body.tag_name.replace(/^v/, "");
    }
  } catch {
    // Fall through to npm registry (works even when GitHub is slow or rate-limited).
  }
  const res = await fetch(NPM_LATEST, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { accept: "application/json" },
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { version?: unknown };
  return typeof body.version === "string" ? body.version : null;
}

export function mcpUpdateCheckEnabled(env: Record<string, string | undefined>): boolean {
  return !(env.OLTC_NO_UPDATE_CHECK || env.NO_UPDATE_NOTIFIER || env.CI);
}

/** Ask now and then once a day. Returns a stop function. Never throws. */
export function startMcpUpdateCheck(opts: {
  env: Record<string, string | undefined>;
  fetchLatest?: (timeoutMs: number) => Promise<string | null>;
  intervalMs?: number;
  timeoutMs?: number;
}): () => void {
  if (!mcpUpdateCheckEnabled(opts.env)) return () => {};
  const ask = () => {
    (opts.fetchLatest ?? fetchLatestRelease)(opts.timeoutMs ?? 3000)
      .then((v) => {
        if (v) latestSeen = v;
      })
      .catch(() => {});
  };
  ask();
  const timer = setInterval(ask, opts.intervalMs ?? DAY_MS);
  timer.unref?.();
  return () => clearInterval(timer);
}

/** `{ update: … }` when a newer release is known, else nothing. */
export function updateField(current: string): Record<string, unknown> {
  if (!latestSeen || !isNewer(latestSeen, current)) return {};
  return { update: { available: true, current, latest: latestSeen, url: UPDATE_PAGE } };
}

/** Tests only. */
export function setLatestSeenForTest(v: string | null): void {
  latestSeen = v;
}
