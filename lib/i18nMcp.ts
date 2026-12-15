import type { Lang } from "./i18n";

/** Copy of the MCP parts of the AI 选型插件 page (`/plugin/`; was `/mcp/`). 2026-12-11 Eric: "太noise overwhelming了普通用户看了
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
  /** The demo answer, as the MCP's real run gives it (CLI, 2026-12-12):
   *  the family in words, then the type with its export name, three facts,
   *  the caution, and the other type that fits. Text only: an MCP client
   *  shows no card (2026-12-12 Eric: "和事实有点不符"). */
  replyWhy: string;
  exportLabel: string;
  facts: string[];
  assume: string;
  alsoLabel: string;
  /** Questions to try, step 2. */
  examples: string[];
  localT: string;
  localB: string;
  readT: string;
  readB: string;
  serverT: string;
  serverB: string;
  download: string;
  runT: string;
  addT: string;
  addB: string;
  docs: string;
  /** Names follow the language, as on the web page (2026-12-12 Eric). */
  privT: string;
  privB: string;
  /** Edge cases, in the order of EDGE_TYPES in Landing. */
  edgeT: string;
  edges: string[];
  /** The CLI page, no longer in the header (2026-12-11). */
  cliLink: string;
};

const zh: McpGuideCopy = {
  title: "在 AI 助手里选型",
  lead: "加一段配置，Claude Code、WorkBuddy、Codex 等 AI 助手就能直接选型。",
  copyConfig: "复制配置",
  s1t: "让 AI 助手装上",
  s1b: "把这段发给 AI 助手，说「帮我装上这个 MCP 插件」。",
  s2t: "提问",
  s2b: "像平时聊天一样发参数，AI 会给出型号和理由。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  replyWhy: "选 VCV-G 箱内真空复合式开关：",
  exportLabel: "出口型号",
  facts: ["最负分接电流 145.8 A，开关额定 350 A。", "级电压 793.9 V，开关上限 2000 V。", "按正反调（W）、±8 级，共 19 个工作位置。"],
  assume: "未填中性点绝缘强度，自动按 Um 72.5 kV 填入。",
  alsoLabel: "其他可选",
  localT: "本地运行",
  localB: "只在本机或内网运行。",
  readT: "只读不写",
  readB: "只计算，不改数据。",
  examples: [
    "250MVA 225±8×1.25%/115/23kV YNa0d11 自耦变，中压线端调压，帮我选有载开关并说明理由。",
    "22.5kV 调压器，最大通过电流 700A，YN 线端调压，调压范围 +2×1.82% / -16×1.82%，选个有载开关。",
    "帮我解读 3xCM2I-800/126C-10193W 每一段含义，并核对目录里是否存在。",
  ],
  serverT: "内网部署",
  serverB: "给 IT 管理员：在一台服务器上运行，内网 agent 都能连，无需联网，也可批量跑选型、测试结果稳定性。",
  download: "下载",
  runT: "运行",
  addT: "连接",
  addB: "把这段加进 agent 的配置，地址和口令换成你的。",
  docs: "完整说明",
  privT: "不传数据",
  privB: "工况参数不发到外部。",
  edgeT: "特殊工况也能选",
  edges: ["自耦变，中压线端调压", "35kV 并联电抗器", "干式变压器", "35kV 角形线端"],
  cliLink: "CLI 命令行版",
};

