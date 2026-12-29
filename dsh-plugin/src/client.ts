/**
 * DeepSeek Harness plugin, Client half (#113). Bundled by scripts/pack-dsh.ts
 * into the plugin's client.js, with React taken from the Harness.
 *
 *  - A right-sidebar tab, "OLTC selector": the web page itself, opened on the
 *    form the agent sized. The user changes it there and sends it back.
 *  - The select_tap_changer row in the chat: the type, and a button that
 *    opens that form in the panel. A row that finishes while the user watches
 *    opens the panel by itself, and a later one moves the open panel to its
 *    form without reloading it, so the panel follows the chat.
 */
import { createElement as h, useEffect, useRef, useState, type ReactNode } from "react";
import { FORM_MESSAGE } from "../../lib/frameMessage";
import { THEME_MESSAGE } from "../../lib/theme";

export const ID = "oltc-selector-dsh";
export const KIND = "oltc-selector";
const NS = "oltcSelector";
const WEB_PATH = "/oltc-selector";
const PUBLIC_PAGE = "https://erict16.github.io/oltc-selector/";

type Copy = {
  title: string;
  guide: string;
  send: string;
  sent: string;
  sendFailed: string;
  open: string;
  selecting: string;
  message: string;
};

export const COPY: Record<"zh" | "en" | "es", Copy> = {
  zh: {
    title: "开关选型",
    guide: "与网页版相同：参数、接线图和型号",
    send: "发回对话",
    sent: "已发回",
    sendFailed: "发送失败，请重试",
    open: "在面板打开",
    selecting: "选型中",
    message: "我在选型面板里修改了参数，请读取面板，告诉我现在的型号和变化。",
  },
  en: {
    title: "OLTC selector",
    guide: "The web page: parameters, wiring and type",
    send: "Send to chat",
    sent: "Sent",
    sendFailed: "Not sent. Try again",
    open: "Open in panel",
    selecting: "Selecting",
    message: "I changed the parameters in the selector panel. Read the panel and tell me the type now and what changed, in the language I have been writing in.",
  },
  es: {
    title: "Selector OLTC",
    guide: "La página web: parámetros, conexión y tipo",
    send: "Enviar al chat",
    sent: "Enviado",
    sendFailed: "No se envió. Inténtelo otra vez",
    open: "Abrir en el panel",
    selecting: "Seleccionando",
    message: "Cambié los parámetros en el panel del selector. Lea el panel y dígame el tipo ahora y qué cambió, en el idioma en que he estado escribiendo.",
  },
};

/* Only what this plugin uses of the Harness Client. */
type T = (key: keyof Copy) => string;
interface TabInfo {
  tab: {
    id: string;
    navigation: { params?: { web?: string; naming?: string; lang?: string }; revision: number };
  };
}
interface PanelProps {
  useTabInfo: () => TabInfo;
  t: T;
  sessionId?: string;
}
interface ToolProps {
  phase: "preparing" | "start" | "result";
  block: { meta?: { web?: string; model?: string | null; naming?: string; lang?: string }; isError?: boolean };
  t: T;
}
interface SessionFace {
  prompt(content: Array<{ type: "text"; text: string }>, mode: "queue" | "steer"): Promise<{ ok?: boolean } | unknown>;
}
interface ClientContext {
  locale: { register(ns: string, copy: Record<string, Copy>): () => void; bind(ns: string): T };
  sidebarRightTabs: { register(def: unknown): () => void };
  sidebarRight: { openTab(kind: string, options?: { params?: Record<string, unknown>; revealIfOpened?: boolean }): unknown };
  sessions: {
    using<R>(id: string, options: { source: string }, op: (ref: { ready: Promise<{ session: SessionFace }> }) => Promise<R>): Promise<R>;
  };
  slots: {
    inject(slot: string, fn: () => () => void): () => void;
    register(options: Record<string, unknown>, component: (props: never) => ReactNode): () => void;
  };
  effect(fn: () => unknown, label?: string): void;
}

/**
 * Where the page is: the plugin's own copy, which the Host serves at WEB_PATH
 * (the Web app over http, Desktop through its dsh-app: scheme, which forwards
 * to the Host), or the public page where neither answers.
 */
