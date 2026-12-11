import type { Lang } from "./i18n";

/** Copy of the MCP page (`/mcp/`, 2026-12-10). Copy / copied and the
 *  engineering caution come from the CLI page (`lib/i18nAgents.ts`). */
export type McpGuideCopy = {
  title: string;
  lead: string;
  s1t: string;
  s1b: string;
  download: string;
  sums: string;
  releases: string;
  s2t: string;
  s2b: string;
  s3t: string;
  s3b: string;
  fName: string;
  fUrl: string;
  fTransport: string;
  fHeader: string;
  jsonT: string;
  s4t: string;
  s4b: string;
  ask: string;
  replyWhy: string;
  replyNote: string;
  toolsT: string;
  selDesc: string;
  expDesc: string;
  safeT: string;
  noNetT: string;
  noNetB: string;
  readOnlyT: string;
  readOnlyB: string;
  tokenT: string;
  tokenB: string;
  updateT: string;
  updateB: string;
  docs: string;
};

const zh: McpGuideCopy = {
  title: "接入你的 agent 平台",
  lead: "让内网自建的 agent 也能选型。一个文件，离线可用，不含价格。",
  s1t: "下载",
  s1b: "MCP 服务器是一个文件，有 Node.js 20 就能跑。用 Docker 的话下载镜像，x86 和 ARM 都有。",
  download: "下载",
  sums: "SHA-256 校验值",
  releases: "全部版本",
  s2t: "在服务器上跑起来",
  s2b: "地址是 http://服务器:8787/mcp。设了 OLTC_MCP_TOKEN，请求就要带这个口令。",
  s3t: "填进平台",
  s3b: "Dify、扣子、百炼这类平台：新建一个 MCP 服务，填下面几项。自己写的 agent 用 MCP SDK 连同一个地址。",
  fName: "名称",
  fUrl: "服务器地址",
  fTransport: "传输方式",
  fHeader: "请求头",
  jsonT: "要填 JSON 的平台",
  s4t: "直接问",
  s4b: "像问同事一样发参数。它调用选型工具，把型号、理由和假定一起告诉你。",
  ask: "帮我选个有载开关：25MVA 110±8x1.25%/10.5kV YNd11，高压侧中性点调压。",
  replyWhy: "VCV-G 箱内真空复合式，350 A 大于需要的 146 A。",
  replyNote: "中性点绝缘没给，先按 Um 72.5 kV 选。订货规范要求 126 kV 的话，型号是 {type}。",
  toolsT: "两个工具",
  selDesc: "按工况选型。参数就是命令行的参数，也能直接收招标里的一行字。",
  expDesc: "逐段解读一个型号，并检查样本册里有没有。",
  safeT: "放心用在内网",
  noNetT: "数据不出网",
  noNetB: "选型全在服务器上算，参数不发给任何人。断网也能用。",
  readOnlyT: "只读",
  readOnlyB: "两个工具都只计算，不写任何东西。",
  tokenT: "口令",
  tokenB: "设了 OLTC_MCP_TOKEN，不带口令的请求一律拒绝。",
  updateT: "有新版会提示",
  updateB: "每次回答都带版本号。有新版时会提示一次，不会自己更新。断网用的话设 OLTC_NO_UPDATE_CHECK=1。",
  docs: "完整说明",
};

