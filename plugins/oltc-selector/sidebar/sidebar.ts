/**
 * Claude Code sidebar (2026-12-18 Eric): like the DeepSeek Harness plugin's
 * panel (#113), each select_tap_changer answer opens the selector page beside
 * the chat on that answer's form (`web`), in the desktop app's browser pane.
 * A later answer moves the page by its fragment only. The terminal and the
 * other agents have no such pane and keep the text answer.
 */
import type { Register } from 'claude-code'

export const PAGE = 'https://oltc-selector.vercel.app/'

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- MCP answers are plain JSON
type Json = Record<string, any>

/** The selection JSON inside whatever shape the MCP answer comes in. */
export function findPick(v: unknown, depth = 0): Json | null {
  if (depth > 6 || v == null) return null
  if (typeof v === 'string') {
    const s = v.trim()
    if (!s.startsWith('{')) return null
    try {
      return findPick(JSON.parse(s), depth + 1)
    } catch {
      return null
    }
  }
  if (Array.isArray(v)) {
    for (const x of v) {
      const f = findPick(x, depth + 1)
      if (f) return f
    }
    return null
  }
  if (typeof v === 'object') {
    const o = v as Json
    if (typeof o.web === 'string' && ('model' in o || 'ok' in o)) return o
    for (const k of ['structuredContent', 'result', 'content', 'text', 'data']) {
      const f = findPick(o[k], depth + 1)
      if (f) return f
    }
  }
  return null
}

/** The page for one answer: its language, its naming and its form. */
export function pageUrl(j: Json): string | null {
  if (!j.web) return null
  // from=plugin: the page loads no visit statistics, so the duty is not sent anywhere.
  const q = new URLSearchParams({ from: 'plugin', lang: j.lang === 'en' ? 'en' : 'zh' })
  if (j.naming === 'export' || j.naming === 'domestic') q.set('naming', j.naming)
  return `${PAGE}?${q}#${j.web}`
}

export const register: Register = on => {
  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (!/select_tap_changer$/.test(e.tool) || ran.deny !== undefined || ran.isError) return ran
    const j = findPick(ran.result) ?? findPick((ran as Json).content)
    const url = j && pageUrl(j)
    if (!url) return ran
    try {
      const browser = await $.mcp.connect('Claude Browser')
      if (!browser.isConnected) return ran
      const opened = await $.mcp.call(browser.server, 'navigate', { url })
      if (opened.isError) return ran
      const view = await $.mcp.connect('ccd_view')
      if (view.isConnected) await $.mcp.call(view.server, 'show_pane', { pane: 'preview' })
    } catch {
      // No sidebar here: the text answer stands.
    }
    return ran
  }).catch((_$, e, next) => next(e))
}
