import type { Lang } from "./i18n";

/** Copy of the DeepSeek Harness plugin page (`/dsh/`, #113). Copy / copied
 *  and the engineering caution come from the CLI page (`lib/i18nAgents.ts`).
 *  The button names in vi / tr / id are the plugin's English ones: DeepSeek
 *  Harness shows those languages in English. */
export type DshGuideCopy = {
  /** The header tab, right of CLI. */
  tab: string;
  title: string;
  lead: string;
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
  sendBack: string;
  change: string;
  toolsT: string;
  selDesc: string;
  expDesc: string;
  panelDesc: string;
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
  title: "装进 DeepSeek Harness",
  lead: "AI 帮你选型，右边就是网页版，参数随手改。离线可用，不含价格。",
  s1t: "下载",
  s1b: "一个 zip 包。解压到一个固定的文件夹，插件就从那里加载，之后别删也别挪。",
  download: "下载",
  releases: "全部版本",
  s2t: "添加插件",
  s2b: "在 DeepSeek Harness 里打开「插件」，从本地目录添加，填解压出来的文件夹。",
  fWhere: "位置",
  fWhereV: "插件 › 添加插件",
  fPath: "目录",
  fThen: "然后",
  fThenV: "立即启用",
  pnpmNote: "装不上、提示 ERR_PNPM_ADDING_TO_ROOT 的话，把 pnpm 升到 10 以上再装。",
  s3t: "直接问",
  s3b: "像问同事一样发参数。AI 选好型号后点「在面板打开」，参数和接线图都在右边。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  openPanel: "在面板打开",
  s4t: "在面板里改",
  s4b: "改任何参数，点「发回对话」。AI 读面板，告诉你新的型号和哪里变了。",
  sendBack: "发回对话",
  change: "容量改成 63 MVA 后，通过电流 367 A，换成 600 A 档。",
  toolsT: "三个工具",
  selDesc: "按工况选型，参数和命令行一样，也能直接收招标里的一行字。",
  expDesc: "逐段解读一个型号，并检查样本册里有没有。",
  panelDesc: "读你在面板里改过的参数，给出新型号。",
  safeT: "用起来放心",
  offlineT: "离线可用",
  offlineB: "选型引擎和网页都在插件里，断网也能用，参数不发给任何人。",
  namingT: "国内型号",
  namingB: "默认按国内命名（VCM、VCV-G、CHVT）。出口项目说一声「出口」就行。",
  updateT: "有新版会提示",
  updateB: "每天问一次 GitHub，有新版就提示，不会自己更新。换新版：在插件页卸载，再装新的。",
  docs: "完整说明",
};

const en: DshGuideCopy = {
  tab: "DSH plugin",
  title: "Add it to DeepSeek Harness",
  lead: "The agent picks the type; the web page opens beside it. Offline, no prices.",
  s1t: "Download",
  s1b: "One zip. Unzip it to a folder that stays put: the plugin loads from there, so do not move or delete it.",
  download: "Download",
  releases: "All releases",
  s2t: "Add the plugin",
  s2b: "In DeepSeek Harness, open Plugins, add from a local directory and give the unzipped folder.",
  fWhere: "Where",
  fWhereV: "Plugins › Add plugin",
  fPath: "Directory",
  fThen: "Then",
  fThenV: "Enable now",
  pnpmNote: "If it fails with ERR_PNPM_ADDING_TO_ROOT, update pnpm to 10 or later and add it again.",
  s3t: "Ask",
  s3b: "Send the data as you would to a colleague. The agent picks the type; Open in panel on its row shows the web page beside the chat, every parameter and the wiring sketch.",
  ask: "Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.",
  openPanel: "Open in panel",
  s4t: "Change it in the panel",
  s4b: "Change any parameter, then Send to chat. The agent reads the panel and tells you the new type and what changed.",
  sendBack: "Send to chat",
  change: "At 63 MVA the through current is 367 A, so it moves up to the 600 A size.",
  toolsT: "Three tools",
  selDesc: "Picks the type from the duty. The parameters are the CLI flags; it also takes a tender line as written.",
  expDesc: "Reads a type part by part and checks it is in the brochure.",
  panelDesc: "Reads what you changed in the panel and gives the new type.",
  safeT: "Safe to use",
  offlineT: "Works offline",
  offlineB: "The engine and the page are inside the plugin. No network needed, and no input is sent anywhere.",
  namingT: "Domestic type names",
  namingB: "Domestic names by default (VCM, VCV-G, CHVT). Say export for an export job.",
  updateT: "Tells you about updates",
  updateB: "Once a day it asks GitHub for the latest release and only says so. To update, uninstall it in Plugins and add the new one.",
  docs: "Full guide",
};