const en: McpGuideCopy = {
  title: "Use it in your AI assistant",
  lead: "Add one config and Claude Code, WorkBuddy or Codex can pick the type.",
  copyConfig: "Copy config",
  s1t: "Let the assistant install it",
  s1b: "Send this to your assistant: “Install this MCP for me.”",
  s2t: "Ask",
  s2b: "Send the transformer data as in any chat. You get the type and why.",
  ask: "Pick an on-load tap changer: 25MVA 110±8x1.25%/10.5kV YNd11, taps at the HV neutral.",
  replyWhy: "VCV-G, in-tank vacuum compound:",
  exportLabel: "export",
  facts: ["Lowest-tap current 145.8 A; the switch is rated 350 A.", "Step voltage 793.9 V, within its 2000 V.", "Reversing (W), ±8 steps, 19 positions."],
  assume: "No neutral insulation: Um 72.5 kV auto-filled.",
  alsoLabel: "Also fits",
  localT: "Runs locally",
  localB: "Your computer or intranet.",
  readT: "Read-only",
  readB: "Never changes your data.",
  examples: [
    "250 MVA 225±8×1.25%/115/23 kV YNa0d11 autotransformer, tapped at the MV line end: pick an OLTC and explain why.",
    "22.5 kV step voltage regulator, max current 700 A, YN line end, range +2×1.82% / -16×1.82%: pick an OLTC.",
    "Explain every part of 3xCM2I-800/126C-10193W and check whether it exists in the catalogue.",
  ],
  serverT: "Intranet server",
  serverB: "For IT: one server, and every agent on the intranet can use it, offline. It can also run selections in bulk, to test that the results stay stable.",
  download: "Download",
  runT: "Run",
  addT: "Connect",
  addB: "In your agent, add an MCP server with this address and token.",
  docs: "Full docs",
  privT: "No data sent",
  privB: "Your data stays with you.",
  edgeT: "Special duties too",
  edges: ["Autotransformer, MV line end", "35 kV shunt reactor", "Dry-type transformer", "35 kV delta line end"],
  cliLink: "CLI (command-line)",
};

const vi: McpGuideCopy = {
  title: "Dùng trong trợ lý AI",
  lead: "Dán một đoạn cấu hình là Claude Code, WorkBuddy hay Codex chọn được mã.",
  copyConfig: "Sao chép cấu hình",
  s1t: "Nhờ trợ lý cài",
  s1b: "Gửi đoạn này cho trợ lý AI: “Cài MCP này giúp tôi.”",
  s2t: "Hỏi",
  s2b: "Gửi thông số như khi chat bình thường. AI trả về mã và lý do.",
  ask: "Chọn giúp bộ OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đổi nấc ở trung tính phía cao áp.",
  replyWhy: "VCV-G, chân không kiểu hỗn hợp, đặt trong thùng:",
  exportLabel: "mã xuất khẩu",
  facts: ["Dòng ở nấc thấp nhất 145,8 A; bộ chuyển nấc định mức 350 A.", "Điện áp bước 793,9 V, trong giới hạn 2000 V.", "Đảo chiều (W), ±8 nấc, 19 vị trí."],
  assume: "Chưa có cách điện trung tính: tự động chọn Um 72,5 kV. Theo đặc tả đặt hàng là chính.",
  alsoLabel: "Cũng dùng được",
  localT: "Chạy cục bộ",
  localB: "Máy hoặc mạng nội bộ.",
  readT: "Chỉ đọc",
  readB: "Không sửa dữ liệu.",
  examples: ["MBA 220 kV 180 MVA, ±8×1,25%, điều áp trung tính, dự án xuất khẩu: chọn OLTC.", "Giải thích mã này: VCMIII-500Y/72.5B-10193W", "35 kV không tải, ±2×2,5%, 5 nấc: chọn bộ chuyển nấc."],
  serverT: "Máy chủ nội bộ",
  serverB: "Dành cho IT: một máy chủ, mọi agent trong mạng nội bộ đều dùng được, không cần Internet. Cũng có thể dùng nó để chạy chọn hàng loạt, kiểm tra kết quả có ổn định không.",
  download: "Tải về",
  runT: "Chạy",
  addT: "Kết nối",
  addB: "Trong agent, thêm máy chủ MCP với địa chỉ và mã này.",
  docs: "Tài liệu đầy đủ",
  privT: "Không gửi dữ liệu",
  privB: "Dữ liệu không ra ngoài.",
  edgeT: "Cả các trường hợp đặc biệt",
  edges: ["MBA tự ngẫu, đầu trung áp", "Kháng bù ngang 35 kV", "MBA khô", "Đầu dây tam giác 35 kV"],
  cliLink: "Bản dòng lệnh",
};

