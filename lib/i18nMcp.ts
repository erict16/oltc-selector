import type { Lang } from "./i18n";

/** Copy of the MCP page (`/mcp/`). 2026-12-11 Eric: "太noise overwhelming了普通用户看了
 *  直接劝退". The page is two steps for someone with an AI assistant (paste the
 *  config, ask); the intranet server is folded away for IT. Copy / copied and
 *  the engineering caution come from the CLI page (`lib/i18nAgents.ts`). */
export type McpGuideCopy = {
  title: string;
  lead: string;
  copyConfig: string;
  s1t: string;
  s1b: string;
  s2t: string;
  s2b: string;
  ask: string;
  replyWhy: string;
  assume: string;
  /** Questions to try, step 2. */
  examples: string[];
  freshT: string;
  freshB: string;
  readT: string;
  readB: string;
  serverT: string;
  serverB: string;
  download: string;
  sums: string;
  releases: string;
  runT: string;
  addT: string;
  addB: string;
  fName: string;
  fUrl: string;
  fTransport: string;
  fHeader: string;
  docs: string;
  /** The CLI page, no longer in the header (2026-12-11). */
  cliLink: string;
};

const zh: McpGuideCopy = {
  title: "在 AI 助手里选型",
  lead: "加一段配置，Claude Code、WorkBuddy、Codex 等 AI 助手就能直接选型。不含价格。",
  copyConfig: "复制配置",
  s1t: "添加配置",
  s1b: "把这段粘贴到 AI 助手的 MCP 设置里。电脑上需要装有 Node.js。",
  s2t: "提问",
  s2b: "像平时聊天一样发参数，AI 会给出型号和理由。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  replyWhy: "VCV-G 箱内真空复合式开关，额定 350 A，大于所需的 146 A。",
  assume: "中性点绝缘未给，已自动按 Um 72.5 kV 选，请以订货规范为准。",
  freshT: "始终最新",
  freshB: "每次启动都运行最新版本，不用手动更新。",
  readT: "只读",
  readB: "只做计算，不写入数据，也不含价格。",
  examples: ["220kV 180MVA，±8×1.25%，中性点调压，出口项目，选个有载开关。", "帮我解读这个型号：VCMIII-500D/72.5-10193W", "35kV 无励磁，±2×2.5%，5 档，选个开关。"],
  serverT: "部署到内网服务器",
  serverB: "给 IT 管理员：在一台服务器上运行，内网的 agent 都能连，不需要联网。",
  download: "下载",
  sums: "SHA-256 校验值",
  releases: "全部版本",
  runT: "运行",
  addT: "连接",
  addB: "在 agent 里添加 MCP 服务，填写下面的地址和口令。",
  fName: "名称",
  fUrl: "服务器地址",
  fTransport: "传输方式",
  fHeader: "请求头",
  docs: "完整说明",
  cliLink: "命令行版",
};

const en: McpGuideCopy = {
  title: "Use it in your AI assistant",
  lead: "Paste one config and Claude Code, WorkBuddy or Codex can pick the type. No prices.",
  copyConfig: "Copy config",
  s1t: "Add the config",
  s1b: "Paste this into your assistant's MCP settings. Node.js must be installed.",
  s2t: "Ask",
  s2b: "Send the transformer data as in any chat. You get the type and why.",
  ask: "Pick an on-load tap changer: 25MVA 110±8x1.25%/10.5kV YNd11, taps at the HV neutral.",
  replyWhy: "VCV-G in-tank vacuum compound, 350 A against the 146 A needed.",
  assume: "Neutral insulation not given: Um 72.5 kV chosen automatically. The order spec decides.",
  freshT: "Always current",
  freshB: "Each start runs the newest release. Nothing to update.",
  readT: "Read-only",
  readB: "It only computes: nothing is written, and no prices.",
  examples: ["220 kV 180 MVA, ±8×1.25%, neutral end, export project: pick an OLTC.", "Explain this type: VCMIII-500D/72.5-10193W", "35 kV off-circuit, ±2×2.5%, 5 positions: pick a switch."],
  serverT: "Run it on an intranet server",
  serverB: "For IT: one server, and every agent on the intranet can use it, offline.",
  download: "Download",
  sums: "SHA-256 checksums",
  releases: "All releases",
  runT: "Run",
  addT: "Connect",
  addB: "In your agent, add an MCP server with this address and token.",
  fName: "Name",
  fUrl: "Server URL",
  fTransport: "Transport",
  fHeader: "Header",
  docs: "Full docs",
  cliLink: "Command-line version",
};

