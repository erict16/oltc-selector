import type { Lang } from "./i18n";

/** Copy of the DeepSeek Harness plugin page (`/dsh/`, #113). Copy / copied
 *  and the engineering caution come from the CLI page (`lib/i18nAgents.ts`).
 *  The button names in vi / tr / id are the plugin's English ones: DeepSeek
 *  Harness shows those languages in English. Step lines stay on one line
 *  (2026-12-11 Eric). Installed by name from npm, so DeepSeek Harness itself
 *  offers updates; the zip is for a computer with no internet. */
export type DshGuideCopy = {
  /** The header tab. */
  tab: string;
  title: string;
  lead: string;
  shotAlt: string;
  copyName: string;
  /** The sentence the top button copies for an AI agent (2026-12-13 Eric). */
  installAsk: string;
  s1t: string;
  s1b: string;
  fWhere: string;
  fWhereV: string;
  fName: string;
  fThen: string;
  fThenV: string;
  zipB: string;
  zipLink: string;
  s2t: string;
  s2b: string;
  ask: string;
  openPanel: string;
  s3t: string;
  s3b: string;
  change: string;
  /** The same selector as a plugin for other agents (2026-12-13). */
  plugT: string;
  safeT: string;
  offlineT: string;
  offlineB: string;
  privT: string;
  privB: string;
  readT: string;
  readB: string;
  docs: string;
};

const zh: DshGuideCopy = {
  tab: "DSH 插件",
  title: "DeepSeek Harness 插件",
  lead: "AI 选好型号，在右侧面板查看参数和接线图，也能直接修改。离线可用。",
  shotAlt: "DeepSeek Harness 右侧面板里的选型网页",
  copyName: "复制安装指令",
  installAsk: "帮我安装 OLTC 选型插件。代码在 https://github.com/erict16/oltc-selector ，插件目录是 plugins/oltc-selector（MCP 加选型技能）。请用你所在工具的插件命令安装：Claude Code 用 claude plugin marketplace add erict16/oltc-selector，再 claude plugin install oltc-selector@oltc-selector；Codex 用 codex plugin marketplace add erict16/oltc-selector，再 codex plugin add oltc-selector@oltc-selector；Antigravity 先 git clone https://github.com/erict16/oltc-selector，再 agy plugin install oltc-selector/plugins/oltc-selector；WorkBuddy 或其他工具：把这个仓库加为插件市场，再安装 oltc-selector。如果你是 DeepSeek Harness，就告诉我在「插件 › 添加插件」里填 oltc-selector-dsh，点「安装」，再点「立即启用」。装好后告诉我。",
  s1t: "添加插件",
  s1b: "在 DeepSeek Harness 的插件页，按名称添加这个插件。",
  fWhere: "位置",
  fWhereV: "插件 › 添加插件",
  fName: "名称",
  fThen: "最后",
  fThenV: "点「安装」，再点「立即启用」",
  zipB: "电脑不能联网时，解压安装包，再从本地目录添加。",
  zipLink: "下载离线安装包",
  s2t: "提问",
  s2b: "直接发变压器参数。AI 选好型号，右侧面板会自己打开；在对话里改参数，面板也跟着变。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  openPanel: "在面板打开",
  s3t: "在面板里修改",
  s3b: "改好参数后点「发回对话」，AI 会读取面板，告诉你新型号。",
  change: "容量改为 63 MVA 后，通过电流 367 A，换用 600 A 的开关。",
  plugT: "也能装进 Claude Code、Codex、WorkBuddy 和 Antigravity",
  safeT: "特点",
  offlineT: "离线可用",
  offlineB: "不联网也能用。",
  privT: "不传数据",
  privB: "工况参数不发到外部。",
  readT: "只读不写",
  readB: "只计算，不改数据。",
  docs: "完整说明",
};

