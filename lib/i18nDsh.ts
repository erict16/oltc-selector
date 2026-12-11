import type { Lang } from "./i18n";

/** Copy of the DeepSeek Harness plugin page (`/dsh/`, #113). Copy / copied
 *  and the engineering caution come from the CLI page (`lib/i18nAgents.ts`).
 *  The button names in vi / tr / id are the plugin's English ones: DeepSeek
 *  Harness shows those languages in English. Step lines stay on one line
 *  (2026-12-11 Eric). */
export type DshGuideCopy = {
  /** The header tab. */
  tab: string;
  title: string;
  lead: string;
  shotAlt: string;
  s1t: string;
  s1b: string;
  download: string;
  releases: string;
  s2t: string;
  s2b: string;
  fWhere: string;
  fWhereV: string;
  fPath: string;
  fThen: string;
  fThenV: string;
  pnpmNote: string;
  s3t: string;
  s3b: string;
  ask: string;
  openPanel: string;
  s4t: string;
  s4b: string;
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
  s1t: "下载",
  s1b: "解压到一个固定的文件夹。插件从这里运行，装好后不要移动或删除。",
  download: "下载",
  releases: "全部版本",
  s2t: "添加插件",
  s2b: "打开 DeepSeek Harness 的「插件」页，从本地目录添加解压后的文件夹。",
  fWhere: "位置",
  fWhereV: "插件 › 添加插件",
  fPath: "目录",
  fThen: "最后",
  fThenV: "立即启用",
  pnpmNote: "如果提示 ERR_PNPM_ADDING_TO_ROOT，请把 pnpm 升级到 10 或以上，再添加一次。",
  s3t: "提问",
  s3b: "直接发变压器参数。AI 给出型号后，点「在面板打开」。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  openPanel: "在面板打开",
  s4t: "在面板里修改",
  s4b: "改好参数后点「发回对话」，AI 会读取面板，告诉你新型号。",
  change: "容量改为 63 MVA 后，通过电流 367 A，换用 600 A 的开关。",
  safeT: "放心使用",
  offlineT: "离线可用",
  offlineB: "选型程序和网页都在插件里，不联网也能用，参数不会发到外部。",
  namingT: "国内型号",
  namingB: "默认给国内型号（VCM、VCV-G、CHVT），出口项目说一声即可。",
  updateT: "新版本提醒",
  updateB: "每天检查一次 GitHub，有新版本时提醒，不会自动更新。",
  docs: "完整说明",
};

const en: DshGuideCopy = {
  tab: "DSH plugin",
  title: "DeepSeek Harness plugin",
  lead: "The agent picks the type. Check and change it in the side panel. Works offline.",
  shotAlt: "The selector's web page in the DeepSeek Harness side panel",
  s1t: "Download",
  s1b: "Unzip it to a folder that stays put. The plugin runs from there.",
  download: "Download",
  releases: "All releases",
  s2t: "Add the plugin",
  s2b: "Open Plugins in DeepSeek Harness and add the unzipped folder.",
  fWhere: "Where",
  fWhereV: "Plugins › Add plugin",
  fPath: "Directory",
  fThen: "Then",
  fThenV: "Enable now",
  pnpmNote: "If you see ERR_PNPM_ADDING_TO_ROOT, update pnpm to 10 or later and add it again.",
  s3t: "Ask",
  s3b: "Send the transformer data. When the type comes back, press Open in panel.",
  ask: "Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.",
  openPanel: "Open in panel",
  s4t: "Change it in the panel",
  s4b: "Change what you need, then press Send to chat. The agent reads the panel.",
  change: "At 63 MVA the through current is 367 A, so it moves up to the 600 A size.",
  safeT: "Safe to use",
  offlineT: "Works offline",
  offlineB: "The selector and the page are inside the plugin. Nothing is sent out.",
  namingT: "Domestic type names",
  namingB: "Domestic names by default (VCM, VCV-G, CHVT). Ask for export names when you need them.",
  updateT: "Update notice",
  updateB: "Checks GitHub once a day and tells you when a new version is out. It never updates itself.",
  docs: "Full guide",
};