const vi: McpGuideCopy = {
  title: "Dùng trong trợ lý AI",
  lead: "Dán một đoạn cấu hình là Claude Code, WorkBuddy hay Codex chọn được mã. Không có giá.",
  copyConfig: "Sao chép cấu hình",
  s1t: "Thêm cấu hình",
  s1b: "Dán đoạn này vào phần cài đặt MCP của trợ lý AI. Máy cần có Node.js.",
  s2t: "Hỏi",
  s2b: "Gửi thông số như khi chat bình thường. AI trả về mã và lý do.",
  ask: "Chọn giúp bộ OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đổi nấc ở trung tính phía cao áp.",
  replyWhy: "VCV-G chân không kiểu hỗn hợp, đặt trong thùng, 350 A so với 146 A cần thiết.",
  assume: "Chưa có cách điện trung tính: tự động chọn Um 72,5 kV. Theo đặc tả đặt hàng là chính.",
  freshT: "Luôn mới nhất",
  freshB: "Mỗi lần khởi động đều chạy bản mới nhất, không cần cập nhật.",
  readT: "Chỉ đọc",
  readB: "Chỉ tính toán: không ghi dữ liệu, không có giá.",
  examples: ["MBA 220 kV 180 MVA, ±8×1,25%, điều áp trung tính, dự án xuất khẩu: chọn OLTC.", "Giải thích mã này: VCMIII-500D/72.5-10193W", "35 kV không tải, ±2×2,5%, 5 nấc: chọn bộ chuyển nấc."],
  serverT: "Chạy trên máy chủ nội bộ",
  serverB: "Dành cho IT: một máy chủ, mọi agent trong mạng nội bộ đều dùng được, không cần Internet.",
  download: "Tải về",
  sums: "Mã SHA-256",
  releases: "Mọi phiên bản",
  runT: "Chạy",
  addT: "Kết nối",
  addB: "Trong agent, thêm máy chủ MCP với địa chỉ và mã này.",
  fName: "Tên",
  fUrl: "Địa chỉ máy chủ",
  fTransport: "Giao thức",
  fHeader: "Header",
  docs: "Tài liệu đầy đủ",
  cliLink: "Bản dòng lệnh",
};

const es: McpGuideCopy = {
  title: "Úselo en su asistente de IA",
  lead: "Pegue una configuración y Claude Code, WorkBuddy o Codex eligen el tipo. Sin precios.",
  copyConfig: "Copiar configuración",
  s1t: "Añadir la configuración",
  s1b: "Péguela en los ajustes MCP del asistente. Necesita Node.js instalado.",
  s2t: "Preguntar",
  s2b: "Envíe los datos como en cualquier chat. Recibe el tipo y el porqué.",
  ask: "Elija un cambiador bajo carga: 25MVA 110±8x1.25%/10.5kV YNd11, tomas en el neutro de AT.",
  replyWhy: "VCV-G en cuba, al vacío, compuesto: 350 A frente a los 146 A necesarios.",
  assume: "Sin aislamiento del neutro: se eligió Um 72,5 kV automáticamente. Manda la especificación del pedido.",
  freshT: "Siempre al día",
  freshB: "Cada arranque usa la última versión. No hay nada que actualizar.",
  readT: "Solo lectura",
  readB: "Solo calcula: no escribe datos ni tiene precios.",
  examples: ["220 kV 180 MVA, ±8×1,25 %, en el neutro, proyecto de exportación: elija un OLTC.", "Explique este tipo: VCMIII-500D/72.5-10193W", "35 kV sin carga, ±2×2,5 %, 5 posiciones: elija un conmutador."],
  serverT: "En un servidor de la intranet",
  serverB: "Para TI: un servidor y todos los agentes de la intranet lo usan, sin internet.",
  download: "Descargar",
  sums: "Sumas SHA-256",
  releases: "Todas las versiones",
  runT: "Ejecutar",
  addT: "Conectar",
  addB: "En su agente, añada un servidor MCP con esta dirección y token.",
  fName: "Nombre",
  fUrl: "URL del servidor",
  fTransport: "Transporte",
  fHeader: "Cabecera",
  docs: "Documentación completa",
  cliLink: "Versión de línea de comandos",
};