const en: DshGuideCopy = {
  tab: "DSH plugin",
  title: "DeepSeek Harness plugin",
  lead: "The agent picks the type. Check and change it in the side panel. Works offline.",
  shotAlt: "The selector's web page in the DeepSeek Harness side panel",
  copyName: "Copy install prompt",
  installAsk: "Install the OLTC Selector plugin for me. It is in https://github.com/erict16/oltc-selector, folder plugins/oltc-selector (an MCP server plus a selection skill). Use your own plugin commands: Claude Code: claude plugin marketplace add erict16/oltc-selector, then claude plugin install oltc-selector@oltc-selector. Codex: codex plugin marketplace add erict16/oltc-selector, then codex plugin add oltc-selector@oltc-selector. Antigravity: git clone https://github.com/erict16/oltc-selector, then agy plugin install oltc-selector/plugins/oltc-selector. WorkBuddy or another tool: add that repository as a plugin marketplace and install oltc-selector. If you are DeepSeek Harness, tell me to enter oltc-selector-dsh under Plugins › Add plugin, click Install, then Enable now. Tell me when it is done.",
  s1t: "Add the plugin",
  s1b: "On the Plugins page of DeepSeek Harness, add this plugin by name.",
  fWhere: "Where",
  fWhereV: "Plugins › Add plugin",
  fName: "Name",
  fThen: "Then",
  fThenV: "Install, then Enable now",
  zipB: "No internet on that computer? Unzip the package and add the folder.",
  zipLink: "Download offline package",
  s2t: "Ask",
  s2b: "Send the transformer data. When the type comes back the panel opens by itself, and it follows as you change things in the chat.",
  ask: "Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.",
  openPanel: "Open in panel",
  s3t: "Change it in the panel",
  s3b: "Change what you need, then press Send to chat. The agent reads the panel.",
  change: "At 63 MVA the through current is 367 A, so it moves up to the 600 A size.",
  plugT: "Also for Claude Code, Codex, WorkBuddy and Antigravity",
  safeT: "Features",
  offlineT: "Works offline",
  offlineB: "No internet needed.",
  privT: "No data sent",
  privB: "Your data stays with you.",
  readT: "Read-only",
  readB: "Never changes your data.",
  docs: "Full guide",
};

const vi: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent chọn kiểu, bạn xem và sửa ngay ở bảng bên cạnh. Không cần mạng.",
  shotAlt: "Trang chọn kiểu trong bảng bên của DeepSeek Harness",
  copyName: "Sao chép lời nhắn cài đặt",
  installAsk: "Install the OLTC Selector plugin for me. It is in https://github.com/erict16/oltc-selector, folder plugins/oltc-selector (an MCP server plus a selection skill). Use your own plugin commands: Claude Code: claude plugin marketplace add erict16/oltc-selector, then claude plugin install oltc-selector@oltc-selector. Codex: codex plugin marketplace add erict16/oltc-selector, then codex plugin add oltc-selector@oltc-selector. Antigravity: git clone https://github.com/erict16/oltc-selector, then agy plugin install oltc-selector/plugins/oltc-selector. WorkBuddy or another tool: add that repository as a plugin marketplace and install oltc-selector. If you are DeepSeek Harness, tell me to enter oltc-selector-dsh under Plugins › Add plugin, click Install, then Enable now. Tell me when it is done.",
  s1t: "Thêm plugin",
  s1b: "Trên trang Plugins của DeepSeek Harness, thêm plugin này theo tên.",
  fWhere: "Vị trí",
  fWhereV: "Plugins › Add plugin",
  fName: "Tên",
  fThen: "Sau đó",
  fThenV: "Install, then Enable now",
  zipB: "Máy không có Internet? Giải nén gói rồi thêm thư mục.",
  zipLink: "Tải gói ngoại tuyến",
  s2t: "Hỏi",
  s2b: "Gửi thông số máy biến áp. Khi có kiểu, bảng tự mở và thay đổi theo những gì bạn sửa trong chat.",
  ask: "Chọn giúp tôi OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đặt ở trung tính phía cao áp.",
  openPanel: "Open in panel",
  s3t: "Sửa trong bảng",
  s3b: "Sửa thông số cần thiết rồi bấm Send to chat. Agent sẽ đọc bảng.",
  change: "Ở 63 MVA, dòng qua là 367 A nên chuyển lên cỡ 600 A.",
  plugT: "Cũng có cho Claude Code, Codex, WorkBuddy và Antigravity",
  safeT: "Đặc điểm",
  offlineT: "Không cần mạng",
  offlineB: "Không cần Internet.",
  privT: "Không gửi dữ liệu",
  privB: "Dữ liệu không ra ngoài.",
  readT: "Chỉ đọc",
  readB: "Không sửa dữ liệu.",
  docs: "Hướng dẫn đầy đủ",
};