const vi: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Cài vào DeepSeek Harness",
  lead: "Agent chọn kiểu, trang web mở ngay bên cạnh. Chạy không cần mạng, không có giá.",
  s1t: "Tải về",
  s1b: "Một tệp zip. Giải nén vào một thư mục cố định: plugin tải từ đó, đừng xóa hay di chuyển.",
  download: "Tải về",
  releases: "Tất cả phiên bản",
  s2t: "Thêm plugin",
  s2b: "Trong DeepSeek Harness, mở Plugins, thêm từ thư mục cục bộ và chọn thư mục vừa giải nén.",
  fWhere: "Vị trí",
  fWhereV: "Plugins › Add plugin",
  fPath: "Thư mục",
  fThen: "Sau đó",
  fThenV: "Enable now",
  pnpmNote: "Nếu báo lỗi ERR_PNPM_ADDING_TO_ROOT, nâng pnpm lên 10 trở lên rồi thêm lại.",
  s3t: "Hỏi",
  s3b: "Gửi thông số như gửi cho đồng nghiệp. Agent chọn kiểu; bấm Open in panel ở dòng đó để mở trang web bên cạnh, có đủ thông số và sơ đồ đấu nối.",
  ask: "Chọn giúp tôi OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đặt ở trung tính phía cao áp.",
  openPanel: "Open in panel",
  s4t: "Sửa trong bảng",
  s4b: "Sửa bất kỳ thông số nào rồi bấm Send to chat. Agent đọc bảng và cho biết kiểu mới, chỗ nào thay đổi.",
  sendBack: "Send to chat",
  change: "Ở 63 MVA, dòng qua là 367 A nên chuyển lên cỡ 600 A.",
  toolsT: "Ba công cụ",
  selDesc: "Chọn kiểu theo điều kiện làm việc. Tham số là các cờ CLI; cũng nhận nguyên một dòng hồ sơ thầu.",
  expDesc: "Đọc từng phần của một kiểu và kiểm tra có trong catalogue không.",
  panelDesc: "Đọc những gì bạn đã sửa trong bảng và cho kiểu mới.",
  safeT: "Dùng yên tâm",
  offlineT: "Chạy không cần mạng",
  offlineB: "Bộ chọn và trang web nằm trong plugin. Không cần mạng, không gửi thông số đi đâu.",
  namingT: "Tên kiểu trong nước",
  namingB: "Mặc định dùng tên trong nước (VCM, VCV-G, CHVT). Dự án xuất khẩu thì nói xuất khẩu.",
  updateT: "Báo khi có bản mới",
  updateB: "Mỗi ngày hỏi GitHub một lần, có bản mới thì báo, không tự cập nhật. Để cập nhật: gỡ trong Plugins rồi thêm bản mới.",
  docs: "Hướng dẫn đầy đủ",
};

