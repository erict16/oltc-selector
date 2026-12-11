/**
 * DeepSeek Harness plugin, Client half (#113). Bundled by scripts/pack-dsh.mjs
 * into the plugin's client.js, with React taken from the Harness.
 *
 *  - A right-sidebar tab, "OLTC selector": the web page itself, opened on the
 *    form the agent sized. The user changes it there and sends it back.
 *  - The select_tap_changer row in the chat: the type, and a button that
 *    opens that form in the panel.
 */
import { createElement as h, useEffect, useRef, useState, type ReactNode } from "react";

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
  update: string;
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
    update: "有新版本",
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
    update: "New version",
    message: "I changed the parameters in the selector panel. Read the panel and tell me the type now and what changed.",
  },
  es: {
    title: "Selector OLTC",
    guide: "La página web: parámetros, conexión y tipo",
    send: "Enviar al chat",
    sent: "Enviado",
    sendFailed: "No se envió. Inténtelo otra vez",
    open: "Abrir en el panel",
    selecting: "Seleccionando",
    update: "Versión nueva",
    message: "Cambié los parámetros en el panel del selector. Lea el panel y dígame el tipo ahora y qué cambió.",
  },
};

/* Only what this plugin uses of the Harness Client. */
type T = (key: keyof Copy) => string;
interface TabInfo {
  tab: {
    id: string;
    navigation: { params?: { web?: string }; revision: number };
  };
}
interface PanelProps {
  useTabInfo: () => TabInfo;
  t: T;
  sessionId?: string;
}
interface ToolProps {
  phase: "preparing" | "start" | "result";
  block: { meta?: { web?: string; model?: string | null }; isError?: boolean };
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

/** Where the page is: the Host's copy, or the public page where there is none (Desktop). */
async function pageBase(): Promise<{ base: string; latest: string | null }> {
  if (!/^https?:$/.test(location.protocol)) return { base: PUBLIC_PAGE, latest: null };
  try {
    const r = await fetch(`${WEB_PATH}/__plugin`, { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const meta = (await r.json()) as { update?: { latest?: string } };
    return { base: `${WEB_PATH}/`, latest: meta.update?.latest ?? null };
  } catch {
    return { base: PUBLIC_PAGE, latest: null };
  }
}

const css = `
.oltc-panel{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base)}
.oltc-bar{display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.oltc-bar-note{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.oltc-bar-note a{color:inherit;text-decoration:underline}
.oltc-send{margin-left:auto;font:inherit;font-size:12px;padding:4px 10px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer}
.oltc-send:hover{background:var(--dsw-alias-interactive-bg-hover)}
.oltc-send:disabled{opacity:.6;cursor:default}
.oltc-frame{flex:1;min-height:0;width:100%;border:0;background:#fff}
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
    const frame = useRef<HTMLIFrameElement | null>(null);
    const [where, setWhere] = useState<{ base: string; latest: string | null } | null>(null);
    const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

    useEffect(() => {
      let live = true;
      void pageBase().then((w) => live && setWhere(w));
      return () => {
        live = false;
      };
    }, []);

    const send = async () => {
      const sessionId = props.sessionId;
      let hash = web;
      try {
        hash = frame.current?.contentWindow?.location.hash.replace(/^#/, "") ?? web;
      } catch {
        // The public page is another origin: send what the panel opened.
      }
      if (!sessionId) return setState("failed");
      setState("sending");
      try {
        await ctx.sessions.using(sessionId, { source: "controllerOperation" }, async (ref) => {
          const { session } = await ref.ready;
          return session.prompt([{ type: "text", text: `${t("message")}\nweb=${hash || "default"}` }], "queue");
        });
        setState("sent");
        setTimeout(() => setState("idle"), 2000);
      } catch {
        setState("failed");
      }
    };

    const src = where ? `${where.base}#${web}` : null;
    return h(
      "div",
      { className: "oltc-panel" },
      h(Style),
      h(
        "div",
        { className: "oltc-bar" },
        where?.latest
          ? h(
              "span",
              { className: "oltc-bar-note" },
              h("a", { href: `${PUBLIC_PAGE}dsh/`, target: "_blank", rel: "noreferrer" }, `${t("update")} ${where.latest}`),
            )
          : state === "failed"
            ? h("span", { className: "oltc-bar-note", role: "status" }, t("sendFailed"))
            : null,
        h(
          "button",
          { type: "button", className: "oltc-send", onClick: send, disabled: state === "sending" || !src },
          state === "sent" ? t("sent") : t("send"),
        ),
      ),
      src
        ? h("iframe", {
            key: `${tab.navigation.revision}`,
            ref: frame,
            className: "oltc-frame",
            src,
            title: t("title"),
          })
        : null,
    );
  };
}

function makeToolCard(ctx: ClientContext) {
  return function ToolCard(props: ToolProps): ReactNode {
    const { t, phase, block } = props;
    if (phase !== "result") {
      return h("div", { className: "oltc-card" }, h(Style), h(Icon, { size: 16 }), h("span", { className: "oltc-card-dim" }, `${t("selecting")}…`));
    }
    const model = block.meta?.model ?? null;
    const web = block.meta?.web ?? "";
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
              onClick: () => ctx.sidebarRight.openTab(KIND, { params: { web } }),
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