const vi: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent chọn kiểu, bạn xem và sửa ngay ở bảng bên cạnh. Không cần mạng.",
  shotAlt: "Trang chọn kiểu trong bảng bên của DeepSeek Harness",
  s1t: "Tải về",
  s1b: "Giải nén vào một thư mục cố định. Plugin chạy từ thư mục đó.",
  download: "Tải về",
  releases: "Tất cả phiên bản",
  s2t: "Thêm plugin",
  s2b: "Mở Plugins trong DeepSeek Harness và thêm thư mục vừa giải nén.",
  fWhere: "Vị trí",
  fWhereV: "Plugins › Add plugin",
  fPath: "Thư mục",
  fThen: "Sau đó",
  fThenV: "Enable now",
  pnpmNote: "Nếu thấy ERR_PNPM_ADDING_TO_ROOT, nâng pnpm lên 10 trở lên rồi thêm lại.",
  s3t: "Hỏi",
  s3b: "Gửi thông số máy biến áp. Khi có kiểu, bấm Open in panel.",
  ask: "Chọn giúp tôi OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đặt ở trung tính phía cao áp.",
  openPanel: "Open in panel",
  s4t: "Sửa trong bảng",
  s4b: "Sửa thông số cần thiết rồi bấm Send to chat. Agent sẽ đọc bảng.",
  change: "Ở 63 MVA, dòng qua là 367 A nên chuyển lên cỡ 600 A.",
  safeT: "Dùng yên tâm",
  offlineT: "Không cần mạng",
  offlineB: "Bộ chọn và trang web nằm trong plugin. Không gửi dữ liệu ra ngoài.",
  namingT: "Tên kiểu trong nước",
  namingB: "Mặc định dùng tên trong nước (VCM, VCV-G, CHVT). Cần tên xuất khẩu thì nói với agent.",
  updateT: "Báo bản mới",
  updateB: "Mỗi ngày kiểm tra GitHub một lần và báo khi có bản mới, không tự cập nhật.",
  docs: "Hướng dẫn đầy đủ",
};

const es: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin para DeepSeek Harness",
  lead: "El agente elige el tipo y usted lo revisa en el panel lateral. Sin red.",
  shotAlt: "La página del selector en el panel lateral de DeepSeek Harness",
  s1t: "Descargar",
  s1b: "Descomprímalo en una carpeta fija. El plugin se ejecuta desde ahí.",
  download: "Descargar",
  releases: "Todas las versiones",
  s2t: "Añadir el plugin",
  s2b: "En DeepSeek Harness, abra Plugins y añada la carpeta descomprimida.",
  fWhere: "Dónde",
  fWhereV: "Plugins › Add plugin",
  fPath: "Directorio",
  fThen: "Después",
  fThenV: "Enable now",
  pnpmNote: "Si aparece ERR_PNPM_ADDING_TO_ROOT, actualice pnpm a la 10 o posterior y vuelva a añadirlo.",
  s3t: "Pregunte",
  s3b: "Envíe los datos del transformador. Con el tipo, pulse Abrir en el panel.",
  ask: "Elija un OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, en el neutro de AT.",
  openPanel: "Abrir en el panel",
  s4t: "Cámbielo en el panel",
  s4b: "Cambie lo que necesite y pulse Enviar al chat. El agente lee el panel.",
  change: "Con 63 MVA la corriente de paso es 367 A, así que sube al tamaño de 600 A.",
  safeT: "Seguro de usar",
  offlineT: "Funciona sin red",
  offlineB: "El selector y la página van dentro del plugin. No se envía nada fuera.",
  namingT: "Nombres nacionales",
  namingB: "Por defecto, nombres nacionales (VCM, VCV-G, CHVT). Pida los de exportación si los necesita.",
  updateT: "Aviso de versión nueva",
  updateB: "Mira en GitHub una vez al día y avisa si hay versión nueva; nunca se actualiza solo.",
  docs: "Guía completa",
};