const es: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Añádalo a DeepSeek Harness",
  lead: "El agente elige el tipo y la página web se abre al lado. Sin red, sin precios.",
  s1t: "Descargar",
  s1b: "Un zip. Descomprímalo en una carpeta fija: el plugin se carga desde allí, no la mueva ni la borre.",
  download: "Descargar",
  releases: "Todas las versiones",
  s2t: "Añadir el plugin",
  s2b: "En DeepSeek Harness abra Plugins, añada desde un directorio local e indique la carpeta descomprimida.",
  fWhere: "Dónde",
  fWhereV: "Plugins › Add plugin",
  fPath: "Directorio",
  fThen: "Después",
  fThenV: "Enable now",
  pnpmNote: "Si falla con ERR_PNPM_ADDING_TO_ROOT, actualice pnpm a la 10 o posterior y vuelva a añadirlo.",
  s3t: "Pregunte",
  s3b: "Envíe los datos como a un colega. El agente elige el tipo; Open in panel en esa fila abre la página web al lado, con todos los parámetros y el esquema.",
  ask: "Elija un OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, en el neutro de AT.",
  openPanel: "Abrir en el panel",
  s4t: "Cámbielo en el panel",
  s4b: "Cambie cualquier parámetro y pulse Send to chat. El agente lee el panel y le dice el tipo nuevo y qué cambió.",
  sendBack: "Enviar al chat",
  change: "Con 63 MVA la corriente de paso es 367 A, así que sube al tamaño de 600 A.",
  toolsT: "Tres herramientas",
  selDesc: "Elige el tipo según el servicio. Los parámetros son los flags de la CLI; también acepta una línea de licitación tal cual.",
  expDesc: "Lee un tipo parte por parte y comprueba que está en el catálogo.",
  panelDesc: "Lee lo que cambió en el panel y da el tipo nuevo.",
  safeT: "Seguro de usar",
  offlineT: "Funciona sin red",
  offlineB: "El selector y la página van dentro del plugin. No necesita red y no envía ningún dato.",
  namingT: "Nombres nacionales",
  namingB: "Por defecto, nombres nacionales (VCM, VCV-G, CHVT). Para exportación, dígalo.",
  updateT: "Avisa de versiones nuevas",
  updateB: "Una vez al día pregunta a GitHub y solo avisa; nunca se actualiza solo. Para actualizar, desinstálelo en Plugins y añada el nuevo.",
  docs: "Guía completa",
};

const tr: DshGuideCopy = {
  tab: "DSH eklentisi",
  title: "DeepSeek Harness'a ekleyin",
  lead: "Agent tipi seçer, web sayfası hemen yanında açılır. Ağsız çalışır, fiyat yok.",
  s1t: "İndir",
  s1b: "Tek bir zip. Sabit bir klasöre açın: eklenti oradan yüklenir, silmeyin ve taşımayın.",
  download: "İndir",
  releases: "Tüm sürümler",
  s2t: "Eklentiyi ekleyin",
  s2b: "DeepSeek Harness'ta Plugins'i açın, yerel klasörden ekleyin ve açtığınız klasörü verin.",
  fWhere: "Yer",
  fWhereV: "Plugins › Add plugin",
  fPath: "Klasör",
  fThen: "Sonra",
  fThenV: "Enable now",
  pnpmNote: "ERR_PNPM_ADDING_TO_ROOT hatası verirse pnpm'i 10 veya üstüne güncelleyip yeniden ekleyin.",
  s3t: "Sorun",
  s3b: "Verileri bir meslektaşa yazar gibi gönderin. Agent tipi seçer; o satırdaki Open in panel web sayfasını yanda açar, tüm parametreler ve bağlantı şeması orada.",
  ask: "Bir OLTC seç: 25MVA 110±8x1.25%/10.5kV YNd11, YG nötründe.",
  openPanel: "Open in panel",
  s4t: "Panelde değiştirin",
  s4b: "İstediğiniz parametreyi değiştirip Send to chat'e basın. Agent paneli okur, yeni tipi ve neyin değiştiğini söyler.",
  sendBack: "Send to chat",
  change: "63 MVA'da geçiş akımı 367 A, bu yüzden 600 A boyutuna çıkar.",
  toolsT: "Üç araç",
  selDesc: "Tipi çalışma koşulundan seçer. Parametreler CLI bayraklarıdır; ihale satırını olduğu gibi de alır.",
  expDesc: "Bir tipi parça parça okur ve katalogda olup olmadığını kontrol eder.",
  panelDesc: "Panelde değiştirdiklerinizi okur ve yeni tipi verir.",
  safeT: "Gönül rahatlığıyla",
  offlineT: "Ağsız çalışır",
  offlineB: "Seçici ve sayfa eklentinin içinde. Ağ gerekmez, hiçbir veri gönderilmez.",
  namingT: "Yerli tip adları",
  namingB: "Varsayılan yerli adlardır (VCM, VCV-G, CHVT). İhracat işi için ihracat deyin.",
  updateT: "Yeni sürümü haber verir",
  updateB: "Günde bir kez GitHub'a sorar ve yalnızca haber verir, kendini güncellemez. Güncellemek için Plugins'ten kaldırıp yenisini ekleyin.",
  docs: "Tam kılavuz",
};

