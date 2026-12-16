import type { Lang } from "./i18n";

export type AgentGuideCopy = {
  copy: string;
  copied: string;
  limit: string;
};

const zh: AgentGuideCopy = {
  copy: "复制",
  copied: "已复制",
  limit: "出 OS 或采购前，请先经工程确认。",
};

const en: AgentGuideCopy = {
  copy: "Copy",
  copied: "Copied",
  limit: "Get engineering sign-off before an OS or a purchase.",
};

const vi: AgentGuideCopy = {
  copy: "Chép",
  copied: "Đã chép",
  limit: "Trước OS hoặc mua hàng cần kỹ sư xác nhận.",
};

const es: AgentGuideCopy = {
  copy: "Copiar",
  copied: "Copiado",
  limit: "Antes de un OS o una compra, confírmelo con ingeniería.",
};

const tr: AgentGuideCopy = {
  copy: "Kopyala",
  copied: "Kopyalandı",
  limit: "OS veya satın almadan önce mühendis onayı alın.",
};

const idn: AgentGuideCopy = {
  copy: "Salin",
  copied: "Tersalin",
  limit: "Minta persetujuan engineering sebelum OS atau pembelian.",
};

const ALL: Record<Lang, AgentGuideCopy> = { zh, en, vi, es, tr, id: idn };

export function agentGuide(lang: Lang): AgentGuideCopy {
  return ALL[lang] ?? zh;
}
