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
  safeT: string;
  offlineT: string;
  offlineB: string;
  namingT: string;
  namingB: string;
  updateT: string;
  updateB: string;
  docs: string;
};

const zh: DshGuideCopy = {
  tab: "DSH 插件",
  title: "DeepSeek Harness 插件",
  lead: "AI 选好型号，在右侧面板查看参数和接线图，也能直接修改。离线可用，不含价格。",
  shotAlt: "DeepSeek Harness 右侧面板里的选型网页",
  copyName: "复制插件名",
  s1t: "添加插件",
  s1b: "在 DeepSeek Harness 的插件页，按名称添加这个插件。",
  fWhere: "位置",
  fWhereV: "插件 › 添加插件",
  fName: "名称",
  fThen: "最后",
  fThenV: "立即启用",
  zipB: "电脑不能联网时，解压安装包，再从本地目录添加。",
  zipLink: "下载离线安装包",
  s2t: "提问",
  s2b: "直接发变压器参数。AI 选好型号，右侧面板会自己打开；在对话里改参数，面板也跟着变。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  openPanel: "在面板打开",
  s3t: "在面板里修改",
  s3b: "改好参数后点「发回对话」，AI 会读取面板，告诉你新型号。",
  change: "容量改为 63 MVA 后，通过电流 367 A，换用 600 A 的开关。",
  safeT: "放心使用",
  offlineT: "离线可用",
  offlineB: "选型程序和网页都在插件里，不联网也能用，参数不会发到外部。",
  namingT: "国内型号",
  namingB: "国内型号在前（VCM、VCV-G、CHVT），出口型号写在括号里，不用另外问。",
  updateT: "一键更新",
  updateB: "在插件页刷新，就能看到并安装新版本。",
  docs: "完整说明",
};

const en: DshGuideCopy = {
  tab: "DSH plugin",
  title: "DeepSeek Harness plugin",
  lead: "The agent picks the type. Check and change it in the side panel. Works offline.",
  shotAlt: "The selector's web page in the DeepSeek Harness side panel",
  copyName: "Copy plugin name",
  s1t: "Add the plugin",
  s1b: "On the Plugins page of DeepSeek Harness, add this plugin by name.",
  fWhere: "Where",
  fWhereV: "Plugins › Add plugin",
  fName: "Name",
  fThen: "Then",
  fThenV: "Enable now",
  zipB: "No internet on that computer? Unzip the package and add the folder.",
  zipLink: "Download offline package",
  s2t: "Ask",
  s2b: "Send the transformer data. When the type comes back the panel opens by itself, and it follows as you change things in the chat.",
  ask: "Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.",
  openPanel: "Open in panel",
  s3t: "Change it in the panel",
  s3b: "Change what you need, then press Send to chat. The agent reads the panel.",
  change: "At 63 MVA the through current is 367 A, so it moves up to the 600 A size.",
  safeT: "Safe to use",
  offlineT: "Works offline",
  offlineB: "The selector and the page are inside the plugin. Nothing is sent out.",
  namingT: "Domestic type names",
  namingB: "The domestic name first (VCM, VCV-G, CHVT), with the export name in brackets.",
  updateT: "One-click updates",
  updateB: "Refresh the Plugins page to see a new version, then update it there.",
  docs: "Full guide",
};

const vi: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent chọn kiểu, bạn xem và sửa ngay ở bảng bên cạnh. Không cần mạng.",
  shotAlt: "Trang chọn kiểu trong bảng bên của DeepSeek Harness",
  copyName: "Sao chép tên",
  s1t: "Thêm plugin",
  s1b: "Trên trang Plugins của DeepSeek Harness, thêm plugin này theo tên.",
  fWhere: "Vị trí",
  fWhereV: "Plugins › Add plugin",
  fName: "Tên",
  fThen: "Sau đó",
  fThenV: "Enable now",
  zipB: "Máy không có Internet? Giải nén gói rồi thêm thư mục.",
  zipLink: "Tải gói ngoại tuyến",
  s2t: "Hỏi",
  s2b: "Gửi thông số máy biến áp. Khi có kiểu, bảng tự mở và thay đổi theo những gì bạn sửa trong chat.",
  ask: "Chọn giúp tôi OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đặt ở trung tính phía cao áp.",
  openPanel: "Open in panel",
  s3t: "Sửa trong bảng",
  s3b: "Sửa thông số cần thiết rồi bấm Send to chat. Agent sẽ đọc bảng.",
  change: "Ở 63 MVA, dòng qua là 367 A nên chuyển lên cỡ 600 A.",
  safeT: "Dùng yên tâm",
  offlineT: "Không cần mạng",
  offlineB: "Bộ chọn và trang web nằm trong plugin. Không gửi dữ liệu ra ngoài.",
  namingT: "Tên kiểu trong nước",
  namingB: "Tên trong nước đứng trước (VCM, VCV-G, CHVT), tên xuất khẩu trong ngoặc.",
  updateT: "Cập nhật một chạm",
  updateB: "Làm mới trang Plugins để thấy bản mới, rồi cập nhật ngay tại đó.",
  docs: "Hướng dẫn đầy đủ",
};