const es: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin para DeepSeek Harness",
  lead: "El agente elige el tipo y usted lo revisa en el panel lateral. Sin red.",
  shotAlt: "La página del selector en el panel lateral de DeepSeek Harness",
  copyName: "Copiar instrucción de instalación",
  installAsk: "Install the OLTC Selector plugin for me. It is in https://github.com/erict16/oltc-selector, folder plugins/oltc-selector (an MCP server plus a selection skill). Use your own plugin commands: Claude Code: claude plugin marketplace add erict16/oltc-selector, then claude plugin install oltc-selector@oltc-selector. Codex: codex plugin marketplace add erict16/oltc-selector, then codex plugin add oltc-selector@oltc-selector. Antigravity: git clone https://github.com/erict16/oltc-selector, then agy plugin install oltc-selector/plugins/oltc-selector. WorkBuddy or another tool: add that repository as a plugin marketplace and install oltc-selector. If you are DeepSeek Harness, tell me to enter oltc-selector-dsh under Plugins › Add plugin, click Install, then Enable now. Tell me when it is done.",
  s1t: "Añadir el plugin",
  s1b: "En la página de plugins de DeepSeek Harness, añádalo por su nombre.",
  fWhere: "Dónde",
  fWhereV: "Plugins › Add plugin",
  fName: "Nombre",
  fThen: "Después",
  fThenV: "Install, then Enable now",
  zipB: "¿Sin internet en ese equipo? Descomprima el paquete y añada la carpeta.",
  zipLink: "Descargar paquete sin conexión",
  s2t: "Pregunte",
  s2b: "Envíe los datos del transformador. Con el tipo, el panel se abre solo y sigue lo que cambie en el chat.",
  ask: "Elija un OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, en el neutro de AT.",
  openPanel: "Abrir en el panel",
  s3t: "Cámbielo en el panel",
  s3b: "Cambie lo que necesite y pulse Enviar al chat. El agente lee el panel.",
  change: "Con 63 MVA la corriente de paso es 367 A, así que sube al tamaño de 600 A.",
  plugT: "También para Claude Code, Codex, WorkBuddy y Antigravity",
  safeT: "Características",
  offlineT: "Funciona sin red",
  offlineB: "No necesita internet.",
  privT: "Sin envío de datos",
  privB: "Sus datos no salen.",
  readT: "Solo lectura",
  readB: "No cambia sus datos.",
  docs: "Guía completa",
};