async function pageBase(): Promise<{ base: string }> {
  if (location.protocol === "file:" || location.protocol === "about:") return { base: PUBLIC_PAGE };
  try {
    const r = await fetch(`${WEB_PATH}/__plugin`, { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    return { base: `${WEB_PATH}/` };
  } catch {
    return { base: PUBLIC_PAGE };
  }
}

/** The page on a form, with the type names and the scheme it should use. */
function pageUrl(base: string, naming: string, lang: string | null, theme: HostTheme, web: string): string {
  const from = base === PUBLIC_PAGE ? "from=plugin&" : "";
  return `${base}?${from}${lang ? `lang=${lang}&` : ""}naming=${naming}&theme=${theme}#${web}`;
}

type HostTheme = "light" | "dark";

/** The Harness marks its dark palette on body (its ThemePresenter). */
function hostTheme(): HostTheme {
  return document.body?.hasAttribute("data-ds-dark-theme") ? "dark" : "light";
}

/** The Harness's light / dark, live: the panel follows it (2026-12-13 Eric). */
function useHostTheme(): HostTheme {
  const [theme, setTheme] = useState<HostTheme>(hostTheme);
  useEffect(() => {
    const on = () => setTheme(hostTheme());
    const mo = new MutationObserver(on);
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
    on();
    return () => mo.disconnect();
  }, []);
  return theme;
}

const css = `
.oltc-panel{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base)}
.oltc-bar{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.oltc-bar-note{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.oltc-bar-note a{color:inherit;text-decoration:underline}
.oltc-send{margin-left:auto;font:inherit;font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer}
.oltc-send:hover{background:var(--dsw-alias-interactive-bg-hover)}
.oltc-send:disabled{opacity:.6;cursor:default}
.oltc-frame{flex:1;min-height:0;width:100%;border:0;background:var(--dsw-alias-bg-base)}
.oltc-card{display:flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);font-size:13px}
.oltc-card-model{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.oltc-card-dim{color:var(--dsw-alias-label-tertiary)}
.oltc-card .oltc-send{flex-shrink:0}
`;

function Style(): ReactNode {
  return h("style", null, css);
}

/** The app's own mark (app/icon.svg). */
function Icon(props: { size?: number }): ReactNode {
  const s = props.size ?? 20;
  return h(
    "svg",
    { width: s, height: s, viewBox: "0 0 32 32", "aria-hidden": true },
    h("path", {
      d: "M12.6 2.2h9.1l-4.3 10.4h7.9L11.2 30.2l3.4-12.6H6.9z",
      fill: "#FFCA1F",
      stroke: "#F09A00",
      strokeWidth: 1.1,
      strokeLinejoin: "round",
    }),
  );
}

function makePanel(ctx: ClientContext) {
  return function Panel(props: PanelProps): ReactNode {
    const { tab } = props.useTabInfo();
    const { t } = props;
    const web = tab.navigation.params?.web ?? "";
    // Domestic names (VCV, VCM, CHVT) whatever the panel's language, unless
    // the agent sized an export job (2026-12-11 Eric).
    const naming = tab.navigation.params?.naming === "export" ? "export" : "domestic";
    // The page in the chat's language, not the app's (2026-12-11 Eric). A
    // panel opened by hand has none: the page keeps its own.
    const given = tab.navigation.params?.lang;
    const lang = given === "en" || given === "zh" ? given : null;
    const frame = useRef<HTMLIFrameElement | null>(null);
    const theme = useHostTheme();
    // The scheme the page was loaded with: later changes go by message, so
    // the address (and the page) stays put.
    const loadTheme = useRef<HostTheme>(theme);
    const [where, setWhere] = useState<{ base: string } | null>(null);
    const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
    // The form the page last reported; null until it reports one.
    const latest = useRef<string | null>(null);
    // The page loads once, on the first form; later forms move it in place.
    const [first, setFirst] = useState<string | null>(null);

    useEffect(() => {
      const onMessage = (e: MessageEvent) => {
        if (e.source !== frame.current?.contentWindow) return;
        const d = e.data as { source?: unknown; hash?: unknown } | null;
        if (d?.source !== FORM_MESSAGE || typeof d.hash !== "string") return;
        latest.current = d.hash;
        // The page is listening now: a scheme switched while it loaded.
        const now = hostTheme();
        if (now !== loadTheme.current) frame.current?.contentWindow?.postMessage({ source: THEME_MESSAGE, theme: now }, "*");
      };
      window.addEventListener("message", onMessage);
      return () => window.removeEventListener("message", onMessage);
    }, []);

    useEffect(() => {
      if (!where) return;
      if (first == null) {
        setFirst(web);
        return;
      }
      // Only the fragment changes, so the page stays and reads the new form.
      latest.current = null;
      if (frame.current) frame.current.src = pageUrl(where.base, naming, lang, loadTheme.current, web);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [where, web, naming, lang, tab.navigation.revision]);

    useEffect(() => {
      let live = true;
      void pageBase().then((w) => live && setWhere(w));
      return () => {
        live = false;
      };
    }, []);

    useEffect(() => {
      try {
        frame.current?.contentWindow?.postMessage({ source: THEME_MESSAGE, theme }, "*");
      } catch {
        /* no page yet */
      }
    }, [theme]);

    const send = async () => {
      const sessionId = props.sessionId;
      let hash = latest.current ?? web;
      if (latest.current == null) {
        try {
          hash = frame.current?.contentWindow?.location.hash.replace(/^#/, "") ?? web;
        } catch {
          // An older public page on another origin: send what the panel opened.
        }
      }
      if (!sessionId) return setState("failed");
      setState("sending");
      try {
        await ctx.sessions.using(sessionId, { source: "controllerOperation" }, async (ref) => {
          const { session } = await ref.ready;
          // In the chat's language, so the answer comes back in it.
          return session.prompt([{ type: "text", text: `${lang ? COPY[lang].message : t("message")}\nweb=${hash || "default"}` }], "queue");
        });
        setState("sent");
        setTimeout(() => setState("idle"), 2000);
      } catch {
        setState("failed");
      }
    };

    const src = where && first != null ? pageUrl(where.base, naming, lang, loadTheme.current, first) : null;
    return h(
      "div",
      { className: "oltc-panel" },
      h(Style),
      h(
        "div",
        { className: "oltc-bar" },
        state === "failed" ? h("span", { className: "oltc-bar-note", role: "status" }, t("sendFailed")) : null,
        h(
          "button",
          { type: "button", className: "oltc-send", onClick: send, disabled: state === "sending" || !src },
          state === "sent" ? t("sent") : t("send"),
        ),
      ),
      src
        ? h("iframe", {
            ref: frame,
            className: "oltc-frame",
            src,
            title: t("title"),
            // A page loaded in one scheme that the Harness switched since.
            onLoad: () => {
              if (theme !== loadTheme.current) {
                frame.current?.contentWindow?.postMessage({ source: THEME_MESSAGE, theme }, "*");
              }
            },
          })
        : null,
    );
  };
}

function makeToolCard(ctx: ClientContext) {
  return function ToolCard(props: ToolProps): ReactNode {
    const { t, phase, block } = props;
    // A row first drawn before its result is a call happening now; one drawn
    // with its result is history, which must not take over the panel.
    const live = useRef(phase !== "result");
    const web = phase === "result" ? (block.meta?.web ?? "") : "";
    const naming = block.meta?.naming ?? "domestic";
    const lang = block.meta?.lang ?? "zh";
    useEffect(() => {
      if (!live.current || !web || block.isError) return;
      live.current = false;
      ctx.sidebarRight.openTab(KIND, { params: { web, naming, lang } });
    }, [web, naming, lang, block.isError]);
    if (phase !== "result") {
      return h("div", { className: "oltc-card" }, h(Style), h(Icon, { size: 16 }), h("span", { className: "oltc-card-dim" }, `${t("selecting")}…`));
    }
    const model = block.meta?.model ?? null;
    return h(
      "div",
      { className: "oltc-card" },
      h(Style),
      h(Icon, { size: 16 }),
      model ? h("span", { className: "oltc-card-model" }, model) : h("span", { className: "oltc-card-dim" }, "—"),
      web
        ? h(
            "button",
            {
              type: "button",
              className: "oltc-send",
              onClick: () => ctx.sidebarRight.openTab(KIND, { params: { web, naming, lang } }),
            },
            t("open"),
          )
        : null,
    );
  };
}

export const inject = ["slots", "locale", "sidebarRight", "sidebarRightTabs", "sessions"];

export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, COPY), "oltc-selector: copy");
  const t = ctx.locale.bind(NS);
  ctx.effect(
    () =>
      ctx.sidebarRightTabs.register({
        id: ID,
        kind: KIND,
        priority: "extension",
        title: () => t("title"),
        guide: [{ id: "open", order: 40, title: () => t("title"), description: () => t("guide"), icon: Icon }],
      }),
    "oltc-selector: tab type",
  );
  const Panel = makePanel(ctx);
  ctx.effect(
    () =>
      ctx.slots.inject("sidebar.right.pane.tab", () =>
        ctx.slots.register(
          { name: "sidebar.right.pane.tab", key: ID, locale: NS, inject: (sessionId: string) => ({ sessionId }) },
          Panel as never,
        ),
      ),
    "oltc-selector: panel",
  );
  const ToolCard = makeToolCard(ctx);
  for (const tool of ["select_tap_changer", "read_selector_panel"]) {
    ctx.effect(
      () =>
        ctx.slots.inject("tool.call.toolview", () =>
          ctx.slots.register({ name: "tool.call.toolview", key: tool, locale: NS }, ToolCard as never),
        ),
      `oltc-selector: ${tool} row`,
    );
  }
}
