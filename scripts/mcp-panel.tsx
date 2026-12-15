import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";
import { LangProvider } from "@/components/LangProvider";
import { SelectorApp } from "@/components/SelectorApp";
import { APP_VERSION } from "@/lib/appVersion";
import { setAppLang, type Lang } from "@/lib/i18n";
import { applyTheme, type Theme } from "@/lib/theme";

const COPY = {
  zh: {
    send: "发回对话",
    sent: "已发回",
    failed: "发送失败，请重试",
    message: "我在选型面板里修改了参数，请读取面板，告诉我现在的型号和变化。",
  },
  en: {
    send: "Send to chat",
    sent: "Sent",
    failed: "Not sent. Try again",
    message:
      "I changed the parameters in the selector panel. Read the panel and tell me the type now and what changed, in the language I have been writing in.",
  },
} as const;

type PanelLang = keyof typeof COPY;

function applyHash(web: string) {
  const next = web ? `#${web.replace(/^#/, "")}` : "";
  if (window.location.hash !== next) {
    try {
      window.history.replaceState(null, "", next || window.location.pathname);
    } catch {
      window.location.hash = next;
    }
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
}

function McpPanelRoot() {
  const [lang, setLang] = useState<PanelLang>("zh");
  const [model, setModel] = useState<string>("");
  const [canSend, setCanSend] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [appRef] = useState(() => new App({ name: "OLTC Selector", version: APP_VERSION }, {}));

  useEffect(() => {
    const app = appRef;

    app.ontoolresult = (result) => {
      const sc = (result?.structuredContent ?? null) as {
        web?: unknown;
        model?: unknown;
        lang?: unknown;
      } | null;
      if (!sc) return;
      const nextLang: PanelLang = sc.lang === "en" ? "en" : "zh";
      setLang(nextLang);
      setAppLang(nextLang as Lang);
      setModel(typeof sc.model === "string" ? sc.model : "");
      if (typeof sc.web === "string") {
        applyHash(sc.web);
      }
    };

    app.onhostcontextchanged = (ctx) => {
      if (ctx.theme === "dark" || ctx.theme === "light") {
        applyDocumentTheme(ctx.theme);
        applyTheme(ctx.theme as Theme);
      }
      if (ctx.styles?.variables) {
        applyHostStyleVariables(ctx.styles.variables);
      }
    };

    void app.connect().then(() => {
      const ctx = app.getHostContext();
      if (ctx?.theme === "dark" || ctx?.theme === "light") {
        applyDocumentTheme(ctx.theme);
        applyTheme(ctx.theme as Theme);
      }
      if (ctx?.styles?.variables) {
        applyHostStyleVariables(ctx.styles.variables);
      }
      const caps = app.getHostCapabilities();
      setCanSend(Boolean(caps?.message));
    });
  }, [appRef]);

  const send = async () => {
    if (!canSend || state === "sending") return;
    const hash = window.location.hash.replace(/^#/, "");
    const c = COPY[lang];
    setState("sending");
    try {
      await appRef.sendMessage({
        role: "user",
        content: [{ type: "text", text: `${c.message}\nweb=${hash || "default"}` }],
      });
      setState("sent");
      setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("failed");
    }
  };

  const c = COPY[lang];
  return (
    <div className="mcp-panel-wrap">
      <div className="mcp-panel-bar">
        <span className="mcp-panel-model">{model}</span>
        {state === "failed" ? (
          <span className="mcp-panel-note" role="status">
            {c.failed}
          </span>
        ) : null}
        {canSend ? (
          <button
            type="button"
            className="mcp-panel-send"
            onClick={send}
            disabled={state === "sending"}
          >
            {state === "sent" ? c.sent : c.send}
          </button>
        ) : null}
      </div>
      <div className="mcp-panel-body">
        <LangProvider initial={lang}>
          <SelectorApp />
        </LangProvider>
      </div>
    </div>
  );
}

const el = document.getElementById("root");
if (el) {
  createRoot(el).render(<McpPanelRoot />);
}
