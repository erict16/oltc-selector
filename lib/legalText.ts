import type { Lang } from "@/lib/i18n";

/** Terms and Privacy, one language at a time. Rewritten 2026-12-21 (Eric:
 *  说人话，自然，专业一点): plain sentences, the same meaning in every
 *  language, and checked against the code: Clarity only on the public site
 *  (app/layout.tsx), the plugin's update check (lib/mcpUpdate.ts), what the
 *  browser keeps (lib/i18n.ts, lib/theme.ts, Working.tsx). The command-line
 *  tool went in 3.4.0 and is no longer named.
 *  `summary`: three short points above the sections, each with an icon key.
 *  A section whose `mail` is true ends with the contact address. Change the
 *  date when the text changes. */
export type LegalIcon = "person" | "check" | "scale" | "noAds" | "local" | "chart";
type LegalPoint = { icon: LegalIcon; text: string };
type LegalSection = { h: string; p: string[]; mail?: boolean };
type LegalDoc = { title: string; lead: string; summary: LegalPoint[]; sections: LegalSection[] };

export const LEGAL_UPDATED = "2026-12-25";
export const LEGAL_MAIL = "eric.tan.dev@outlook.com";

export const LEGAL_UPDATED_LABEL: Record<Lang, string> = {
  zh: "更新于",
  en: "Updated",
  vi: "Cập nhật",
  es: "Actualizado el",
  tr: "Güncelleme:",
  id: "Diperbarui",
};

/** The two small labels the page needs: the summary and the contents. */
export const LEGAL_UI: Record<Lang, { short: string; contents: string }> = {
  zh: { short: "简单说", contents: "目录" },
  en: { short: "In short", contents: "Contents" },
  vi: { short: "Tóm tắt", contents: "Mục lục" },
  es: { short: "En resumen", contents: "Contenido" },
  tr: { short: "Kısaca", contents: "İçindekiler" },
  id: { short: "Singkatnya", contents: "Daftar isi" },
};