const en: McpGuideCopy = {
  title: "Connect your agent platform",
  lead: "Give an in-house agent the selector. One file, works offline, no prices.",
  s1t: "Download",
  s1b: "The MCP server is one file that runs on Node.js 20. For Docker, take the image: x86 or ARM.",
  download: "Download",
  sums: "SHA-256 checksums",
  releases: "All releases",
  s2t: "Run it on a server",
  s2b: "The address is http://server:8787/mcp. With OLTC_MCP_TOKEN set, every request needs that token.",
  s3t: "Add it to your platform",
  s3b: "Dify, Coze, Bailian and the like: add an MCP server with these fields. An agent of your own connects to the same address with an MCP SDK.",
  fName: "Name",
  fUrl: "Server URL",
  fTransport: "Transport",
  fHeader: "Header",
  jsonT: "Platforms that take JSON",
  s4t: "Ask",
  s4b: "Send the data as you would to a colleague. It calls the selector and gives you the type, the reasons and the assumptions.",
  ask: "Pick an on-load tap changer: 25MVA 110±8x1.25%/10.5kV YNd11, taps at the HV neutral.",
  replyWhy: "VCV-G in-tank vacuum compound, 350 A against the 146 A needed.",
  replyNote: "Neutral insulation not given, so it is sized at Um 72.5 kV. If the OS asks for 126 kV, the type is {type}.",
  toolsT: "Two tools",
  selDesc: "Picks the type from the duty. Its parameters are the CLI flags; it also takes a tender line as written.",
  expDesc: "Reads a type part by part and checks that the catalogue has it.",
  safeT: "Made for an intranet",
  noNetT: "Your data stays in",
  noNetB: "Every selection runs on your server and no input is sent anywhere. Works offline.",
  readOnlyT: "Read-only",
  readOnlyB: "Both tools only compute. Nothing is written.",
  tokenT: "Token",
  tokenB: "With OLTC_MCP_TOKEN set, a request without the token is refused.",
  updateT: "Tells you about updates",
  updateB: "Every answer carries its version. When a newer release is out it says so once; it never updates itself. Offline, set OLTC_NO_UPDATE_CHECK=1.",
  docs: "Full docs",
};

const vi: McpGuideCopy = {
  title: "Kết nối nền tảng agent của bạn",
  lead: "Cho agent nội bộ chọn bộ đổi nấc. Một tệp, chạy không cần mạng, không có giá.",
  s1t: "Tải về",
  s1b: "Máy chủ MCP là một tệp, chạy với Node.js 20. Nếu dùng Docker, tải image: x86 hoặc ARM.",
  download: "Tải về",
  sums: "Mã SHA-256",
  releases: "Mọi phiên bản",
  s2t: "Chạy trên máy chủ",
  s2b: "Địa chỉ là http://máy-chủ:8787/mcp. Khi đặt OLTC_MCP_TOKEN, mọi yêu cầu phải kèm mã đó.",
  s3t: "Thêm vào nền tảng",
  s3b: "Dify, Coze, Bailian và các nền tảng tương tự: thêm một máy chủ MCP với các trường dưới đây. Agent tự viết kết nối cùng địa chỉ bằng MCP SDK.",
  fName: "Tên",
  fUrl: "Địa chỉ máy chủ",
  fTransport: "Giao thức",
  fHeader: "Header",
  jsonT: "Nền tảng nhận JSON",
  s4t: "Hỏi",
  s4b: "Gửi thông số như gửi cho đồng nghiệp. Nó gọi công cụ chọn và trả về mã, lý do và các giả định.",
  ask: "Chọn giúp bộ OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, đổi nấc ở trung tính phía cao áp.",
  replyWhy: "VCV-G chân không kiểu hỗn hợp, đặt trong thùng, 350 A so với 146 A cần thiết.",
  replyNote: "Chưa có cách điện trung tính nên chọn theo Um 72.5 kV. Nếu OS yêu cầu 126 kV, mã là {type}.",
  toolsT: "Hai công cụ",
  selDesc: "Chọn mã theo chế độ làm việc. Tham số chính là các cờ của CLI; nhận cả một dòng hồ sơ mời thầu nguyên văn.",
  expDesc: "Đọc từng phần của một mã và kiểm tra catalogue có mã đó không.",
  safeT: "Dành cho mạng nội bộ",
  noNetT: "Dữ liệu không ra ngoài",
  noNetB: "Mọi lần chọn đều chạy trên máy chủ của bạn, không gửi thông số đi đâu. Không có mạng vẫn chạy.",
  readOnlyT: "Chỉ đọc",
  readOnlyB: "Cả hai công cụ chỉ tính toán, không ghi gì.",
  tokenT: "Mã truy cập",
  tokenB: "Khi đặt OLTC_MCP_TOKEN, yêu cầu không có mã sẽ bị từ chối.",
  updateT: "Báo khi có bản mới",
  updateB: "Mỗi câu trả lời kèm số phiên bản. Khi có bản mới, nó báo một lần và không tự cập nhật. Dùng không mạng thì đặt OLTC_NO_UPDATE_CHECK=1.",
  docs: "Tài liệu đầy đủ",
};