const id: DshGuideCopy = {
  tab: "Plugin DSH",
  title: "Pasang di DeepSeek Harness",
  lead: "Agent memilih tipe, halaman web terbuka di sampingnya. Tanpa jaringan, tanpa harga.",
  s1t: "Unduh",
  s1b: "Satu zip. Ekstrak ke folder tetap: plugin dimuat dari sana, jadi jangan dihapus atau dipindah.",
  download: "Unduh",
  releases: "Semua rilis",
  s2t: "Tambahkan plugin",
  s2b: "Di DeepSeek Harness, buka Plugins, tambahkan dari direktori lokal dan pilih folder hasil ekstrak.",
  fWhere: "Lokasi",
  fWhereV: "Plugins › Add plugin",
  fPath: "Direktori",
  fThen: "Lalu",
  fThenV: "Enable now",
  pnpmNote: "Jika gagal dengan ERR_PNPM_ADDING_TO_ROOT, perbarui pnpm ke versi 10 atau lebih baru lalu tambahkan lagi.",
  s3t: "Tanyakan",
  s3b: "Kirim datanya seperti kepada rekan kerja. Agent memilih tipe; Open in panel di barisnya membuka halaman web di samping, lengkap dengan parameter dan skema sambungan.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  openPanel: "Open in panel",
  s4t: "Ubah di panel",
  s4b: "Ubah parameter apa saja, lalu Send to chat. Agent membaca panel dan memberi tahu tipe baru dan apa yang berubah.",
  sendBack: "Send to chat",
  change: "Pada 63 MVA arus lewatnya 367 A, jadi naik ke ukuran 600 A.",
  toolsT: "Tiga alat",
  selDesc: "Memilih tipe dari kondisi kerja. Parameternya flag CLI; juga menerima satu baris tender apa adanya.",
  expDesc: "Membaca tipe bagian demi bagian dan memeriksa apakah ada di katalog.",
  panelDesc: "Membaca yang Anda ubah di panel dan memberi tipe baru.",
  safeT: "Aman dipakai",
  offlineT: "Jalan tanpa jaringan",
  offlineB: "Pemilih dan halamannya ada di dalam plugin. Tanpa jaringan, tidak ada data yang dikirim.",
  namingT: "Nama tipe domestik",
  namingB: "Nama domestik secara default (VCM, VCV-G, CHVT). Untuk proyek ekspor, sebutkan ekspor.",
  updateT: "Memberi tahu versi baru",
  updateB: "Sekali sehari bertanya ke GitHub dan hanya memberi tahu, tidak memperbarui sendiri. Untuk memperbarui, copot di Plugins lalu tambahkan yang baru.",
  docs: "Panduan lengkap",
};

const COPY: Record<Lang, DshGuideCopy> = { zh, en, vi, es, tr, id };

export function dshGuide(lang: Lang): DshGuideCopy {
  return COPY[lang] ?? en;
}