const es: McpGuideCopy = {
  title: "Úselo en su asistente de IA",
  lead: "Pegue una configuración y Claude Code, WorkBuddy o Codex eligen el tipo.",
  copyConfig: "Copiar configuración",
  s1t: "Que el asistente lo instale",
  s1b: "Envíela al asistente: “Instálame este MCP.”",
  s2t: "Preguntar",
  s2b: "Envíe los datos como en cualquier chat. Recibe el tipo y el porqué.",
  ask: "Elija un cambiador bajo carga: 25MVA 110±8x1.25%/10.5kV YNd11, tomas en el neutro de AT.",
  replyWhy: "VCV-G en cuba, al vacío, compuesto:",
  exportLabel: "exportación",
  facts: ["Corriente en la toma más baja 145,8 A; el cambiador es de 350 A.", "Tensión de escalón 793,9 V, dentro de sus 2000 V.", "Inversor (W), ±8 escalones, 19 posiciones."],
  assume: "Sin aislamiento del neutro: se eligió Um 72,5 kV automáticamente. Manda la especificación del pedido.",
  alsoLabel: "También sirve",
  localT: "En local",
  localB: "En su equipo o intranet.",
  readT: "Solo lectura",
  readB: "No cambia sus datos.",
  examples: ["220 kV 180 MVA, ±8×1,25 %, en el neutro, proyecto de exportación: elija un OLTC.", "Explique este tipo: VCMIII-500Y/72.5B-10193W", "35 kV sin carga, ±2×2,5 %, 5 posiciones: elija un conmutador."],
  serverT: "Servidor de intranet",
  serverB: "Para TI: un servidor y todos los agentes de la intranet lo usan, sin internet. También sirve para lanzar selecciones en lote y comprobar que los resultados son estables.",
  download: "Descargar",
  runT: "Ejecutar",
  addT: "Conectar",
  addB: "En su agente, añada un servidor MCP con esta dirección y token.",
  docs: "Documentación completa",
  privT: "Sin envío de datos",
  privB: "Sus datos no salen.",
  edgeT: "También casos especiales",
  edges: ["Autotransformador, extremo de MT", "Reactor en derivación 35 kV", "Transformador seco", "Extremo de línea en triángulo 35 kV"],
  cliLink: "Versión de línea de comandos",
};