const es: McpGuideCopy = {
  title: "Conecte su plataforma de agentes",
  lead: "El selector para su agente interno. Un archivo, funciona sin red, sin precios.",
  s1t: "Descargar",
  s1b: "El servidor MCP es un solo archivo que funciona con Node.js 20. Para Docker, tome la imagen: x86 o ARM.",
  download: "Descargar",
  sums: "Sumas SHA-256",
  releases: "Todas las versiones",
  s2t: "Ejecútelo en un servidor",
  s2b: "La dirección es http://servidor:8787/mcp. Con OLTC_MCP_TOKEN definido, cada solicitud necesita ese token.",
  s3t: "Añádalo a su plataforma",
  s3b: "Dify, Coze, Bailian y similares: añada un servidor MCP con estos campos. Un agente propio se conecta a la misma dirección con un SDK de MCP.",
  fName: "Nombre",
  fUrl: "URL del servidor",
  fTransport: "Transporte",
  fHeader: "Cabecera",
  jsonT: "Plataformas que aceptan JSON",
  s4t: "Pregunte",
  s4b: "Envíe los datos como a un colega. Llama al selector y le da el tipo, las razones y las suposiciones.",
  ask: "Elija un cambiador bajo carga: 25MVA 110±8x1.25%/10.5kV YNd11, tomas en el neutro de AT.",
  replyWhy: "VCV-G en cuba, al vacío, compuesto: 350 A frente a los 146 A necesarios.",
  replyNote: "No se indica el aislamiento del neutro, así que se dimensiona a Um 72.5 kV. Si el OS pide 126 kV, el tipo es {type}.",
  toolsT: "Dos herramientas",
  selDesc: "Elige el tipo según el servicio. Sus parámetros son las opciones de la CLI; también acepta una línea de la licitación tal cual.",
  expDesc: "Lee un tipo parte por parte y comprueba que está en el catálogo.",
  safeT: "Hecho para una intranet",
  noNetT: "Sus datos no salen",
  noNetB: "Cada selección se calcula en su servidor y no se envía ningún dato. Funciona sin red.",
  readOnlyT: "Solo lectura",
  readOnlyB: "Las dos herramientas solo calculan. No se escribe nada.",
  tokenT: "Token",
  tokenB: "Con OLTC_MCP_TOKEN definido, se rechaza toda solicitud sin el token.",
  updateT: "Avisa de versiones nuevas",
  updateB: "Cada respuesta lleva su versión. Si hay una versión nueva, lo dice una vez; nunca se actualiza sola. Sin red, ponga OLTC_NO_UPDATE_CHECK=1.",
  docs: "Documentación completa",
};

const tr: McpGuideCopy = {
  title: "Agent platformunuzu bağlayın",
  lead: "İç ağdaki agent'ınız da tip seçsin. Tek dosya, ağsız çalışır, fiyat yok.",
  s1t: "İndirin",
  s1b: "MCP sunucusu tek bir dosyadır ve Node.js 20 ile çalışır. Docker için imajı alın: x86 veya ARM.",
  download: "İndir",
  sums: "SHA-256 özetleri",
  releases: "Tüm sürümler",
  s2t: "Sunucuda çalıştırın",
  s2b: "Adres http://sunucu:8787/mcp. OLTC_MCP_TOKEN tanımlıysa her istek bu anahtarı taşımalıdır.",
  s3t: "Platformunuza ekleyin",
  s3b: "Dify, Coze, Bailian ve benzerleri: bu alanlarla bir MCP sunucusu ekleyin. Kendi yazdığınız agent aynı adrese bir MCP SDK ile bağlanır.",
  fName: "Ad",
  fUrl: "Sunucu adresi",
  fTransport: "Aktarım",
  fHeader: "Başlık",
  jsonT: "JSON alan platformlar",
  s4t: "Sorun",
  s4b: "Verileri bir meslektaşınıza yazar gibi gönderin. Seçiciyi çağırır; tipi, gerekçesini ve varsayımları verir.",
  ask: "Bir yük altında kademe değiştirici seç: 25MVA 110±8x1.25%/10.5kV YNd11, kademeler YG nötründe.",
  replyWhy: "VCV-G, tank içi, vakumlu, kompakt: 350 A, gereken 146 A'nın üzerinde.",
  replyNote: "Nötr yalıtımı verilmemiş, bu yüzden Um 72.5 kV alındı. OS 126 kV istiyorsa tip {type}.",
  toolsT: "İki araç",
  selDesc: "Tipi göreve göre seçer. Parametreleri CLI bayraklarıdır; ihale satırını olduğu gibi de alır.",
  expDesc: "Bir tipi parça parça okur ve katalogda olup olmadığını kontrol eder.",
  safeT: "İç ağ için yapıldı",
  noNetT: "Veri dışarı çıkmaz",
  noNetB: "Her seçim sizin sunucunuzda hesaplanır, hiçbir veri gönderilmez. Ağ olmadan da çalışır.",
  readOnlyT: "Salt okunur",
  readOnlyB: "İki araç da yalnızca hesaplar. Hiçbir şey yazılmaz.",
  tokenT: "Anahtar",
  tokenB: "OLTC_MCP_TOKEN tanımlıysa anahtarsız istekler reddedilir.",
  updateT: "Yeni sürümü haber verir",
  updateB: "Her yanıt sürüm numarasını taşır. Yeni sürüm çıkınca bir kez söyler, kendini güncellemez. Ağsız kullanımda OLTC_NO_UPDATE_CHECK=1 yapın.",
  docs: "Tüm belgeler",
};