const tr: McpGuideCopy = {
  title: "Yapay zekâ asistanınızda kullanın",
  lead: "Bir yapılandırma yapıştırın; Claude Code, WorkBuddy ya da Codex tipi seçer. Fiyat yok.",
  copyConfig: "Yapılandırmayı kopyala",
  s1t: "Yapılandırmayı ekleyin",
  s1b: "Bunu asistanın MCP ayarlarına yapıştırın. Node.js kurulu olmalı.",
  s2t: "Sorun",
  s2b: "Verileri her sohbette olduğu gibi gönderin. Tipi ve gerekçesini alırsınız.",
  ask: "Bir yük altında kademe değiştirici seç: 25MVA 110±8x1.25%/10.5kV YNd11, kademeler YG nötründe.",
  replyWhy: "VCV-G, tank içi, vakumlu, kompakt: 350 A, gereken 146 A'nın üzerinde.",
  assume: "Nötr yalıtımı verilmedi: Um 72,5 kV otomatik seçildi. Sipariş şartnamesi esastır.",
  freshT: "Hep güncel",
  freshB: "Her açılışta en yeni sürüm çalışır, güncelleme gerekmez.",
  readT: "Salt okunur",
  readB: "Yalnızca hesaplar: veri yazmaz, fiyat içermez.",
  examples: ["220 kV 180 MVA, ±8×%1,25, nötr uçta, ihracat projesi: bir OLTC seçin.", "Bu tipi açıklayın: VCMIII-500D/72.5-10193W", "35 kV yüksüz, ±2×%2,5, 5 kademe: bir anahtar seçin."],
  serverT: "Kurum içi sunucuda çalıştırın",
  serverB: "BT için: tek sunucu, kurum içindeki her agent kullanır, internet gerekmez.",
  download: "İndir",
  sums: "SHA-256 özetleri",
  releases: "Tüm sürümler",
  runT: "Çalıştırın",
  addT: "Bağlayın",
  addB: "Agent'ta bu adres ve token ile bir MCP sunucusu ekleyin.",
  fName: "Ad",
  fUrl: "Sunucu adresi",
  fTransport: "Aktarım",
  fHeader: "Başlık",
  docs: "Tüm belgeler",
  cliLink: "Komut satırı sürümü",
};

const idn: McpGuideCopy = {
  title: "Pakai di asisten AI Anda",
  lead: "Tempel satu konfigurasi, Claude Code, WorkBuddy atau Codex bisa memilih tipe. Tanpa harga.",
  copyConfig: "Salin konfigurasi",
  s1t: "Tambahkan konfigurasi",
  s1b: "Tempel ini di pengaturan MCP asisten. Node.js harus terpasang.",
  s2t: "Bertanya",
  s2b: "Kirim data seperti chat biasa. Anda mendapat tipe dan alasannya.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  replyWhy: "VCV-G di dalam tangki, vakum, tipe compound: 350 A terhadap 146 A yang diperlukan.",
  assume: "Isolasi netral tidak diberikan: Um 72,5 kV dipilih otomatis. Spesifikasi pesanan yang menentukan.",
  freshT: "Selalu terbaru",
  freshB: "Setiap mulai menjalankan versi terbaru, tak perlu diperbarui.",
  readT: "Hanya baca",
  readB: "Hanya menghitung: tidak menulis data, tanpa harga.",
  examples: ["Trafo 220 kV 180 MVA, ±8×1,25%, ujung netral, proyek ekspor: pilihkan OLTC.", "Jelaskan tipe ini: VCMIII-500D/72.5-10193W", "35 kV tanpa beban, ±2×2,5%, 5 posisi: pilihkan sakelar."],
  serverT: "Jalankan di server intranet",
  serverB: "Untuk TI: satu server, semua agent di intranet bisa memakainya, tanpa internet.",
  download: "Unduh",
  sums: "Checksum SHA-256",
  releases: "Semua versi",
  runT: "Jalankan",
  addT: "Hubungkan",
  addB: "Di agent, tambahkan server MCP dengan alamat dan token ini.",
  fName: "Nama",
  fUrl: "URL server",
  fTransport: "Transport",
  fHeader: "Header",
  docs: "Dokumentasi lengkap",
  cliLink: "Versi baris perintah",
};
const ALL: Record<Lang, McpGuideCopy> = { zh, en, vi, es, tr, id: idn };

export function mcpGuide(lang: Lang): McpGuideCopy {
  return ALL[lang] ?? en;
}