const tr: McpGuideCopy = {
  title: "Yapay zekâ asistanınızda kullanın",
  lead: "Bir yapılandırma yapıştırın; Claude Code, WorkBuddy ya da Codex tipi seçer.",
  copyConfig: "Yapılandırmayı kopyala",
  s1t: "Asistan kursun",
  s1b: "Bunu asistana gönderin: “Bu MCP'yi benim için kur.”",
  s2t: "Sorun",
  s2b: "Verileri her sohbette olduğu gibi gönderin. Tipi ve gerekçesini alırsınız.",
  ask: "Bir yük altında kademe değiştirici seç: 25MVA 110±8x1.25%/10.5kV YNd11, kademeler YG nötründe.",
  replyWhy: "VCV-G, tank içi, vakumlu, kompakt:",
  exportLabel: "ihracat",
  facts: ["En düşük kademe akımı 145,8 A; değiştirici 350 A.", "Kademe gerilimi 793,9 V, 2000 V sınırının altında.", "Ters (W), ±8 kademe, 19 konum."],
  assume: "Nötr yalıtımı verilmedi: Um 72,5 kV otomatik seçildi. Sipariş şartnamesi esastır.",
  alsoLabel: "Bu da uyar",
  localT: "Yerelde çalışır",
  localB: "Kendi ağınızda çalışır.",
  readT: "Salt okunur",
  readB: "Veri değiştirmez.",
  examples: ["220 kV 180 MVA, ±8×%1,25, nötr uçta, ihracat projesi: bir OLTC seçin.", "Bu tipi açıklayın: VCMIII-500Y/72.5B-10193W", "35 kV yüksüz, ±2×%2,5, 5 kademe: bir anahtar seçin."],
  serverT: "Kurum içi sunucu",
  serverB: "BT için: tek sunucu, kurum içindeki her agent kullanır, internet gerekmez. Toplu seçim çalıştırıp sonuçların tutarlı olup olmadığını test etmek için de kullanılabilir.",
  download: "İndir",
  runT: "Çalıştırın",
  addT: "Bağlayın",
  addB: "Agent'ta bu adres ve token ile bir MCP sunucusu ekleyin.",
  docs: "Tüm belgeler",
  privT: "Veri gönderilmez",
  privB: "Veriniz dışarı çıkmaz.",
  edgeT: "Özel durumlar da",
  edges: ["Ototransformatör, OG hat ucu", "35 kV şönt reaktör", "Kuru tip transformatör", "35 kV üçgen hat ucu"],
  cliLink: "Komut satırı sürümü",
};

const idn: McpGuideCopy = {
  title: "Pakai di asisten AI Anda",
  lead: "Tempel satu konfigurasi, Claude Code, WorkBuddy atau Codex bisa memilih tipe.",
  copyConfig: "Salin konfigurasi",
  s1t: "Biar asisten memasang",
  s1b: "Kirim ini ke asisten: “Pasangkan MCP ini untuk saya.”",
  s2t: "Bertanya",
  s2b: "Kirim data seperti chat biasa. Anda mendapat tipe dan alasannya.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  replyWhy: "VCV-G di dalam tangki, vakum, tipe compound:",
  exportLabel: "ekspor",
  facts: ["Arus tap terendah 145,8 A; pengubah tap 350 A.", "Tegangan langkah 793,9 V, di bawah batas 2000 V.", "Pembalik (W), ±8 langkah, 19 posisi."],
  assume: "Isolasi netral tidak diberikan: Um 72,5 kV dipilih otomatis. Spesifikasi pesanan yang menentukan.",
  alsoLabel: "Juga cocok",
  localT: "Berjalan lokal",
  localB: "Di komputer atau intranet.",
  readT: "Hanya baca",
  readB: "Tidak mengubah data.",
  examples: ["Trafo 220 kV 180 MVA, ±8×1,25%, ujung netral, proyek ekspor: pilihkan OLTC.", "Jelaskan tipe ini: VCMIII-500Y/72.5B-10193W", "35 kV tanpa beban, ±2×2,5%, 5 posisi: pilihkan sakelar."],
  serverT: "Server intranet",
  serverB: "Untuk TI: satu server, semua agent di intranet bisa memakainya, tanpa internet. Juga bisa dipakai untuk menjalankan pemilihan secara massal, menguji apakah hasilnya stabil.",
  download: "Unduh",
  runT: "Jalankan",
  addT: "Hubungkan",
  addB: "Di agent, tambahkan server MCP dengan alamat dan token ini.",
  docs: "Dokumentasi lengkap",
  privT: "Data tak dikirim",
  privB: "Data Anda tidak keluar.",
  edgeT: "Kasus khusus juga bisa",
  edges: ["Autotrafo, ujung MV", "Reaktor shunt 35 kV", "Trafo kering", "Ujung saluran delta 35 kV"],
  cliLink: "Versi baris perintah",
};
const ALL: Record<Lang, McpGuideCopy> = { zh, en, vi, es, tr, id: idn };

export function mcpGuide(lang: Lang): McpGuideCopy {
  return ALL[lang] ?? en;
}