const idn: McpGuideCopy = {
  title: "Hubungkan platform agent Anda",
  lead: "Pemilih tipe untuk agent intranet. Satu berkas, jalan tanpa jaringan, tanpa harga.",
  s1t: "Unduh",
  s1b: "Server MCP adalah satu berkas yang berjalan dengan Node.js 20. Untuk Docker, ambil image-nya: x86 atau ARM.",
  download: "Unduh",
  sums: "Checksum SHA-256",
  releases: "Semua versi",
  s2t: "Jalankan di server",
  s2b: "Alamatnya http://server:8787/mcp. Jika OLTC_MCP_TOKEN diisi, setiap permintaan harus membawa token itu.",
  s3t: "Tambahkan ke platform",
  s3b: "Dify, Coze, Bailian dan sejenisnya: tambahkan server MCP dengan isian di bawah. Agent buatan sendiri tersambung ke alamat yang sama dengan MCP SDK.",
  fName: "Nama",
  fUrl: "URL server",
  fTransport: "Transport",
  fHeader: "Header",
  jsonT: "Platform yang menerima JSON",
  s4t: "Tanyakan",
  s4b: "Kirim datanya seperti kepada rekan kerja. Ia memanggil pemilih dan memberi tipe, alasan, dan asumsinya.",
  ask: "Pilihkan OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tap di netral sisi TT.",
  replyWhy: "VCV-G di dalam tangki, vakum, tipe compound: 350 A terhadap 146 A yang diperlukan.",
  replyNote: "Isolasi netral tidak disebutkan, jadi dipilih pada Um 72.5 kV. Jika OS meminta 126 kV, tipenya {type}.",
  toolsT: "Dua alat",
  selDesc: "Memilih tipe dari kondisi kerja. Parameternya adalah flag CLI; juga menerima satu baris tender apa adanya.",
  expDesc: "Membaca tipe bagian demi bagian dan memeriksa apakah ada di katalog.",
  safeT: "Dibuat untuk intranet",
  noNetT: "Data tetap di dalam",
  noNetB: "Setiap pemilihan dihitung di server Anda dan tidak ada data yang dikirim. Tetap jalan tanpa jaringan.",
  readOnlyT: "Hanya baca",
  readOnlyB: "Kedua alat hanya menghitung. Tidak ada yang ditulis.",
  tokenT: "Token",
  tokenB: "Jika OLTC_MCP_TOKEN diisi, permintaan tanpa token ditolak.",
  updateT: "Memberi tahu versi baru",
  updateB: "Setiap jawaban membawa nomor versinya. Jika ada rilis baru, ia memberi tahu sekali dan tidak memperbarui sendiri. Tanpa jaringan, isi OLTC_NO_UPDATE_CHECK=1.",
  docs: "Dokumentasi lengkap",
};

const ALL: Record<Lang, McpGuideCopy> = { zh, en, vi, es, tr, id: idn };

export function mcpGuide(lang: Lang): McpGuideCopy {
  return ALL[lang] ?? en;
}