const es: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin para DeepSeek Harness",
  lead: "El agente elige el tipo y usted lo revisa en el panel lateral. Sin red.",
  shotAlt: "La página del selector en el panel lateral de DeepSeek Harness",
  copyName: "Copiar nombre",
  s1t: "Añadir el plugin",
  s1b: "En la página de plugins de DeepSeek Harness, añádalo por su nombre.",
  fWhere: "Dónde",
  fWhereV: "Plugins › Add plugin",
  fName: "Nombre",
  fThen: "Después",
  fThenV: "Enable now",
  zipB: "¿Sin internet en ese equipo? Descomprima el paquete y añada la carpeta.",
  zipLink: "Descargar paquete sin conexión",
  s2t: "Pregunte",
  s2b: "Envíe los datos del transformador. Con el tipo, el panel se abre solo y sigue lo que cambie en el chat.",
  ask: "Elija un OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, en el neutro de AT.",
  openPanel: "Abrir en el panel",
  s3t: "Cámbielo en el panel",
  s3b: "Cambie lo que necesite y pulse Enviar al chat. El agente lee el panel.",
  change: "Con 63 MVA la corriente de paso es 367 A, así que sube al tamaño de 600 A.",
  safeT: "Seguro de usar",
  offlineT: "Funciona sin red",
  offlineB: "El selector y la página van dentro del plugin. No se envía nada fuera.",
  namingT: "Nombres nacionales",
  namingB: "Primero el nombre nacional (VCM, VCV-G, CHVT) y entre paréntesis el de exportación.",
  updateT: "Actualizar con un clic",
  updateB: "Recargue la página de plugins para ver la versión nueva e instálela allí.",
  docs: "Guía completa",
};

const tr: DshGuideCopy = {
  tab: "DSH eklentisi",
  title: "DeepSeek Harness eklentisi",
  lead: "Agent tipi seçer, siz yan panelde görüp değiştirirsiniz. Ağ gerekmez.",
  shotAlt: "DeepSeek Harness yan panelinde seçici sayfası",
  copyName: "Adı kopyala",
  s1t: "Eklentiyi ekleyin",
  s1b: "DeepSeek Harness eklenti sayfasında bu eklentiyi adıyla ekleyin.",
  fWhere: "Yer",
  fWhereV: "Plugins › Add plugin",
  fName: "Ad",
  fThen: "Sonra",
  fThenV: "Enable now",
  zipB: "O bilgisayarda internet yok mu? Paketi açıp klasörü ekleyin.",
  zipLink: "Çevrimdışı paketi indir",
  s2t: "Sorun",
  s2b: "Transformatör bilgilerini gönderin. Tip gelince panel kendiliğinden açılır ve sohbette değiştirdiklerinizi izler.",
  ask: "Bir OLTC seç: 25MVA 110±8x1.25%/10.5kV YNd11, YG nötründe.",
  openPanel: "Open in panel",
  s3t: "Panelde değiştirin",
  s3b: "Gerekeni değiştirip Send to chat'e basın. Agent paneli okur.",
  change: "63 MVA'da geçiş akımı 367 A, bu yüzden 600 A boyutuna çıkar.",
  safeT: "Gönül rahatlığıyla",
  offlineT: "Ağ gerekmez",
  offlineB: "Seçici ve sayfa eklentinin içinde. Dışarıya hiçbir şey gönderilmez.",
  namingT: "Yerli tip adları",
  namingB: "Önce yerli ad (VCM, VCV-G, CHVT), parantez içinde ihracat adı.",
  updateT: "Tek tıkla güncelleme",
  updateB: "Yeni sürümü görmek için eklenti sayfasını yenileyin, oradan güncelleyin.",
  docs: "Tam kılavuz",
};

const id: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent memilih tipe; Anda memeriksa dan mengubahnya di panel samping.",
  shotAlt: "Halaman pemilih di panel samping DeepSeek Harness",
  copyName: "Salin nama",
  s1t: "Tambahkan plugin",
  s1b: "Di halaman plugin DeepSeek Harness, tambahkan plugin ini dengan namanya.",
  fWhere: "Lokasi",
  fWhereV: "Plugins › Add plugin",
  fName: "Nama",
  fThen: "Lalu",
  fThenV: "Enable now",
  zipB: "Komputer tanpa internet? Ekstrak paket lalu tambahkan foldernya.",
  zipLink: "Unduh paket offline",
  s2t: "Tanyakan",
  s2b: "Kirim data trafo. Setelah tipe keluar, panel terbuka sendiri dan mengikuti perubahan Anda di chat.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  openPanel: "Open in panel",
  s3t: "Ubah di panel",
  s3b: "Ubah yang perlu, lalu tekan Send to chat. Agent membaca panelnya.",
  change: "Pada 63 MVA arus lewatnya 367 A, jadi naik ke ukuran 600 A.",
  safeT: "Aman dipakai",
  offlineT: "Tanpa jaringan",
  offlineB: "Pemilih dan halamannya ada di dalam plugin. Tidak ada data yang dikirim keluar.",
  namingT: "Nama tipe domestik",
  namingB: "Nama domestik lebih dulu (VCM, VCV-G, CHVT), nama ekspor di dalam kurung.",
  updateT: "Perbarui sekali klik",
  updateB: "Segarkan halaman plugin untuk melihat versi baru, lalu perbarui di sana.",
  docs: "Panduan lengkap",
};
const COPY: Record<Lang, DshGuideCopy> = { zh, en, vi, es, tr, id };

export function dshGuide(lang: Lang): DshGuideCopy {
  return COPY[lang] ?? en;
}