const tr: DshGuideCopy = {
  tab: "DSH eklentisi",
  title: "DeepSeek Harness eklentisi",
  lead: "Agent tipi seçer, siz yan panelde görüp değiştirirsiniz. Ağ gerekmez.",
  shotAlt: "DeepSeek Harness yan panelinde seçici sayfası",
  copyName: "Kurulum istemini kopyala",
  installAsk: "Install the OLTC Selector plugin for me. It is in https://github.com/erict16/oltc-selector, folder plugins/oltc-selector (an MCP server plus a selection skill). Use your own plugin commands: Claude Code: claude plugin marketplace add erict16/oltc-selector, then claude plugin install oltc-selector@oltc-selector. Codex: codex plugin marketplace add erict16/oltc-selector, then codex plugin add oltc-selector@oltc-selector. Antigravity: git clone https://github.com/erict16/oltc-selector, then agy plugin install oltc-selector/plugins/oltc-selector. WorkBuddy or another tool: add that repository as a plugin marketplace and install oltc-selector. If you are DeepSeek Harness, tell me to enter oltc-selector-dsh under Plugins › Add plugin, click Install, then Enable now. Tell me when it is done.",
  s1t: "Eklentiyi ekleyin",
  s1b: "DeepSeek Harness eklenti sayfasında bu eklentiyi adıyla ekleyin.",
  fWhere: "Yer",
  fWhereV: "Plugins › Add plugin",
  fName: "Ad",
  fThen: "Sonra",
  fThenV: "Install, then Enable now",
  zipB: "O bilgisayarda internet yok mu? Paketi açıp klasörü ekleyin.",
  zipLink: "Çevrimdışı paketi indir",
  s2t: "Sorun",
  s2b: "Transformatör bilgilerini gönderin. Tip gelince panel kendiliğinden açılır ve sohbette değiştirdiklerinizi izler.",
  ask: "Bir OLTC seç: 25MVA 110±8x1.25%/10.5kV YNd11, YG nötründe.",
  openPanel: "Open in panel",
  s3t: "Panelde değiştirin",
  s3b: "Gerekeni değiştirip Send to chat'e basın. Agent paneli okur.",
  change: "63 MVA'da geçiş akımı 367 A, bu yüzden 600 A boyutuna çıkar.",
  plugT: "Claude Code, Codex, WorkBuddy ve Antigravity için de",
  safeT: "Özellikler",
  offlineT: "Ağ gerekmez",
  offlineB: "İnternet gerekmez.",
  privT: "Veri gönderilmez",
  privB: "Veriniz dışarı çıkmaz.",
  readT: "Salt okunur",
  readB: "Veri değiştirmez.",
  docs: "Tam kılavuz",
};

const id: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent memilih tipe; Anda memeriksa dan mengubahnya di panel samping.",
  shotAlt: "Halaman pemilih di panel samping DeepSeek Harness",
  copyName: "Salin perintah pemasangan",
  installAsk: "Install the OLTC Selector plugin for me. It is in https://github.com/erict16/oltc-selector, folder plugins/oltc-selector (an MCP server plus a selection skill). Use your own plugin commands: Claude Code: claude plugin marketplace add erict16/oltc-selector, then claude plugin install oltc-selector@oltc-selector. Codex: codex plugin marketplace add erict16/oltc-selector, then codex plugin add oltc-selector@oltc-selector. Antigravity: git clone https://github.com/erict16/oltc-selector, then agy plugin install oltc-selector/plugins/oltc-selector. WorkBuddy or another tool: add that repository as a plugin marketplace and install oltc-selector. If you are DeepSeek Harness, tell me to enter oltc-selector-dsh under Plugins › Add plugin, click Install, then Enable now. Tell me when it is done.",
  s1t: "Tambahkan plugin",
  s1b: "Di halaman plugin DeepSeek Harness, tambahkan plugin ini dengan namanya.",
  fWhere: "Lokasi",
  fWhereV: "Plugins › Add plugin",
  fName: "Nama",
  fThen: "Lalu",
  fThenV: "Install, then Enable now",
  zipB: "Komputer tanpa internet? Ekstrak paket lalu tambahkan foldernya.",
  zipLink: "Unduh paket offline",
  s2t: "Tanyakan",
  s2b: "Kirim data trafo. Setelah tipe keluar, panel terbuka sendiri dan mengikuti perubahan Anda di chat.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  openPanel: "Open in panel",
  s3t: "Ubah di panel",
  s3b: "Ubah yang perlu, lalu tekan Send to chat. Agent membaca panelnya.",
  change: "Pada 63 MVA arus lewatnya 367 A, jadi naik ke ukuran 600 A.",
  plugT: "Juga untuk Claude Code, Codex, WorkBuddy, dan Antigravity",
  safeT: "Fitur",
  offlineT: "Tanpa jaringan",
  offlineB: "Tanpa internet.",
  privT: "Data tak dikirim",
  privB: "Data Anda tidak keluar.",
  readT: "Hanya baca",
  readB: "Tidak mengubah data.",
  docs: "Panduan lengkap",
};
const COPY: Record<Lang, DshGuideCopy> = { zh, en, vi, es, tr, id };

export function dshGuide(lang: Lang): DshGuideCopy {
  return COPY[lang] ?? en;
}