const tr: DshGuideCopy = {
  tab: "DSH eklentisi",
  title: "DeepSeek Harness eklentisi",
  lead: "Agent tipi seçer, siz yan panelde görüp değiştirirsiniz. Ağ gerekmez.",
  shotAlt: "DeepSeek Harness yan panelinde seçici sayfası",
  s1t: "İndir",
  s1b: "Sabit bir klasöre açın. Eklenti bu klasörden çalışır.",
  download: "İndir",
  releases: "Tüm sürümler",
  s2t: "Eklentiyi ekleyin",
  s2b: "DeepSeek Harness'ta Plugins'i açın ve açtığınız klasörü ekleyin.",
  fWhere: "Yer",
  fWhereV: "Plugins › Add plugin",
  fPath: "Klasör",
  fThen: "Sonra",
  fThenV: "Enable now",
  pnpmNote: "ERR_PNPM_ADDING_TO_ROOT görürseniz pnpm'i 10 veya üstüne güncelleyip yeniden ekleyin.",
  s3t: "Sorun",
  s3b: "Transformatör bilgilerini gönderin. Tip gelince Open in panel'e basın.",
  ask: "Bir OLTC seç: 25MVA 110±8x1.25%/10.5kV YNd11, YG nötründe.",
  openPanel: "Open in panel",
  s4t: "Panelde değiştirin",
  s4b: "Gerekeni değiştirip Send to chat'e basın. Agent paneli okur.",
  change: "63 MVA'da geçiş akımı 367 A, bu yüzden 600 A boyutuna çıkar.",
  safeT: "Gönül rahatlığıyla",
  offlineT: "Ağ gerekmez",
  offlineB: "Seçici ve sayfa eklentinin içinde. Dışarıya hiçbir şey gönderilmez.",
  namingT: "Yerli tip adları",
  namingB: "Varsayılan yerli adlardır (VCM, VCV-G, CHVT). İhracat adı gerekirse agent'a söyleyin.",
  updateT: "Yeni sürüm bildirimi",
  updateB: "Günde bir kez GitHub'a bakar, yeni sürüm varsa haber verir; kendini güncellemez.",
  docs: "Tam kılavuz",
};

const id: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Plugin DeepSeek Harness",
  lead: "Agent memilih tipe; Anda memeriksa dan mengubahnya di panel samping.",
  shotAlt: "Halaman pemilih di panel samping DeepSeek Harness",
  s1t: "Unduh",
  s1b: "Ekstrak ke folder tetap. Plugin berjalan dari folder itu.",
  download: "Unduh",
  releases: "Semua rilis",
  s2t: "Tambahkan plugin",
  s2b: "Buka Plugins di DeepSeek Harness, lalu tambahkan folder hasil ekstrak.",
  fWhere: "Lokasi",
  fWhereV: "Plugins › Add plugin",
  fPath: "Direktori",
  fThen: "Lalu",
  fThenV: "Enable now",
  pnpmNote: "Jika muncul ERR_PNPM_ADDING_TO_ROOT, perbarui pnpm ke versi 10 atau lebih baru lalu tambahkan lagi.",
  s3t: "Tanyakan",
  s3b: "Kirim data trafo. Setelah tipe keluar, tekan Open in panel.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  openPanel: "Open in panel",
  s4t: "Ubah di panel",
  s4b: "Ubah yang perlu, lalu tekan Send to chat. Agent membaca panelnya.",
  change: "Pada 63 MVA arus lewatnya 367 A, jadi naik ke ukuran 600 A.",
  safeT: "Aman dipakai",
  offlineT: "Tanpa jaringan",
  offlineB: "Pemilih dan halamannya ada di dalam plugin. Tidak ada data yang dikirim keluar.",
  namingT: "Nama tipe domestik",
  namingB: "Nama domestik secara default (VCM, VCV-G, CHVT). Minta nama ekspor bila perlu.",
  updateT: "Pemberitahuan versi baru",
  updateB: "Memeriksa GitHub sekali sehari dan memberi tahu bila ada versi baru, tanpa memperbarui sendiri.",
  docs: "Panduan lengkap",
};

const COPY: Record<Lang, DshGuideCopy> = { zh, en, vi, es, tr, id };

export function dshGuide(lang: Lang): DshGuideCopy {
  return COPY[lang] ?? en;
}