export const TERMS: Record<Lang, LegalDoc> = {
  zh: {
    title: "使用条款",
    lead: "使用本站和 AI 选型插件之前，请花两分钟读一下。",
    summary: [
      { icon: "person", text: "这是个人项目，不代表任何公司。" },
      { icon: "check", text: "型号只是建议，下单以订货规范和制造商确认为准。" },
      { icon: "scale", text: "本站不作保证，使用结果的风险由你自己承担。" },
    ],
    sections: [
      { h: "本站是什么", p: ["有载开关选型（OLTC Selector）是个人做的工具，用来快速查出分接开关的型号。它不是任何公司的官方工具，也不是报价、订货规范（OS）或销售承诺，分接开关制造商也包括在内。"] },
      { h: "结果只是建议", p: ["网页和 AI 选型插件按简化的规则和公开的产品样本推荐型号。推荐结果不是工程设计，也不是型式试验认可，不能代替制造商的工程确认。最终以订货规范和制造商的确认为准。"] },
      { h: "用之前先核实", p: ["报价、采购、制造或安装之前，请让有资质的工程师和制造商核实每一个结果。"] },
      { h: "不作保证", p: ["本站按现状提供，不作任何明示或默示的保证，包括准确、完整、适合某一用途和不侵权。样本数据可能不全、过时，或者不适用于你的变压器。"] },
      { h: "责任", p: ["在法律允许的范围内，因使用或无法使用本站、AI 选型插件或它们给出的结果而造成的任何损失，作者都不承担责任。这包括直接和间接损失，利润、数据、业务和商誉的损失，以及依据结果作出的商务、合同和技术决定。"] },
      { h: "名称和品牌", p: ["软件是作者本人的作品。制造商的产品名称、型号和技术资料归各自的所有者，这里提到它们只是为了说明是哪个产品，不代表合作、代理、雇佣或背书关系。本站的内容都不是公司声明。"] },
      { h: "合理使用", p: ["请不要干扰网站运行，不要用会伤害网站的方式抓取内容，也不要把结果当成制造商的认证文件。作者可以随时修改或停止本站，不另行通知。"] },
      { h: "适用法律", p: ["当地法律中不能排除的规定仍然适用。"] },
      { h: "联系", p: ["对这些条款有疑问，欢迎来信。"], mail: true },
    ],
  },
  en: {
    title: "Terms of use",
    lead: "Please take two minutes to read this before you use the site or the AI Agent Plugin.",
    summary: [
      { icon: "person", text: "A personal project. It speaks for no company." },
      { icon: "check", text: "A type is a suggestion. The order sheet and the maker decide." },
      { icon: "scale", text: "No warranty. You use the results at your own risk." },
    ],
    sections: [
      { h: "What this is", p: ["OLTC Selector is a tool one person built to find a tap-changer type quickly. It is not an official tool of any company, tap-changer makers included, and it is not a quotation, an order sheet (OS) or a sales commitment."] },
      { h: "Results are suggestions", p: ["The page and the AI Agent Plugin suggest a type from simplified rules and published catalogues. A suggestion is not an engineering design or a type-test approval, and it does not replace the maker’s engineering check. The order sheet and the maker’s confirmation decide."] },
      { h: "Check before you rely on a result", p: ["Have qualified engineers and the maker check every result before you quote, buy, build or install anything."] },
      { h: "No warranty", p: ["The site is provided as is, with no warranty of any kind, express or implied, including accuracy, completeness, fitness for a purpose and non-infringement. Catalogue data can be incomplete, out of date or wrong for your transformer."] },
      { h: "Liability", p: ["As far as the law allows, the author is not liable for any loss that comes from using, or being unable to use, the site, the AI Agent Plugin or their results. This covers direct and indirect loss, lost profit, data, business or goodwill, and commercial, contract and technical decisions based on a result."] },
      { h: "Names and brands", p: ["The software is the author’s own work. Makers’ product names, type designations and technical data belong to their owners and appear only to identify products. Naming them does not mean a partnership, agency, employment or endorsement. Nothing on this site is a company statement."] },
      { h: "Fair use", p: ["Do not disrupt the site, scrape it in a way that harms it, or present a result as a maker’s certified document. The author may change or close the site at any time without notice."] },
      { h: "Governing law", p: ["Local laws that cannot be excluded still apply."] },
      { h: "Contact", p: ["Questions about these terms:"], mail: true },
    ],
  },
  vi: {
    title: "Điều khoản sử dụng",
    lead: "Vui lòng dành hai phút đọc trước khi dùng trang này hoặc Plugin AI.",
    summary: [
      { icon: "person", text: "Dự án cá nhân, không đại diện cho công ty nào." },
      { icon: "check", text: "Mã kiểu chỉ là gợi ý. Phiếu đặt hàng và nhà sản xuất quyết định." },
      { icon: "scale", text: "Không bảo đảm. Bạn tự chịu rủi ro khi dùng kết quả." },
    ],
    sections: [
      { h: "Trang này là gì", p: ["OLTC Selector là công cụ do một cá nhân làm để tra nhanh mã kiểu bộ chuyển nấc. Đây không phải công cụ chính thức của công ty nào, kể cả nhà sản xuất bộ chuyển nấc, và không phải báo giá, phiếu đặt hàng (OS) hay cam kết bán hàng."] },
      { h: "Kết quả chỉ là gợi ý", p: ["Trang web và Plugin AI gợi ý mã kiểu theo quy tắc đơn giản hóa và catalogue đã công bố. Gợi ý không phải thiết kế kỹ thuật hay phê duyệt thử nghiệm điển hình, và không thay thế việc nhà sản xuất kiểm tra kỹ thuật. Phiếu đặt hàng và xác nhận của nhà sản xuất là căn cứ cuối cùng."] },
      { h: "Kiểm tra trước khi dựa vào kết quả", p: ["Hãy để kỹ sư có chuyên môn và nhà sản xuất kiểm tra mọi kết quả trước khi báo giá, mua, chế tạo hay lắp đặt."] },
      { h: "Không bảo đảm", p: ["Trang được cung cấp nguyên trạng, không có bất kỳ bảo đảm nào, rõ ràng hay ngụ ý, kể cả về độ chính xác, tính đầy đủ, sự phù hợp cho một mục đích và việc không vi phạm quyền. Dữ liệu catalogue có thể thiếu, cũ hoặc không đúng với máy biến áp của bạn."] },
      { h: "Trách nhiệm", p: ["Trong phạm vi pháp luật cho phép, tác giả không chịu trách nhiệm cho bất kỳ tổn thất nào phát sinh từ việc dùng, hoặc không dùng được, trang web, Plugin AI hay kết quả của chúng. Điều này gồm tổn thất trực tiếp và gián tiếp, mất lợi nhuận, dữ liệu, kinh doanh hay uy tín, và các quyết định thương mại, hợp đồng, kỹ thuật dựa trên kết quả."] },
      { h: "Tên và thương hiệu", p: ["Phần mềm là sản phẩm của chính tác giả. Tên sản phẩm, mã kiểu và dữ liệu kỹ thuật của nhà sản xuất thuộc về chủ sở hữu và chỉ xuất hiện để nhận biết sản phẩm. Việc nêu tên không có nghĩa là hợp tác, đại lý, quan hệ lao động hay xác nhận. Không nội dung nào trên trang này là tuyên bố của công ty."] },
      { h: "Sử dụng hợp lý", p: ["Không làm gián đoạn trang, không thu thập dữ liệu theo cách gây hại cho trang, và không trình bày kết quả như tài liệu được nhà sản xuất chứng nhận. Tác giả có thể thay đổi hoặc đóng trang bất cứ lúc nào mà không báo trước."] },
      { h: "Luật áp dụng", p: ["Các luật địa phương không thể loại trừ vẫn được áp dụng."] },
      { h: "Liên hệ", p: ["Câu hỏi về các điều khoản này:"], mail: true },
    ],
  },
  es: {
    title: "Términos de uso",
    lead: "Dedique dos minutos a leer esto antes de usar el sitio o el complemento AI.",
    summary: [
      { icon: "person", text: "Un proyecto personal. No habla por ninguna empresa." },
      { icon: "check", text: "El tipo es una sugerencia. Deciden la hoja de pedido y el fabricante." },
      { icon: "scale", text: "Sin garantía. Usa los resultados bajo su propio riesgo." },
    ],
    sections: [
      { h: "Qué es este sitio", p: ["OLTC Selector es una herramienta hecha por una persona para encontrar rápido el tipo de un cambiador de tomas. No es una herramienta oficial de ninguna empresa, incluidos los fabricantes de cambiadores de tomas, ni una oferta, una hoja de pedido (OS) o un compromiso de venta."] },
      { h: "Los resultados son sugerencias", p: ["La página y el complemento AI sugieren un tipo a partir de reglas simplificadas y catálogos publicados. Una sugerencia no es un diseño de ingeniería ni una aprobación de ensayo de tipo, y no sustituye la revisión técnica del fabricante. Deciden la hoja de pedido y la confirmación del fabricante."] },
      { h: "Compruebe antes de fiarse de un resultado", p: ["Haga revisar cada resultado por ingenieros cualificados y por el fabricante antes de ofertar, comprar, fabricar o instalar nada."] },
      { h: "Sin garantía", p: ["El sitio se ofrece tal cual, sin garantía de ningún tipo, expresa o implícita, incluidas la exactitud, la integridad, la idoneidad para un fin y la no infracción. Los datos del catálogo pueden estar incompletos, desactualizados o no servir para su transformador."] },
      { h: "Responsabilidad", p: ["En la medida en que lo permita la ley, el autor no responde de ninguna pérdida derivada del uso, o de la imposibilidad de uso, del sitio, del complemento AI o de sus resultados. Esto incluye pérdidas directas e indirectas, de beneficios, datos, negocio o reputación, y las decisiones comerciales, contractuales y técnicas basadas en un resultado."] },
      { h: "Nombres y marcas", p: ["El software es obra del propio autor. Los nombres de producto, las designaciones de tipo y los datos técnicos de los fabricantes pertenecen a sus titulares y aparecen solo para identificar productos. Nombrarlos no implica asociación, representación, relación laboral ni respaldo. Nada en este sitio es una declaración de una empresa."] },
      { h: "Uso razonable", p: ["No interrumpa el sitio, no extraiga contenido de forma que lo perjudique y no presente un resultado como documento certificado de un fabricante. El autor puede cambiar o cerrar el sitio en cualquier momento y sin aviso."] },
      { h: "Ley aplicable", p: ["Siguen aplicándose las leyes locales que no se pueden excluir."] },
      { h: "Contacto", p: ["Preguntas sobre estos términos:"], mail: true },
    ],
  },
  tr: {
    title: "Kullanım koşulları",
    lead: "Siteyi veya AI eklentisini kullanmadan önce lütfen iki dakikanızı ayırıp okuyun.",
    summary: [
      { icon: "person", text: "Kişisel bir proje. Hiçbir şirket adına konuşmaz." },
      { icon: "check", text: "Tip bir öneridir. Sipariş formu ve üretici karar verir." },
      { icon: "scale", text: "Garanti yok. Sonuçları kendi sorumluluğunuzda kullanırsınız." },
    ],
    sections: [
      { h: "Bu site nedir", p: ["OLTC Selector, bir kişinin kademe değiştirici tipini hızlıca bulmak için yaptığı bir araçtır. Kademe değiştirici üreticileri dahil hiçbir şirketin resmî aracı değildir; teklif, sipariş formu (OS) veya satış taahhüdü de değildir."] },
      { h: "Sonuçlar öneridir", p: ["Sayfa ve AI eklentisi, basitleştirilmiş kurallara ve yayımlanmış kataloglara göre bir tip önerir. Öneri bir mühendislik tasarımı ya da tip testi onayı değildir ve üreticinin mühendislik kontrolünün yerini tutmaz. Sipariş formu ve üreticinin onayı belirleyicidir."] },
      { h: "Güvenmeden önce kontrol edin", p: ["Teklif vermeden, satın almadan, üretmeden veya kurmadan önce her sonucu yetkin mühendislere ve üreticiye kontrol ettirin."] },
      { h: "Garanti yok", p: ["Site olduğu gibi sunulur; doğruluk, eksiksizlik, belirli bir amaca uygunluk ve hak ihlali olmaması dahil, açık veya örtülü hiçbir garanti verilmez. Katalog verileri eksik, eski veya transformatörünüze uymayan veriler olabilir."] },
      { h: "Sorumluluk", p: ["Yasanın izin verdiği ölçüde yazar; sitenin, AI eklentisinin veya sonuçlarının kullanılmasından ya da kullanılamamasından doğan hiçbir kayıptan sorumlu değildir. Buna doğrudan ve dolaylı kayıplar; kâr, veri, iş veya itibar kaybı ve bir sonuca dayanılarak alınan ticari, sözleşmesel ve teknik kararlar dahildir."] },
      { h: "Adlar ve markalar", p: ["Yazılım yazarın kendi eseridir. Üreticilerin ürün adları, tip tanımları ve teknik verileri sahiplerine aittir ve yalnızca ürünleri tanımlamak için yer alır. Bunların anılması ortaklık, temsilcilik, istihdam veya onay anlamına gelmez. Bu sitedeki hiçbir içerik bir şirket açıklaması değildir."] },
      { h: "Makul kullanım", p: ["Siteyi aksatmayın, siteye zarar verecek şekilde veri kazımayın ve bir sonucu üreticinin onaylı belgesi gibi sunmayın. Yazar siteyi her zaman, önceden haber vermeden değiştirebilir veya kapatabilir."] },
      { h: "Uygulanacak hukuk", p: ["Hariç tutulamayan yerel yasalar yine de geçerlidir."] },
      { h: "İletişim", p: ["Bu koşullarla ilgili sorular için:"], mail: true },
    ],
  },
  id: {
    title: "Ketentuan penggunaan",
    lead: "Luangkan dua menit untuk membaca ini sebelum memakai situs atau plugin AI.",
    summary: [
      { icon: "person", text: "Proyek pribadi. Tidak mewakili perusahaan mana pun." },
      { icon: "check", text: "Tipe hanyalah saran. Lembar pesanan dan produsen yang menentukan." },
      { icon: "scale", text: "Tanpa jaminan. Risiko memakai hasil ada pada Anda." },
    ],
    sections: [
      { h: "Apa situs ini", p: ["OLTC Selector adalah alat yang dibuat satu orang untuk mencari tipe tap changer dengan cepat. Ini bukan alat resmi perusahaan mana pun, termasuk produsen tap changer, dan bukan penawaran, lembar pesanan (OS), atau komitmen penjualan."] },
      { h: "Hasil hanyalah saran", p: ["Halaman dan plugin AI menyarankan tipe berdasarkan aturan yang disederhanakan dan katalog yang diterbitkan. Saran bukan desain teknik atau persetujuan uji tipe, dan tidak menggantikan pemeriksaan teknik oleh produsen. Lembar pesanan dan konfirmasi produsen yang menentukan."] },
      { h: "Periksa sebelum mengandalkan hasil", p: ["Mintalah insinyur yang kompeten dan produsen memeriksa setiap hasil sebelum Anda membuat penawaran, membeli, membuat, atau memasang apa pun."] },
      { h: "Tanpa jaminan", p: ["Situs ini disediakan apa adanya, tanpa jaminan apa pun, tersurat maupun tersirat, termasuk ketepatan, kelengkapan, kesesuaian untuk tujuan tertentu, dan tidak adanya pelanggaran hak. Data katalog bisa tidak lengkap, usang, atau tidak cocok untuk trafo Anda."] },
      { h: "Tanggung jawab", p: ["Sejauh diizinkan hukum, penulis tidak bertanggung jawab atas kerugian apa pun yang timbul dari penggunaan, atau ketidakmampuan menggunakan, situs, plugin AI, atau hasilnya. Ini mencakup kerugian langsung dan tidak langsung, hilangnya laba, data, usaha, atau nama baik, serta keputusan komersial, kontrak, dan teknis yang didasarkan pada suatu hasil."] },
      { h: "Nama dan merek", p: ["Perangkat lunak ini adalah karya penulis sendiri. Nama produk, penandaan tipe, dan data teknis produsen adalah milik pemiliknya dan hanya muncul untuk mengenali produk. Menyebutnya tidak berarti ada kemitraan, keagenan, hubungan kerja, atau dukungan. Tidak ada isi situs ini yang merupakan pernyataan perusahaan."] },
      { h: "Penggunaan wajar", p: ["Jangan mengganggu situs, mengambil data dengan cara yang merugikannya, atau menyajikan hasil sebagai dokumen bersertifikat dari produsen. Penulis dapat mengubah atau menutup situs kapan saja tanpa pemberitahuan."] },
      { h: "Hukum yang berlaku", p: ["Hukum setempat yang tidak dapat dikecualikan tetap berlaku."] },
      { h: "Kontak", p: ["Pertanyaan tentang ketentuan ini:"], mail: true },
    ],
  },
};

