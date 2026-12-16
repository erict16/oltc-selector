import type { Lang } from "./i18n";

/** Shared plugin examples and the compatibility section at /plugin/#server. */
export type McpGuideCopy = {
  serverT: string;
  serverB: string;
  download: string;
  runT: string;
  addT: string;
  addB: string;
  docs: string;
  edgeT: string;
  edges: string[];
  cliLink: string;
};
const zh: McpGuideCopy = {
  serverT: "内网部署",
  serverB: "给 IT 管理员：在一台服务器上运行，内网 agent 都能连，无需联网，也可批量跑选型、测试结果稳定性。",
  download: "下载",
  runT: "运行",
  addT: "连接",
  addB: "把这段加进 agent 的配置，地址和口令换成你的。",
  docs: "完整说明",
  edgeT: "特殊工况也能选",
  edges: ["自耦变，中压线端调压", "35kV 并联电抗器", "干式变压器", "35kV 角形线端"],
  cliLink: "CLI 命令行版",
};

const en: McpGuideCopy = {
  serverT: "Intranet server",
  serverB: "For IT: one server, and every agent on the intranet can use it, offline. It can also run selections in bulk, to test that the results stay stable.",
  download: "Download",
  runT: "Run",
  addT: "Connect",
  addB: "In your agent, add an MCP server with this address and token.",
  docs: "Full docs",
  edgeT: "Special duties too",
  edges: ["Autotransformer, MV line end", "35 kV shunt reactor", "Dry-type transformer", "35 kV delta line end"],
  cliLink: "CLI (command-line)",
};

const vi: McpGuideCopy = {
  serverT: "Máy chủ nội bộ",
  serverB: "Dành cho IT: một máy chủ, mọi agent trong mạng nội bộ đều dùng được, không cần Internet. Cũng có thể dùng nó để chạy chọn hàng loạt, kiểm tra kết quả có ổn định không.",
  download: "Tải về",
  runT: "Chạy",
  addT: "Kết nối",
  addB: "Trong agent, thêm máy chủ MCP với địa chỉ và mã này.",
  docs: "Tài liệu đầy đủ",
  edgeT: "Cả các trường hợp đặc biệt",
  edges: ["MBA tự ngẫu, đầu trung áp", "Kháng bù ngang 35 kV", "MBA khô", "Đầu dây tam giác 35 kV"],
  cliLink: "Bản dòng lệnh",
};

const es: McpGuideCopy = {
  serverT: "Servidor de intranet",
  serverB: "Para TI: un servidor y todos los agentes de la intranet lo usan, sin internet. También sirve para lanzar selecciones en lote y comprobar que los resultados son estables.",
  download: "Descargar",
  runT: "Ejecutar",
  addT: "Conectar",
  addB: "En su agente, añada un servidor MCP con esta dirección y token.",
  docs: "Documentación completa",
  edgeT: "También casos especiales",
  edges: ["Autotransformador, extremo de MT", "Reactor en derivación 35 kV", "Transformador seco", "Extremo de línea en triángulo 35 kV"],
  cliLink: "Versión de línea de comandos",
};

const tr: McpGuideCopy = {
  serverT: "Kurum içi sunucu",
  serverB: "BT için: tek sunucu, kurum içindeki her agent kullanır, internet gerekmez. Toplu seçim çalıştırıp sonuçların tutarlı olup olmadığını test etmek için de kullanılabilir.",
  download: "İndir",
  runT: "Çalıştırın",
  addT: "Bağlayın",
  addB: "Agent'ta bu adres ve token ile bir MCP sunucusu ekleyin.",
  docs: "Tüm belgeler",
  edgeT: "Özel durumlar da",
  edges: ["Ototransformatör, OG hat ucu", "35 kV şönt reaktör", "Kuru tip transformatör", "35 kV üçgen hat ucu"],
  cliLink: "Komut satırı sürümü",
};

const idn: McpGuideCopy = {
  serverT: "Server intranet",
  serverB: "Untuk TI: satu server, semua agent di intranet bisa memakainya, tanpa internet. Juga bisa dipakai untuk menjalankan pemilihan secara massal, menguji apakah hasilnya stabil.",
  download: "Unduh",
  runT: "Jalankan",
  addT: "Hubungkan",
  addB: "Di agent, tambahkan server MCP dengan alamat dan token ini.",
  docs: "Dokumentasi lengkap",
  edgeT: "Kasus khusus juga bisa",
  edges: ["Autotrafo, ujung MV", "Reaktor shunt 35 kV", "Trafo kering", "Ujung saluran delta 35 kV"],
  cliLink: "Versi baris perintah",
};

const ALL: Record<Lang, McpGuideCopy> = { zh, en, vi, es, tr, id: idn };
export function mcpGuide(lang: Lang): McpGuideCopy {
  return ALL[lang] ?? en;
}