export const PRIVACY: Record<Lang, LegalDoc> = {
  zh: {
    title: "隐私",
    lead: "本站收集什么、不收集什么，以及你的参数留在哪里。",
    summary: [
      { icon: "noAds", text: "没有账号，没有广告。" },
      { icon: "local", text: "选型在你的浏览器或电脑上计算，参数不发给作者。" },
      { icon: "chart", text: "公开网站用 Microsoft Clarity 统计访问，插件里不用。" },
    ],
    sections: [
      { h: "收集什么，不收集什么", p: ["本站没有用户账号，也没有广告。选型在你的浏览器里计算，本站的服务器收不到你填的参数。"] },
      { h: "访问统计", p: ["公开网站用 Microsoft Clarity 统计访问量，了解页面怎么被使用。它会设置 Cookie，记录打开的页面、点击和滚动，也可能看到页面上显示的内容。这些数据由微软按它自己的隐私声明处理。", "在本机运行的页面、AI 选型插件自带的离线页面，以及从插件打开的选型页，都不加载 Clarity。"] },
      { h: "留在你浏览器里的内容", p: ["你选的语言、深浅色和计算过程是否展开，保存在浏览器的本地存储里。语言另存一份在 Cookie 里，只用来记住语言。", "表单里的数值保存在当前标签页的会话存储（sessionStorage）里，刷新页面后会保留同一个选型，关闭标签页即清除，不会发到服务器，也不会写进地址栏或浏览器历史。从 AI 插件打开的链接会在“#”后带入参数，页面读取后会立即从地址栏清掉。", "你可以随时在浏览器设置里清除本站的数据。"] },
      { h: "AI 选型插件", p: ["插件在你自己的电脑上计算，不会把你的参数发给作者。", "插件启动时和之后每天一次，会向 GitHub（连不上时改问 npm）查询最新版本号。请求里不带你的任何参数。设置环境变量 OLTC_NO_UPDATE_CHECK=1 可以关掉。", "你在 AI 助手里输入的内容，由该 AI 服务按它自己的条款处理，不在本站的控制范围内。"] },
      { h: "托管", p: ["网页由 Vercel 和 GitHub Pages 托管。它们可能按各自的政策记录 IP 地址、浏览器类型和访问时间等常规技术数据。字体和脚本都由本站提供，只有 Clarity 的脚本来自微软。"] },
      { h: "联系", p: ["隐私方面的问题，欢迎来信。"], mail: true },
    ],
  },
  en: {
    title: "Privacy",
    lead: "What the site collects, what it does not, and where your values stay.",
    summary: [
      { icon: "noAds", text: "No accounts. No ads." },
      { icon: "local", text: "The selection runs in your browser or on your computer. Your values are not sent to the author." },
      { icon: "chart", text: "The public site counts visits with Microsoft Clarity. The plugin does not." },
    ],
    sections: [
      { h: "What is collected, and what is not", p: ["There are no user accounts and no ads. The selection runs in your browser, so the site’s servers never receive the values you enter."] },
      { h: "Visit statistics", p: ["The public site uses Microsoft Clarity to count visits and see how the page is used. It sets cookies, records the pages opened, clicks and scrolling, and may see what the page shows. Microsoft handles that data under its own privacy statement.", "Clarity does not load on a page run on your own computer, in the offline page that comes with the AI Agent Plugin, or on a selection page the plugin opens."] },
      { h: "What stays in your browser", p: ["Your language, light or dark theme and whether the working is open are kept in the browser’s local storage. The language is also kept in a cookie, used only to remember it.", "The form values are kept in this tab’s session storage, so a reload keeps the same selection and closing the tab clears them. They are never sent to a server and do not stay in the address bar or browser history. A link opened from an AI plugin carries the form after “#”, which the page clears from the address right after reading.", "You can clear this site’s data in your browser settings at any time."] },
      { h: "The AI Agent Plugin", p: ["The plugin calculates on your own computer and does not send your values to the author.", "When it starts, and once a day after that, it asks GitHub (or npm, if GitHub cannot be reached) for the latest version number. The request carries none of your values. Set the environment variable OLTC_NO_UPDATE_CHECK=1 to turn it off.", "What you type into an AI assistant is handled by that AI service under its own terms, outside this site’s control."] },
      { h: "Hosting", p: ["The site is hosted on Vercel and GitHub Pages. They may log standard technical data such as IP address, browser type and time of request, under their own policies. Fonts and scripts come from this site, except the Clarity script, which comes from Microsoft."] },
      { h: "Contact", p: ["Privacy questions:"], mail: true },
    ],
  },
  vi: {
    title: "Quyền riêng tư",
    lead: "Trang này thu thập gì, không thu thập gì, và các giá trị của bạn nằm ở đâu.",
    summary: [
      { icon: "noAds", text: "Không có tài khoản. Không có quảng cáo." },
      { icon: "local", text: "Việc chọn chạy trong trình duyệt hoặc trên máy của bạn. Giá trị của bạn không gửi cho tác giả." },
      { icon: "chart", text: "Trang công khai đếm lượt truy cập bằng Microsoft Clarity. Plugin thì không." },
    ],
    sections: [
      { h: "Thu thập gì và không thu thập gì", p: ["Không có tài khoản người dùng và không có quảng cáo. Việc chọn chạy trong trình duyệt của bạn, nên máy chủ của trang không nhận được các giá trị bạn nhập."] },
      { h: "Thống kê truy cập", p: ["Trang công khai dùng Microsoft Clarity để đếm lượt truy cập và xem trang được dùng thế nào. Clarity đặt cookie, ghi lại các trang được mở, lượt nhấp và thao tác cuộn, và có thể thấy nội dung hiển thị trên trang. Microsoft xử lý dữ liệu đó theo tuyên bố quyền riêng tư của mình.", "Clarity không tải trên trang chạy trên máy của bạn, trong trang ngoại tuyến đi kèm Plugin AI, hoặc trên trang chọn mà plugin mở ra."] },
      { h: "Những gì nằm trong trình duyệt", p: ["Ngôn ngữ, giao diện sáng hoặc tối và việc mở phần tính toán được lưu trong bộ nhớ cục bộ của trình duyệt. Ngôn ngữ còn được lưu trong một cookie, chỉ để ghi nhớ ngôn ngữ.", "Các giá trị biểu mẫu được giữ trong bộ nhớ phiên (sessionStorage) của thẻ hiện tại, nên tải lại vẫn giữ cùng lựa chọn và đóng thẻ sẽ xóa đi. Dữ liệu này không gửi tới máy chủ và không ở lại trên thanh địa chỉ hay lịch sử trình duyệt. Liên kết mở từ plugin AI mang tham số sau dấu “#” và trang sẽ xóa ngay sau khi đọc.", "Bạn có thể xóa dữ liệu của trang này trong cài đặt trình duyệt bất cứ lúc nào."] },
      { h: "Plugin AI", p: ["Plugin tính toán trên máy của bạn và không gửi giá trị của bạn cho tác giả.", "Khi khởi động và sau đó mỗi ngày một lần, plugin hỏi GitHub (hoặc npm nếu không kết nối được GitHub) số phiên bản mới nhất. Yêu cầu này không mang theo giá trị nào của bạn. Đặt biến môi trường OLTC_NO_UPDATE_CHECK=1 để tắt.", "Những gì bạn nhập vào trợ lý AI do dịch vụ AI đó xử lý theo điều khoản riêng của họ, ngoài phạm vi kiểm soát của trang này."] },
      { h: "Lưu trữ", p: ["Trang được lưu trữ trên Vercel và GitHub Pages. Họ có thể ghi lại dữ liệu kỹ thuật thông thường như địa chỉ IP, loại trình duyệt và thời điểm truy cập, theo chính sách riêng. Phông chữ và mã lệnh đều do trang này cung cấp, trừ mã lệnh Clarity đến từ Microsoft."] },
      { h: "Liên hệ", p: ["Câu hỏi về quyền riêng tư:"], mail: true },
    ],
  },
  es: {
    title: "Privacidad",
    lead: "Qué recoge el sitio, qué no, y dónde quedan sus valores.",
    summary: [
      { icon: "noAds", text: "Sin cuentas. Sin anuncios." },
      { icon: "local", text: "La selección se calcula en su navegador o en su equipo. Sus valores no se envían al autor." },
      { icon: "chart", text: "El sitio público cuenta visitas con Microsoft Clarity. El complemento no." },
    ],
    sections: [
      { h: "Qué se recoge y qué no", p: ["No hay cuentas de usuario ni anuncios. La selección se hace en su navegador, así que los servidores del sitio no reciben los valores que introduce."] },
      { h: "Estadísticas de visitas", p: ["El sitio público usa Microsoft Clarity para contar visitas y ver cómo se usa la página. Clarity instala cookies, registra las páginas abiertas, los clics y el desplazamiento, y puede ver lo que muestra la página. Microsoft trata esos datos según su propia declaración de privacidad.", "Clarity no se carga en una página ejecutada en su propio equipo, en la página sin conexión que trae el complemento AI ni en una página de selección que abra el complemento."] },
      { h: "Lo que queda en su navegador", p: ["El idioma, el tema claro u oscuro y si el cálculo está abierto se guardan en el almacenamiento local del navegador. El idioma se guarda también en una cookie, solo para recordarlo.", "Los valores del formulario se guardan en el almacenamiento de sesión (sessionStorage) de esta pestaña, de modo que al recargar se mantiene la selección y al cerrar la pestaña se borran. Nunca se envían a un servidor ni quedan en la barra de direcciones o el historial. Si abre un enlace desde un complemento AI, la página lee los valores tras «#» y los borra enseguida de la dirección.", "Puede borrar los datos de este sitio en los ajustes del navegador cuando quiera."] },
      { h: "El complemento AI", p: ["El complemento calcula en su propio equipo y no envía sus valores al autor.", "Al arrancar, y después una vez al día, pregunta a GitHub (o a npm si GitHub no responde) cuál es la última versión. La petición no lleva ninguno de sus valores. Se desactiva con la variable de entorno OLTC_NO_UPDATE_CHECK=1.", "Lo que escribe en un asistente de IA lo trata ese servicio de IA según sus propias condiciones, fuera del control de este sitio."] },
      { h: "Alojamiento", p: ["El sitio está alojado en Vercel y GitHub Pages. Pueden registrar datos técnicos habituales, como la dirección IP, el tipo de navegador y la hora de la petición, según sus propias políticas. Las fuentes y los scripts vienen de este sitio, salvo el script de Clarity, que viene de Microsoft."] },
      { h: "Contacto", p: ["Preguntas sobre privacidad:"], mail: true },
    ],
  },
  tr: {
    title: "Gizlilik",
    lead: "Sitenin neyi topladığı, neyi toplamadığı ve değerlerinizin nerede kaldığı.",
    summary: [
      { icon: "noAds", text: "Hesap yok. Reklam yok." },
      { icon: "local", text: "Seçim tarayıcınızda veya bilgisayarınızda hesaplanır. Değerleriniz yazara gönderilmez." },
      { icon: "chart", text: "Herkese açık site ziyaretleri Microsoft Clarity ile sayar. Eklenti saymaz." },
    ],
    sections: [
      { h: "Ne toplanır, ne toplanmaz", p: ["Kullanıcı hesabı ve reklam yoktur. Seçim tarayıcınızda yapılır; bu yüzden sitenin sunucuları girdiğiniz değerleri hiç almaz."] },
      { h: "Ziyaret istatistikleri", p: ["Herkese açık site, ziyaretleri saymak ve sayfanın nasıl kullanıldığını görmek için Microsoft Clarity kullanır. Clarity çerez yerleştirir; açılan sayfaları, tıklamaları ve kaydırmayı kaydeder ve sayfada gösterilenleri görebilir. Microsoft bu verileri kendi gizlilik bildirimine göre işler.", "Clarity; kendi bilgisayarınızda çalışan bir sayfada, AI eklentisiyle gelen çevrimdışı sayfada ve eklentinin açtığı seçim sayfasında yüklenmez."] },
      { h: "Tarayıcınızda kalanlar", p: ["Dil, açık veya koyu tema ve hesaplamanın açık olup olmadığı tarayıcının yerel depolamasında tutulur. Dil ayrıca yalnızca hatırlamak için bir çerezde tutulur.", "Form değerleri bu sekmenin oturum depolamasında (sessionStorage) tutulur; yenilediğinizde aynı seçim kalır, sekmeyi kapattığınızda silinir. Bu veriler sunucuya gönderilmez, adres çubuğunda veya tarayıcı geçmişinde kalmaz. AI eklentisinden açılan bir bağlantı form verisini “#” sonrasında taşır; sayfa okuduktan hemen sonra adresten temizler.", "Bu sitenin verilerini tarayıcı ayarlarından istediğiniz zaman silebilirsiniz."] },
      { h: "AI eklentisi", p: ["Eklenti kendi bilgisayarınızda hesaplar ve değerlerinizi yazara göndermez.", "Başlarken ve sonra günde bir kez GitHub’a (GitHub’a ulaşılamazsa npm’e) en son sürüm numarasını sorar. Bu istek değerlerinizin hiçbirini taşımaz. OLTC_NO_UPDATE_CHECK=1 ortam değişkeniyle kapatılır.", "Bir AI asistanına yazdıklarınızı o AI hizmeti kendi koşullarına göre işler; bu, sitenin denetimi dışındadır."] },
      { h: "Barındırma", p: ["Site Vercel ve GitHub Pages üzerinde barındırılır. Bunlar kendi politikalarına göre IP adresi, tarayıcı türü ve istek zamanı gibi standart teknik verileri kaydedebilir. Yazı tipleri ve betikler bu siteden gelir; yalnızca Clarity betiği Microsoft’tan gelir."] },
      { h: "İletişim", p: ["Gizlilikle ilgili sorular için:"], mail: true },
    ],
  },
  id: {
    title: "Privasi",
    lead: "Apa yang dikumpulkan situs ini, apa yang tidak, dan di mana nilai Anda tersimpan.",
    summary: [
      { icon: "noAds", text: "Tanpa akun. Tanpa iklan." },
      { icon: "local", text: "Pemilihan dihitung di peramban atau komputer Anda. Nilai Anda tidak dikirim ke penulis." },
      { icon: "chart", text: "Situs publik menghitung kunjungan dengan Microsoft Clarity. Plugin tidak." },
    ],
    sections: [
      { h: "Apa yang dikumpulkan dan yang tidak", p: ["Tidak ada akun pengguna dan tidak ada iklan. Pemilihan berjalan di peramban Anda, sehingga server situs tidak pernah menerima nilai yang Anda masukkan."] },
      { h: "Statistik kunjungan", p: ["Situs publik memakai Microsoft Clarity untuk menghitung kunjungan dan melihat cara halaman digunakan. Clarity memasang cookie, mencatat halaman yang dibuka, klik, dan gulir, serta dapat melihat apa yang ditampilkan halaman. Microsoft mengelola data itu sesuai pernyataan privasinya sendiri.", "Clarity tidak dimuat di halaman yang berjalan di komputer Anda sendiri, di halaman luring bawaan plugin AI, atau di halaman pemilihan yang dibuka plugin."] },
      { h: "Yang tersimpan di peramban Anda", p: ["Bahasa, tema terang atau gelap, dan terbuka-tidaknya perhitungan disimpan di penyimpanan lokal peramban. Bahasa juga disimpan dalam cookie, hanya untuk mengingatnya.", "Nilai formulir disimpan di penyimpanan sesi (sessionStorage) tab ini, sehingga memuat ulang tetap menjaga pilihan yang sama dan menutup tab akan menghapusnya. Nilai ini tidak pernah dikirim ke server dan tidak menetap di bilah alamat maupun riwayat peramban. Tautan yang dibuka dari plugin AI membawa nilai setelah “#”, lalu halaman langsung menghapusnya dari alamat setelah dibaca.", "Anda dapat menghapus data situs ini di pengaturan peramban kapan saja."] },
      { h: "Plugin AI", p: ["Plugin menghitung di komputer Anda sendiri dan tidak mengirim nilai Anda ke penulis.", "Saat mulai, lalu sekali sehari, plugin menanyakan nomor versi terbaru ke GitHub (atau npm bila GitHub tidak terjangkau). Permintaan ini tidak membawa nilai Anda sama sekali. Matikan dengan variabel lingkungan OLTC_NO_UPDATE_CHECK=1.", "Apa yang Anda ketik di asisten AI diproses oleh layanan AI itu sesuai ketentuannya sendiri, di luar kendali situs ini."] },
      { h: "Hosting", p: ["Situs di-hosting di Vercel dan GitHub Pages. Mereka dapat mencatat data teknis biasa seperti alamat IP, jenis peramban, dan waktu permintaan, sesuai kebijakan masing-masing. Font dan skrip berasal dari situs ini, kecuali skrip Clarity yang berasal dari Microsoft."] },
      { h: "Kontak", p: ["Pertanyaan tentang privasi:"], mail: true },
    ],
  },
};
