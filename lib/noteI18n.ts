import type { Lang } from "./i18n";

/**
 * Engine and duty notes are written in Chinese and English. The other UI
 * languages translate the English text by template here, so the engine keeps
 * one source per note. A note with no template stays in English.
 */
type Tr = Record<"vi" | "es" | "tr" | "id", string>;
type Rule = [RegExp, (m: RegExpMatchArray) => Tr];

/** Mounting + arc medium words in the engine's no-result lines (limitScope). */
const SCOPE: Record<string, Tr> = {
  "in-tank vacuum": { vi: "chân không trong thùng", es: "de vacío en cuba", tr: "kazan içi vakum", id: "vakum dalam tangki" },
  "in-tank oil": { vi: "dầu trong thùng", es: "en aceite en cuba", tr: "kazan içi yağlı", id: "minyak dalam tangki" },
  "on-tank vacuum": { vi: "chân không ngoài thùng", es: "de vacío fuera de cuba", tr: "kazan dışı vakum", id: "vakum luar tangki" },
  "on-tank oil": { vi: "dầu ngoài thùng", es: "en aceite fuera de cuba", tr: "kazan dışı yağlı", id: "minyak luar tangki" },
  "in-tank": { vi: "trong thùng", es: "en cuba", tr: "kazan içi", id: "dalam tangki" },
  "on-tank": { vi: "ngoài thùng", es: "fuera de cuba", tr: "kazan dışı", id: "luar tangki" },
  "dry-type": { vi: "kiểu khô", es: "de tipo seco", tr: "kuru tip", id: "tipe kering" },
  reactor: { vi: "kiểu điện kháng", es: "de reactancia", tr: "reaktör tipi", id: "tipe reaktor" },
  OCTC: { vi: "không tải (OCTC)", es: "sin tensión (OCTC)", tr: "yüksüz (OCTC)", id: "tanpa beban (OCTC)" },
};
const SCOPE_RE = Object.keys(SCOPE)
  .sort((a, b) => b.length - a.length)
  .join("|");
const sc = (en: string) => SCOPE[en];

/** Words inside the maker-review list (engine `review`). */
const REVIEW_ITEM: Record<keyof Tr, Array<[string, string]>> = {"vi":[["selector grade","cấp bộ chọn"]],"es":[["selector grade","grado"]],"tr":[["selector grade","seçici sınıfı"]],"id":[["selector grade","kelas selektor"]]};

const RULES: Rule[] = [
  [
    /^CVT is a linear-regulation type \(brochure\)\. Engineering must confirm it for this range\.$/,
    () => ({
      vi: `CVT là kiểu điều chỉnh tuyến tính (catalogue): kỹ thuật phải xác nhận cho dải này.`,
      es: `CVT es de regulación lineal (catálogo): ingeniería debe confirmarlo.`,
      tr: `CVT doğrusal ayar tipidir (katalog): bu aralık için mühendislik onaylamalı.`,
      id: `CVT bertipe regulasi linear (katalog): teknik harus mengonfirmasi.`,
    }),
  ],
  // Engine cautions. The 1% over-rating note went with the tolerance
  // (2026-11-04 audit D2: IEC 60214-2 says "not less than").
  [
    /^Step voltage not given: step-voltage and step-capacity limits were not checked\.$/,
    () => ({
      vi: `Chưa cho điện áp nấc: chưa kiểm tra giới hạn điện áp nấc và công suất nấc.`,
      es: `Sin tensión de escalón: límites de tensión y potencia de escalón sin comprobar.`,
      tr: `Kademe gerilimi verilmedi: kademe gerilimi ve gücü sınırları kontrol edilmedi.`,
      id: `Tegangan tap tidak diberikan: batas tegangan dan daya tap tidak diperiksa.`,
    }),
  ],

  [
    /^Tap code (\S+) is not a standard brochure diagram: an engineer must confirm it\.$/,
    (m) => ({
      vi: `Mã nấc ${m[1]} không theo sơ đồ chuẩn: kỹ sư phải xác nhận.`,
      es: `El código ${m[1]} no es un esquema estándar: debe confirmarlo un ingeniero.`,
      tr: `${m[1]} kademe kodu standart şema değil: bir mühendis onaylamalı.`,
      id: `Kode tap ${m[1]} bukan diagram standar: harus dikonfirmasi insinyur.`,
    }),
  ],

  [
    /^Compound types carry no selector grade: set the grade (\S+) back to Auto, or pick the combined construction\.$/,
    (m) => ({
      vi: `Loại phức hợp không có cấp bộ chọn nấc: đặt cấp ${m[1]} về Tự động, hoặc chọn kết cấu tổ hợp.`,
      es: `Los tipos compuestos no llevan grado de selector: vuelva el grado ${m[1]} a Automático o elija la construcción combinada.`,
      tr: `Bileşik tiplerde seçici sınıfı yoktur: ${m[1]} sınıfını Otomatik'e alın veya kombine yapıyı seçin.`,
      id: `Tipe kompon tidak memiliki kelas selektor: kembalikan kelas ${m[1]} ke Otomatis, atau pilih konstruksi kombinasi.`,
    }),
  ],
  [
    /^No type with a selector grade fits this mounting \/ medium: set the grade (\S+) back to Auto\.$/,
    (m) => ({
      vi: `Không có loại có cấp bộ chọn nấc cho kiểu lắp / môi chất này: đặt cấp ${m[1]} về Tự động.`,
      es: `Ningún tipo con grado de selector sirve para este montaje / medio: vuelva el grado ${m[1]} a Automático.`,
      tr: `Bu montaj / ortam için seçici sınıflı tip yok: ${m[1]} sınıfını Otomatik'e alın.`,
      id: `Tidak ada tipe berkelas selektor untuk pemasangan / media ini: kembalikan kelas ${m[1]} ke Otomatis.`,
    }),
  ],
  [
    /^Selector grade raised from (\S+) to (\S+) \(Um ([\d.]+) kV \/ stated insulation\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn nấc nâng từ ${m[1]} lên ${m[2]} (Um ${m[3]} kV hoặc cách điện đã nêu).`,
      es: `Grado del selector elevado de ${m[1]} a ${m[2]} (Um ${m[3]} kV o aislamiento indicado).`,
      tr: `Seçici sınıfı ${m[1]}'den ${m[2]}'ye yükseltildi (Um ${m[3]} kV veya belirtilen yalıtım).`,
      id: `Kelas selektor dinaikkan dari ${m[1]} ke ${m[2]} (Um ${m[3]} kV atau isolasi yang dinyatakan).`,
    }),
  ],
  [
    /^(\S+) across-tap withstand is not in the catalogue data: across-tap stress not checked\.$/,
    (m) => ({
      vi: `Khả năng chịu đựng giữa các nấc của ${m[1]} không có trong catalogue: chưa kiểm tra cách điện giữa các nấc.`,
      es: `La rigidez entre tomas de ${m[1]} no figura en el catálogo: no se comprobó el aislamiento entre tomas.`,
      tr: `${m[1]} için kademeler arası dayanım katalogda yok: kademeler arası yalıtım kontrol edilmedi.`,
      id: `Ketahanan antar-tap ${m[1]} tidak ada di data katalog: isolasi antar-tap tidak diperiksa.`,
    }),
  ],
  // 2026-11-04 r2 engine track (ENGINE-1/2/3, ORDERS-1/9)
  [
    /^Selector grade (\S+) from the stated across-tap values \(Um ([\d.]+) kV default: (\S+)\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} theo cách điện giữa nấc đã cho (mặc định Um ${m[2]} kV: ${m[3]}).`,
      es: `Grado ${m[1]} según el aislamiento entre tomas (por defecto Um ${m[2]} kV: ${m[3]}).`,
      tr: `Seçici sınıfı ${m[1]}, verilen kademeler arası yalıtımdan (Um ${m[2]} kV: ${m[3]}).`,
      id: `Kelas selektor ${m[1]} dari isolasi antar-tap (bawaan Um ${m[2]} kV: ${m[3]}).`,
    }),
  ],

  [
    /^Selector grade (\S+), picked by hand, is below the usual (\S+) for Um ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} chọn tay, thấp hơn mức thường ${m[2]} của Um ${m[3]} kV.`,
      es: `Grado ${m[1]} elegido a mano, bajo el habitual ${m[2]} para Um ${m[3]} kV.`,
      tr: `Elle seçilen ${m[1]} sınıfı, Um ${m[3]} kV için olağan ${m[2]} sınıfının altında.`,
      id: `Kelas ${m[1]} dipilih manual, di bawah kelas biasa ${m[2]} untuk Um ${m[3]} kV.`,
    }),
  ],

  [
    /^Selector grade raised one step to (\S+): winding of 330 kV class or above\.$/,
    (m) => ({
      vi: `Cấp bộ chọn nấc nâng một bậc lên ${m[1]}: cuộn dây cấp 330 kV trở lên.`,
      es: `Grado del selector elevado un escalón a ${m[1]}: devanado de clase 330 kV o superior.`,
      tr: `Seçici sınıfı bir kademe ${m[1]}'ye yükseltildi: 330 kV sınıfı ve üzeri sargı.`,
      id: `Kelas selektor dinaikkan satu tingkat ke ${m[1]}: belitan kelas 330 kV ke atas.`,
    }),
  ],
  [
    /^Positions must be a whole number of at least 2\.$/,
    () => ({
      vi: "Số vị trí phải là số nguyên, ít nhất là 2.",
      es: "El número de posiciones debe ser un entero de al menos 2.",
      tr: "Kademe sayısı en az 2 olan bir tam sayı olmalı.",
      id: "Jumlah posisi harus bilangan bulat, paling sedikit 2.",
    }),
  ],
  [
    /^Contact (\S+) covers (\d+) positions; (\d+) were asked\.$/,
    (m) => ({
      vi: `Tiếp điểm ${m[1]} chỉ có ${m[2]} vị trí; yêu cầu ${m[3]}.`,
      es: `El contacto ${m[1]} cubre ${m[2]} posiciones; se pidieron ${m[3]}.`,
      tr: `${m[1]} kontağı ${m[2]} kademeyi karşılar; ${m[3]} istendi.`,
      id: `Kontak ${m[1]} mencakup ${m[2]} posisi; yang diminta ${m[3]}.`,
    }),
  ],
  [
    /^(\S+) drum OCTC is sold for star \(Y\) points only; for delta \(D\) use a cage type\.$/,
    (m) => ({
      vi: `${m[1]} kiểu trống (OCTC) chỉ bán cho điểm sao (Y); với tam giác (D) hãy dùng kiểu lồng.`,
      es: `${m[1]} de tambor (OCTC) solo se vende para puntos en estrella (Y); para triángulo (D) use un tipo de jaula.`,
      tr: `${m[1]} tambur tipi (OCTC) yalnız yıldız (Y) noktası için satılır; üçgen (D) için kafes tipi kullanın.`,
      id: `${m[1]} tipe drum (OCTC) hanya dijual untuk titik bintang (Y); untuk delta (D) gunakan tipe sangkar.`,
    }),
  ],
  // 2026-11-04 r3 engine track (ENGINE-6/7/8/10)
  [
    /^(\S+) drum OCTC is sold for star \(Y\) points only\.$/,
    (m) => ({
      vi: `${m[1]} kiểu trống (OCTC) chỉ bán cho điểm sao (Y).`,
      es: `${m[1]} de tambor (OCTC) solo se vende para puntos en estrella (Y).`,
      tr: `${m[1]} tambur tipi (OCTC) yalnız yıldız (Y) noktası için satılır.`,
      id: `${m[1]} tipe drum (OCTC) hanya dijual untuk titik bintang (Y).`,
    }),
  ],
  [
    /^No ([\d.]+) kV list row covers this duty: next class ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Không có dòng ${m[1]} kV nào đáp ứng: lên cấp ${m[2]} kV.`,
      es: `Ninguna fila de ${m[1]} kV cubre este servicio: siguiente clase ${m[2]} kV.`,
      tr: `Bu görevi karşılayan ${m[1]} kV satırı yok: bir üst sınıf ${m[2]} kV.`,
      id: `Tak ada baris ${m[1]} kV yang memenuhi: kelas berikutnya ${m[2]} kV.`,
    }),
  ],

  [
    /^Phase-to-phase insulation above Y neutral \(([\d.]+)\/([\d.]+) kV\): switched to D \(([\d.]+)\/([\d.]+) kV\)\.$/,
    (m) => ({
      vi: `Cách điện pha-pha vượt trung tính Y (${m[1]}/${m[2]} kV): chuyển sang D (${m[3]}/${m[4]} kV).`,
      es: `Aislamiento entre fases sobre neutro Y (${m[1]}/${m[2]} kV): cambiado a D (${m[3]}/${m[4]} kV).`,
      tr: `Fazlar arası yalıtım Y nötrü aşıyor (${m[1]}/${m[2]} kV): D'ye geçildi (${m[3]}/${m[4]} kV).`,
      id: `Isolasi antar-fasa melebihi netral Y (${m[1]}/${m[2]} kV): beralih ke D (${m[3]}/${m[4]} kV).`,
    }),
  ],

  [
    /^Stated internal insulation \(a \/ b\) is above every off-circuit type that fits this duty\. Contact engineering\.$/,
    () => ({
      vi: "Cách điện bên trong đã nêu (a / b) vượt mọi mẫu không tải đáp ứng chế độ này. Hãy liên hệ kỹ thuật.",
      es: "El aislamiento interno indicado (a / b) supera todos los modelos sin carga para este servicio. Consulte a ingeniería.",
      tr: "Belirtilen iç yalıtım (a / b) bu göreve uyan tüm yüksüz tiplerin üzerinde. Mühendislikle görüşün.",
      id: "Isolasi internal yang dinyatakan (a / b) melampaui semua tipe tanpa beban yang sesuai. Hubungi teknik.",
    }),
  ],
  [
    /^Stated internal insulation is above every catalogue type that fits this duty\. Contact engineering\.$/,
    () => ({
      vi: "Cách điện bên trong đã nêu vượt mọi mẫu catalogue đáp ứng chế độ này. Hãy liên hệ kỹ thuật.",
      es: "El aislamiento interno indicado supera todos los modelos de catálogo para este servicio. Consulte a ingeniería.",
      tr: "Belirtilen iç yalıtım bu göreve uyan tüm katalog tiplerinin üzerinde. Mühendislikle görüşün.",
      id: "Isolasi internal yang dinyatakan melampaui semua tipe katalog yang sesuai. Hubungi teknik.",
    }),
  ],
  [
    /^Selector grade (\S+) from the stated across-tap (.+) kV \(330 kV-class step gives (\S+)\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} theo cách điện giữa nấc ${m[2]} kV (cấp 330 kV cho ${m[3]}).`,
      es: `Grado ${m[1]} por el aislamiento entre tomas ${m[2]} kV (clase 330 kV: ${m[3]}).`,
      tr: `Seçici sınıfı ${m[1]}, kademeler arası ${m[2]} kV'ye göre (330 kV sınıfı: ${m[3]}).`,
      id: `Kelas selektor ${m[1]} dari isolasi antar-tap ${m[2]} kV (kelas 330 kV: ${m[3]}).`,
    }),
  ],

  [
    /^Minus range ([\d.]+)% is unusually large: lowest-tap current ([\d.]+) A, check the OS\.$/,
    (m) => ({
      vi: `Dải nấc âm ${m[1]}% lớn bất thường: dòng nấc thấp nhất ${m[2]} A, kiểm tra OS.`,
      es: `Rango negativo de ${m[1]}% inusual: corriente en la toma más baja ${m[2]} A, revise la OS.`,
      tr: `Eksi aralık %${m[1]} çok büyük: en düşük kademe akımı ${m[2]} A, OS'yi kontrol edin.`,
      id: `Rentang minus ${m[1]}% luar biasa besar: arus tap terendah ${m[2]} A, periksa OS.`,
    }),
  ],

  [
    /^Selector grade raised to (\S+): (\S+) is usual on Turkish 110 kV-class neutrals \((\S+) also fits\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn nâng lên ${m[1]}: thường dùng ở trung tính 110 kV Thổ Nhĩ Kỳ (${m[3]} cũng đủ).`,
      es: `Grado elevado a ${m[1]}: habitual en neutros de 110 kV en Turquía (${m[3]} también sirve).`,
      tr: `Seçici sınıfı ${m[1]}: Türkiye'de 110 kV nötrlerde olağan (${m[3]} de uygun).`,
      id: `Kelas selektor ${m[1]}: lazim untuk netral 110 kV di Turki (${m[3]} juga cukup).`,
    }),
  ],

  [
    /^Minus range ≥ 100%\.$/,
    () => ({
      vi: "Dải nấc âm ≥ 100%.",
      es: "Rango negativo ≥ 100%.",
      tr: "Eksi kademe aralığı ≥ %100.",
      id: "Rentang minus ≥ 100%.",
    }),
  ],
  // Duty notes (lib/transformer.ts)
  [
    /^No neutral insulation: Um 40\.5 kV auto-filled; many projects ask for 72\.5 kV\.$/,
    () => ({
      vi: `Thiếu cách điện trung tính: tự điền Um 40.5 kV; nhiều dự án yêu cầu 72.5 kV.`,
      es: `Neutro sin dato: Um 40.5 kV automático; muchos proyectos piden 72.5 kV.`,
      tr: `Nötr yalıtımı yok: Um 40.5 kV otomatik girildi; çoğu proje 72.5 kV ister.`,
      id: `Isolasi netral kosong: Um 40.5 kV otomatis; banyak proyek meminta 72.5 kV.`,
    }),
  ],

  [
    /^No neutral insulation: Um ([\d.]+) kV, as usual in Italy \(some use 72\.5 kV\)\.$/,
    (m) => ({
      vi: `Thiếu cách điện trung tính: Um ${m[1]} kV theo thông lệ Ý (có nơi dùng 72.5 kV).`,
      es: `Neutro sin dato: Um ${m[1]} kV, lo habitual en Italia (algunos usan 72.5 kV).`,
      tr: `Nötr yalıtımı yok: İtalya'daki gibi Um ${m[1]} kV (bazıları 72.5 kV kullanır).`,
      id: `Isolasi netral kosong: Um ${m[1]} kV, lazim di Italia (ada yang 72.5 kV).`,
    }),
  ],

  [
    /^No neutral insulation: Um ([\d.]+) kV, as usual in Turkey\.$/,
    (m) => ({
      vi: `Thiếu cách điện trung tính: Um ${m[1]} kV theo thông lệ Thổ Nhĩ Kỳ.`,
      es: `Neutro sin dato: Um ${m[1]} kV, lo habitual en Turquía.`,
      tr: `Nötr yalıtımı yok: Türkiye'deki gibi Um ${m[1]} kV.`,
      id: `Isolasi netral kosong: Um ${m[1]} kV, lazim di Turki.`,
    }),
  ],

  [
    /^No neutral insulation: Um ([\d.]+) kV auto-filled; many projects use 72\.5 kV\.$/,
    (m) => ({
      vi: `Thiếu cách điện trung tính: tự điền Um ${m[1]} kV; nhiều dự án dùng 72.5 kV.`,
      es: `Neutro sin dato: Um ${m[1]} kV automático; muchos proyectos usan 72.5 kV.`,
      tr: `Nötr yalıtımı yok: Um ${m[1]} kV girildi; birçok proje 72.5 kV kullanır.`,
      id: `Isolasi netral kosong: Um ${m[1]} kV otomatis; banyak proyek memakai 72.5 kV.`,
    }),
  ],

  [
    /^MV line: no earth insulation given, Um ([\d.]+) kV auto-filled\.$/,
    (m) => ({
      vi: `Đường dây trung áp: chưa có cách điện với đất, tự điền Um ${m[1]} kV.`,
      es: `Línea de MT: sin aislamiento a tierra, Um ${m[1]} kV automático.`,
      tr: `OG hattı: toprak yalıtımı yok, Um ${m[1]} kV otomatik girildi.`,
      id: `Saluran TM: isolasi ke tanah kosong, Um ${m[1]} kV otomatis.`,
    }),
  ],
  [
    /^Series winding MV end: no earth insulation given, Um ([\d.]+) kV auto-filled\.$/,
    (m) => ({
      vi: `Đầu trung áp cuộn nối tiếp, chưa có cách điện với đất: tự điền Um ${m[1]} kV.`,
      es: `Extremo MT del devanado serie sin aislamiento a tierra: Um ${m[1]} kV automático.`,
      tr: `Seri sargı OG ucu, toprak yalıtımı yok: Um ${m[1]} kV otomatik girildi.`,
      id: `Ujung TM belitan seri, isolasi ke tanah kosong: Um ${m[1]} kV otomatis.`,
    }),
  ],
  [
    /^Neutral-end taps: variable flux, sized on the worst tap; check the maker's table\.$/,
    () => ({
      vi: `Điều áp ở trung tính: từ thông thay đổi, tính ở nấc xấu nhất; đối chiếu bảng nấc.`,
      es: `Flujo variable en el neutro: se usa la peor toma; vea la tabla del fabricante.`,
      tr: `Nötr ucunda değişken akı: en kötü kademe alındı; üretici tablosuna bakın.`,
      id: `Fluks variabel di netral: dihitung pada tap terburuk; cek tabel tap pabrikan.`,
    }),
  ],

  [
    /^Autotransformer Ust (\d+) V at the rated tap; this type stops at (\d+) V\.$/,
    (m) => ({
      vi: `Ust MBA tự ngẫu ở nấc định mức là ${m[1]} V; loại này chỉ chịu đến ${m[2]} V.`,
      es: `Ust del autotransformador: ${m[1]} V en la toma nominal; este tipo llega a ${m[2]} V.`,
      tr: `Ototrafo Ust anma kademesinde ${m[1]} V; bu tip en fazla ${m[2]} V taşır.`,
      id: `Ust autotrafo ${m[1]} V pada tap pengenal; tipe ini hanya sampai ${m[2]} V.`,
    }),
  ],

  [
    /^OS Imax ([\d.]+) A is below the rated current: sized on ([\d.]+) A calculated\. Check the OS\.$/,
    (m) => ({
      vi: `Imax OS ${m[1]} A thấp hơn dòng định mức: chọn theo ${m[2]} A tính được. Kiểm tra OS.`,
      es: `Imax de la OS ${m[1]} A bajo la nominal: dimensionado con ${m[2]} A calculados. Revise la OS.`,
      tr: `OS Imax ${m[1]} A anma akımının altında: hesaplanan ${m[2]} A ile seçildi. OS'yi kontrol edin.`,
      id: `Imax OS ${m[1]} A di bawah arus pengenal: dipilih pada ${m[2]} A hitungan. Periksa OS.`,
    }),
  ],

  [
    /^OS Imax ([\d.]+) A < ([\d.]+) A calculated: read as capped below −([\d.]+)%, sized on the OS\.$/,
    (m) => ({
      vi: `Imax OS ${m[1]} A < ${m[2]} A tính được: coi như giới hạn dưới −${m[3]}%, chọn theo OS.`,
      es: `Imax de la OS ${m[1]} A < ${m[2]} A calculados: limitada bajo −${m[3]}%, según la OS.`,
      tr: `OS Imax ${m[1]} A < hesaplanan ${m[2]} A: −%${m[3]} altı sınırlı sayıldı, OS'ye göre.`,
      id: `Imax OS ${m[1]} A < ${m[2]} A hitungan: dianggap dibatasi di bawah −${m[3]}%, sesuai OS.`,
    }),
  ],

  [
    /^OS Imax ([\d.]+) A ≫ ([\d.]+) A calculated: line current or typo\? Sized on the OS\.$/,
    (m) => ({
      vi: `Imax OS ${m[1]} A ≫ ${m[2]} A tính được: dòng dây hay gõ nhầm? Chọn theo OS.`,
      es: `Imax de la OS ${m[1]} A ≫ ${m[2]} A calculados: ¿corriente de línea o errata? Según la OS.`,
      tr: `OS Imax ${m[1]} A ≫ hesaplanan ${m[2]} A: hat akımı mı, yazım hatası mı? OS'ye göre.`,
      id: `Imax OS ${m[1]} A ≫ ${m[2]} A hitungan: arus saluran atau salah ketik? Sesuai OS.`,
    }),
  ],

  [
    /^OS Ust (\d+) V is below the (\d+) V from the rating and step\. Sized on (\d+) V\.$/,
    (m) => ({
      vi: `Ust OS ${m[1]} V thấp hơn ${m[2]} V tính từ công suất và nấc. Chọn theo ${m[3]} V.`,
      es: `La Ust de la OS ${m[1]} V es menor que los ${m[2]} V calculados. Se usa ${m[3]} V.`,
      tr: `OS Ust ${m[1]} V, güç ve kademeden çıkan ${m[2]} V'un altında. ${m[3]} V ile seçildi.`,
      id: `Ust OS ${m[1]} V di bawah ${m[2]} V dari rating dan tap. Dipilih pada ${m[3]} V.`,
    }),
  ],

  [
    /^OS Ust (\d+) V looks like a line value \(phase step (\d+) V\)\. Sized on the OS figure\.$/,
    (m) => ({
      vi: `Ust OS ${m[1]} V giống điện áp dây (nấc pha ${m[2]} V). Chọn theo số OS.`,
      es: `La Ust de la OS ${m[1]} V parece de línea (escalón de fase ${m[2]} V). Según la OS.`,
      tr: `OS Ust ${m[1]} V hat değeri gibi (faz kademesi ${m[2]} V). OS değerine göre seçildi.`,
      id: `Ust OS ${m[1]} V seperti nilai saluran (tap fasa ${m[2]} V). Dipilih pada angka OS.`,
    }),
  ],

  // 2026-11-04 final ENGINE-12: the step a stated Ust implies.
  [
    /^OS Ust (\d+) V means ([\d.]+) % per step, not ([\d.]+) %: lowest tap sized on ([\d.]+) %\.$/,
    (m) => ({
      vi: `Ust OS ${m[1]} V ứng với ${m[2]} % mỗi nấc, không phải ${m[3]} %: nấc thấp nhất tính ${m[4]} %.`,
      es: `La Ust de la OS ${m[1]} V es ${m[2]} % por escalón, no ${m[3]} %: toma más baja a ${m[4]} %.`,
      tr: `OS Ust ${m[1]} V kademe başına %${m[2]}, %${m[3]} değil: en düşük kademe %${m[4]} ile.`,
      id: `Ust OS ${m[1]} V = ${m[2]} % per tap, bukan ${m[3]} %: tap terendah dihitung ${m[4]} %.`,
    }),
  ],

  [
    /^OS Ust (\d+) V means ([\d.]+) % per step, not the stated ([\d.]+) %\. Check the OS\.$/,
    (m) => ({
      vi: `Ust OS ${m[1]} V ứng với ${m[2]} % mỗi nấc, khác ${m[3]} % đã cho. Kiểm tra OS.`,
      es: `La Ust de la OS ${m[1]} V es ${m[2]} % por escalón, no el ${m[3]} % indicado. Revise la OS.`,
      tr: `OS Ust ${m[1]} V kademe başına %${m[2]}, belirtilen %${m[3]} değil. OS'yi kontrol edin.`,
      id: `Ust OS ${m[1]} V = ${m[2]} % per tap, bukan ${m[3]} % yang diberikan. Periksa OS.`,
    }),
  ],

  [
    /^Mid-winding: no earth insulation given, Um ([\d.]+) kV auto-filled from the line end\.$/,
    (m) => ({
      vi: `Giữa cuộn dây, chưa có cách điện với đất: tự điền Um ${m[1]} kV theo đầu dây.`,
      es: `Centro del devanado sin aislamiento a tierra: Um ${m[1]} kV, como en línea.`,
      tr: `Sargı ortası, toprak yalıtımı yok: hat ucuna göre Um ${m[1]} kV girildi.`,
      id: `Tengah belitan, isolasi ke tanah kosong: Um ${m[1]} kV seperti ujung saluran.`,
    }),
  ],

  [
    /^No neutral insulation: Um ([\d.]+) kV auto-filled\.$/,
    (m) => ({
      vi: `Thiếu cách điện trung tính: tự điền Um ${m[1]} kV.`,
      es: `Neutro sin dato: Um ${m[1]} kV automático.`,
      tr: `Nötr yalıtımı yok: Um ${m[1]} kV otomatik girildi.`,
      id: `Isolasi netral kosong: Um ${m[1]} kV otomatis.`,
    }),
  ],
  [
    /^Reference: (.+)\.$/,
    (m) => ({
      vi: `Tham khảo: ${m[1]}.`,
      es: `Referencia: ${m[1]}.`,
      tr: `Referans: ${m[1]}.`,
      id: `Referensi: ${m[1]}.`,
    }),
  ],
  // Engine errors
  [
    /^Enter rated through-current \(A\)\.$/,
    () => ({
      vi: "Nhập dòng điện định mức (A).",
      es: "Introduzca la corriente nominal (A).",
      tr: "Anma akımını girin (A).",
      id: "Masukkan arus pengenal (A).",
    }),
  ],
  [
    /^Enter highest voltage for equipment Um \(kV\)\.$/,
    () => ({
      vi: "Nhập điện áp cao nhất của thiết bị Um (kV).",
      es: "Introduzca la tensión más elevada del equipo Um (kV).",
      tr: "En yüksek donanım gerilimi Um'yi girin (kV).",
      id: "Masukkan tegangan tertinggi peralatan Um (kV).",
    }),
  ],
  [
    /^Step voltage must be a number ≥ 0 \(0 = not given\)\.$/,
    () => ({
      vi: "Điện áp nấc phải là số ≥ 0 (0 = chưa cho).",
      es: "La tensión de escalón debe ser un número ≥ 0 (0 = sin dato).",
      tr: "Kademe gerilimi ≥ 0 bir sayı olmalı (0 = verilmedi).",
      id: "Tegangan per tap harus angka ≥ 0 (0 = tidak diberikan).",
    }),
  ],
  [
    /^Earth insulation LI (\S+) \/ PF (\S+) kV is above every catalogue Um\. Contact engineering\.$/,
    (m) => ({
      vi: `Cách điện với đất xung sét ${m[1]} / tần số công nghiệp ${m[2]} kV vượt mọi cấp Um trong catalogue. Liên hệ kỹ thuật.`,
      es: `El aislamiento a tierra rayo ${m[1]} / frecuencia industrial ${m[2]} kV supera todas las Um del catálogo. Contacte con ingeniería.`,
      tr: `Toprağa yalıtım yıldırım ${m[1]} / şebeke frekansı ${m[2]} kV tüm katalog Um değerlerinin üzerinde. Mühendislikle görüşün.`,
      id: `Isolasi ke tanah impuls ${m[1]} / frekuensi daya ${m[2]} kV di atas semua Um katalog. Hubungi bagian teknik.`,
    }),
  ],
  [
    /^Autotransformers take combined types only: compound types \(CV\/CV2\/SV\) stop at 200 kV across the tap winding\.$/,
    () => ({
      vi: "Máy biến áp tự ngẫu chỉ dùng kiểu tổ hợp: kiểu phức hợp (CV/CV2/SV) chỉ chịu 200 kV qua cuộn điều chỉnh.",
      es: "Los autotransformadores solo admiten tipos combinados: los compuestos (CV/CV2/SV) llegan a 200 kV a través del devanado de regulación.",
      tr: "Ototransformatörler yalnızca kombine tip alır: kompound tipler (CV/CV2/SV) kademe sargısı boyunca 200 kV ile sınırlı.",
      id: "Autotransformator hanya memakai tipe kombinasi: tipe majemuk (CV/CV2/SV) terbatas 200 kV melintasi belitan tap.",
    }),
  ],
  [
    /^Tapped windings of 220 kV class and above take combined types only: compound types \(CV\/CV2\/SV\) stop at 200 kV across the tap winding\.$/,
    () => ({
      vi: "Cuộn điều áp cấp 220 kV trở lên chỉ dùng kiểu tổ hợp: kiểu phức hợp (CV/CV2/SV) chỉ chịu 200 kV qua cuộn điều chỉnh.",
      es: "Los devanados regulados de clase 220 kV o más solo admiten tipos combinados: los compuestos (CV/CV2/SV) llegan a 200 kV a través del devanado de regulación.",
      tr: "220 kV sınıfı ve üzeri kademeli sargılar yalnızca kombine tip alır: kompound tipler (CV/CV2/SV) kademe sargısı boyunca 200 kV ile sınırlı.",
      id: "Belitan bertap kelas 220 kV ke atas hanya memakai tipe kombinasi: tipe majemuk (CV/CV2/SV) terbatas 200 kV melintasi belitan tap.",
    }),
  ],
  [
    /^Maker review needed: (.+)\.$/,
    (m) => {
      const it = (l: keyof typeof REVIEW_ITEM) => REVIEW_ITEM[l].reduce((s, [a, b]) => s.split(a).join(b), m[1]!);
      return {
        vi: `Cần nhà sản xuất duyệt: ${it("vi")}.`,
        es: `Requiere revisión del fabricante: ${it("es")}.`,
        tr: `Üretici incelemesi gerekli: ${it("tr")}.`,
        id: `Perlu tinjauan pabrikan: ${it("id")}.`,
      };
    },
  ],

  [
    /^(Reversing|Coarse-fine): a tie-in resistor depends on the winding capacitances; give the regulating winding layout and capacitances with the inquiry\.$/,
    (m) => {
      const rev = m[1] === "Reversing";
      return {
        vi: `${rev ? "Điều chỉnh thuận nghịch" : "Điều chỉnh thô–tinh"}: cần điện trở ghim thế hay không tùy điện dung cuộn dây; khi hỏi giá hãy gửi bố trí và điện dung cuộn điều chỉnh.`,
        es: `${rev ? "Inversión" : "Grueso-fino"}: la resistencia de fijación depende de las capacitancias del devanado; indique en la consulta la disposición y las capacitancias del devanado de regulación.`,
        tr: `${rev ? "Ters çevirme" : "Kaba-ince"}: potansiyel direnci sargı kapasitanslarına bağlıdır; sorguda kademe sargısının yerleşimini ve kapasitanslarını verin.`,
        id: `${rev ? "Pembalik" : "Kasar-halus"}: perlu tidaknya resistor pengikat tergantung kapasitansi belitan; sertakan susunan dan kapasitansi belitan regulasi saat mengajukan permintaan.`,
      };
    },
  ],

  [
    /^Stated Um ([\d.]+) kV is below the system class Um ([\d.]+) kV at this point\. Check the OS\.$/,
    (m) => ({
      vi: `Um đã chọn ${m[1]} kV thấp hơn cấp hệ thống Um ${m[2]} kV tại điểm này. Kiểm tra OS.`,
      es: `La Um indicada ${m[1]} kV es menor que la del sistema aquí (${m[2]} kV). Revise la OS.`,
      tr: `Belirtilen Um ${m[1]} kV, buradaki sistem sınıfı ${m[2]} kV'nin altında. OS'yi kontrol edin.`,
      id: `Um yang disebut ${m[1]} kV di bawah kelas sistem Um ${m[2]} kV di titik ini. Periksa OS.`,
    }),
  ],

  [
    /^No (OCTC|OLTC) family matches this mounting \/ medium combination\. Adjust filters or contact engineering\.$/,
    (m) => ({
      vi: `Không có dòng ${m[1]} nào khớp vị trí lắp đặt / môi chất này. Đổi điều kiện hoặc liên hệ kỹ thuật.`,
      es: `Ninguna familia ${m[1]} coincide con este montaje / medio. Ajuste los filtros o contacte con ingeniería.`,
      tr: `Bu montaj / ortam kombinasyonuna uyan ${m[1]} serisi yok. Filtreleri değiştirin veya mühendislikle görüşün.`,
      id: `Tidak ada keluarga ${m[1]} yang cocok dengan pemasangan / media ini. Ubah filter atau hubungi bagian teknik.`,
    }),
  ],
  [
    /^Stated insulation \(a \/ b \/ c1 \/ c2\) is above every selector grade that fits this duty\. Contact engineering\.$/,
    () => ({
      vi: "Cách điện yêu cầu (a / b / c1 / c2) vượt mọi cấp bộ chọn nấc phù hợp. Liên hệ kỹ thuật.",
      es: "El aislamiento indicado (a / b / c1 / c2) supera todos los grados de selector válidos para este servicio. Contacte con ingeniería.",
      tr: "Belirtilen yalıtım (a / b / c1 / c2) bu göreve uyan tüm seçici sınıflarının üzerinde. Mühendislikle görüşün.",
      id: "Isolasi yang diminta (a / b / c1 / c2) di atas semua kelas selektor yang sesuai. Hubungi bagian teknik.",
    }),
  ],
  [
    /^(\S+) carries no selector grade: stated (.+) insulation not checked\.$/,
    (m) => ({
      vi: `${m[1]} không có cấp bộ chọn nấc: chưa kiểm tra cách điện ${m[2]} đã nêu.`,
      es: `${m[1]} no lleva grado de selector: no se comprobó el aislamiento ${m[2]} indicado.`,
      tr: `${m[1]} seçici sınıfı taşımaz: belirtilen ${m[2]} yalıtımı kontrol edilmedi.`,
      id: `${m[1]} tidak memiliki kelas selektor: isolasi ${m[2]} yang diminta tidak diperiksa.`,
    }),
  ],
  [
    /^Across-tap insulation is above every selector grade that fits this duty\. Contact engineering\.$/,
    () => ({
      vi: "Cách điện giữa các nấc vượt mọi cấp bộ chọn nấc phù hợp. Liên hệ kỹ thuật.",
      es: "El aislamiento entre tomas supera todos los grados de selector válidos para este servicio. Contacte con ingeniería.",
      tr: "Kademeler arası yalıtım bu göreve uyan tüm seçici sınıflarının üzerinde. Mühendislikle görüşün.",
      id: "Isolasi antar-tap di atas semua kelas selektor yang sesuai. Hubungi bagian teknik.",
    }),
  ],
  [
    /^Parameters out of catalogue range \(current, Um, step voltage, or positions\)\.$/,
    () => ({
      vi: "Thông số vượt phạm vi catalogue (dòng điện, Um, điện áp nấc hoặc số nấc).",
      es: "Parámetros fuera del catálogo (corriente, Um, tensión de escalón o posiciones).",
      tr: "Parametreler katalog aralığı dışında (akım, Um, kademe gerilimi veya kademe sayısı).",
      id: "Parameter di luar rentang katalog (arus, Um, tegangan tap, atau jumlah posisi).",
    }),
  ],
  // No-result lines: one limit blocks every family (engine everyFamilyLine)
  [
    new RegExp(`^Um ([\\d.]+) kV is above the highest (${SCOPE_RE}) class \\(([\\d.]+) kV, (\\S+)\\)\\.$`),
    (m) => ({
      vi: `Um ${m[1]} kV vượt cấp cao nhất loại ${sc(m[2]).vi} (${m[3]} kV, ${m[4]}).`,
      es: `Um ${m[1]} kV supera la clase más alta ${sc(m[2]).es} (${m[3]} kV, ${m[4]}).`,
      tr: `Um ${m[1]} kV, en yüksek ${sc(m[2]).tr} sınıfının üzerinde (${m[3]} kV, ${m[4]}).`,
      id: `Um ${m[1]} kV di atas kelas ${sc(m[2]).id} tertinggi (${m[3]} kV, ${m[4]}).`,
    }),
  ],
  [
    new RegExp(`^Through-current ([\\d.]+) A is above the largest (${SCOPE_RE}) rating \\(([\\d.]+) A, (\\S+)\\)\\.$`),
    (m) => ({
      vi: `Dòng điện ${m[1]} A vượt định mức lớn nhất loại ${sc(m[2]).vi} (${m[3]} A, ${m[4]}).`,
      es: `La corriente de ${m[1]} A supera la mayor nominal ${sc(m[2]).es} (${m[3]} A, ${m[4]}).`,
      tr: `${m[1]} A akım, en büyük ${sc(m[2]).tr} anma değerinin üzerinde (${m[3]} A, ${m[4]}).`,
      id: `Arus ${m[1]} A di atas rating ${sc(m[2]).id} terbesar (${m[3]} A, ${m[4]}).`,
    }),
  ],
  [
    new RegExp(`^(\\d+) positions are above every (${SCOPE_RE}) family \\(max (\\d+), (\\S+)\\)\\.$`),
    (m) => ({
      vi: `${m[1]} vị trí vượt mọi dòng ${sc(m[2]).vi} (tối đa ${m[3]}, ${m[4]}).`,
      es: `${m[1]} posiciones superan todas las familias ${sc(m[2]).es} (máx. ${m[3]}, ${m[4]}).`,
      tr: `${m[1]} kademe, tüm ${sc(m[2]).tr} serilerinin üzerinde (en fazla ${m[3]}, ${m[4]}).`,
      id: `${m[1]} posisi di atas semua keluarga ${sc(m[2]).id} (maks. ${m[3]}, ${m[4]}).`,
    }),
  ],
  [
    new RegExp(`^Step voltage (\\d+) V is above every (${SCOPE_RE}) family at pitch (\\d+) \\(max (\\d+) V, (\\S+)\\)\\.$`),
    (m) => ({
      vi: `Điện áp nấc ${m[1]} V vượt mọi dòng ${sc(m[2]).vi} ở ${m[3]} tiếp điểm (tối đa ${m[4]} V, ${m[5]}).`,
      es: `La tensión de escalón de ${m[1]} V supera todas las familias ${sc(m[2]).es} con ${m[3]} contactos (máx. ${m[4]} V, ${m[5]}).`,
      tr: `${m[1]} V kademe gerilimi, ${m[3]} kontakta tüm ${sc(m[2]).tr} serilerinin üzerinde (en fazla ${m[4]} V, ${m[5]}).`,
      id: `Tegangan per tap ${m[1]} V di atas semua keluarga ${sc(m[2]).id} pada ${m[3]} kontak (maks. ${m[4]} V, ${m[5]}).`,
    }),
  ],
  [
    new RegExp(`^Step capacity (\\d+) kVA is above every (${SCOPE_RE}) family at pitch (\\d+) \\(max (\\d+) kVA, (\\S+)\\)\\.$`),
    (m) => ({
      vi: `Công suất nấc ${m[1]} kVA vượt mọi dòng ${sc(m[2]).vi} ở ${m[3]} tiếp điểm (tối đa ${m[4]} kVA, ${m[5]}).`,
      es: `La potencia de escalón de ${m[1]} kVA supera todas las familias ${sc(m[2]).es} con ${m[3]} contactos (máx. ${m[4]} kVA, ${m[5]}).`,
      tr: `${m[1]} kVA kademe gücü, ${m[3]} kontakta tüm ${sc(m[2]).tr} serilerinin üzerinde (en fazla ${m[4]} kVA, ${m[5]}).`,
      id: `Daya tap ${m[1]} kVA di atas semua keluarga ${sc(m[2]).id} pada ${m[3]} kontak (maks. ${m[4]} kVA, ${m[5]}).`,
    }),
  ],
  // No-result lines: one family's own limit (engine familyLine)
  [
    /^(\S+): Um ([\d.]+) kV is above its ([\d.]+) kV\.$/,
    (m) => ({
      vi: `${m[1]}: Um ${m[2]} kV vượt mức ${m[3]} kV của nó.`,
      es: `${m[1]}: Um ${m[2]} kV supera su máximo de ${m[3]} kV.`,
      tr: `${m[1]}: Um ${m[2]} kV, ${m[3]} kV sınırının üzerinde.`,
      id: `${m[1]}: Um ${m[2]} kV di atas batasnya ${m[3]} kV.`,
    }),
  ],
  [
    /^(\S+): through-current ([\d.]+) A is above its ([\d.]+) A\.$/,
    (m) => ({
      vi: `${m[1]}: dòng điện ${m[2]} A vượt định mức ${m[3]} A của nó.`,
      es: `${m[1]}: la corriente de ${m[2]} A supera su nominal de ${m[3]} A.`,
      tr: `${m[1]}: ${m[2]} A akım, ${m[3]} A anma değerinin üzerinde.`,
      id: `${m[1]}: arus ${m[2]} A di atas rating-nya ${m[3]} A.`,
    }),
  ],
  [
    /^(\S+): (\d+) positions are above its (\d+)\.$/,
    (m) => ({
      vi: `${m[1]}: ${m[2]} vị trí vượt mức tối đa ${m[3]} của nó.`,
      es: `${m[1]}: ${m[2]} posiciones superan su máximo de ${m[3]}.`,
      tr: `${m[1]}: ${m[2]} kademe, en fazla ${m[3]} sınırının üzerinde.`,
      id: `${m[1]}: ${m[2]} posisi di atas batasnya ${m[3]}.`,
    }),
  ],
  [
    /^(\S+): step voltage (\d+) V is above its (\d+) V at pitch (\d+)\.$/,
    (m) => ({
      vi: `${m[1]}: điện áp nấc ${m[2]} V vượt mức ${m[3]} V của nó ở ${m[4]} tiếp điểm.`,
      es: `${m[1]}: la tensión de escalón de ${m[2]} V supera su máximo de ${m[3]} V con ${m[4]} contactos.`,
      tr: `${m[1]}: ${m[2]} V kademe gerilimi, ${m[4]} kontakta ${m[3]} V sınırının üzerinde.`,
      id: `${m[1]}: tegangan tap ${m[2]} V di atas batasnya ${m[3]} V pada ${m[4]} kontak.`,
    }),
  ],
  [
    /^(\S+): step capacity (\d+) kVA is above its (\d+) kVA at pitch (\d+)\.$/,
    (m) => ({
      vi: `${m[1]}: công suất nấc ${m[2]} kVA vượt mức ${m[3]} kVA của nó ở ${m[4]} tiếp điểm.`,
      es: `${m[1]}: la potencia de escalón de ${m[2]} kVA supera su máximo de ${m[3]} kVA con ${m[4]} contactos.`,
      tr: `${m[1]}: ${m[2]} kVA kademe gücü, ${m[4]} kontakta ${m[3]} kVA sınırının üzerinde.`,
      id: `${m[1]}: daya tap ${m[2]} kVA di atas batasnya ${m[3]} kVA pada ${m[4]} kontak.`,
    }),
  ],
  // Duty errors (lib/transformer.ts)
  [
    /^An autotransformer is tapped at the series winding's MV end, the MV line or the neutral\. For an HV line-end tap, enter a two-winding line-end tap on the HV voltage\.$/,
    () => ({
      vi: "Máy tự ngẫu đặt bộ chuyển nấc ở đầu trung áp cuộn nối tiếp, đường trung áp hoặc trung tính. Nếu ở đầu đường cao áp, hãy nhập như máy hai cuộn dây, điều áp đầu đường, điện áp cao áp.",
      es: "Un autotransformador lleva el cambiador en el extremo MT del devanado serie, en la línea MT o en el neutro. Para una toma en el extremo de línea AT, introdúzcalo como dos devanados, extremo de línea, a la tensión AT.",
      tr: "Ototransformatörde kademe değiştirici seri sargının OG ucunda, OG hattında veya nötrdedir. YG hat ucundaki bir kademe için iki sargılı, hat ucu ve YG gerilimiyle girin.",
      id: "Autotrafo memasang OLTC di ujung TM belitan seri, saluran TM, atau netral. Untuk tap di ujung saluran TT, masukkan sebagai trafo dua belitan, ujung saluran, pada tegangan TT.",
    }),
  ],
  [
    /^A two-winding transformer is tapped at the neutral, mid-winding or line end\.$/,
    () => ({
      vi: "Máy hai cuộn dây đặt bộ chuyển nấc ở trung tính, giữa cuộn dây hoặc đầu đường.",
      es: "Un transformador de dos devanados lleva el cambiador en el neutro, a mitad del devanado o en el extremo de línea.",
      tr: "İki sargılı transformatörde kademe değiştirici nötrde, sargı ortasında veya hat ucundadır.",
      id: "Trafo dua belitan memasang OLTC di netral, tengah belitan, atau ujung saluran.",
    }),
  ],
  [
    /^Enter the autotransformer's HV and MV rated voltage\.$/,
    () => ({
      vi: "Nhập điện áp định mức cao áp và trung áp của máy tự ngẫu.",
      es: "Introduzca las tensiones nominales de AT y MT del autotransformador.",
      tr: "Ototransformatörün YG ve OG anma gerilimlerini girin.",
      id: "Masukkan tegangan pengenal TT dan TM autotransformator.",
    }),
  ],
  [
    /^Range too wide: at the lowest tap HV is no longer above MV\.$/,
    () => ({
      vi: "Dải điều chỉnh quá rộng: ở nấc thấp nhất cao áp không còn lớn hơn trung áp.",
      es: "Rango demasiado amplio: en la toma más baja la AT ya no supera a la MT.",
      tr: "Ayar aralığı çok geniş: en alt kademede YG artık OG'den büyük değil.",
      id: "Rentang terlalu lebar: di tap terendah TT tidak lagi di atas TM.",
    }),
  ],
  [
    /^Range too wide: at the highest tap MV is no longer below HV\.$/,
    () => ({
      vi: "Dải điều chỉnh quá rộng: ở nấc cao nhất trung áp không còn nhỏ hơn cao áp.",
      es: "Rango demasiado amplio: en la toma más alta la MT ya no queda por debajo de la AT.",
      tr: "Ayar aralığı çok geniş: en üst kademede OG artık YG'den küçük değil.",
      id: "Rentang terlalu lebar: di tap tertinggi TM tidak lagi di bawah TT.",
    }),
  ],
  [
    /^Autotransformer HV must be above MV\.$/,
    () => ({
      vi: "Cao áp của máy tự ngẫu phải lớn hơn trung áp.",
      es: "La AT del autotransformador debe ser mayor que la MT.",
      tr: "Ototransformatörde YG, OG'den büyük olmalı.",
      id: "TT autotransformator harus lebih tinggi dari TM.",
    }),
  ],
  [
    /^Enter the tapped winding's rated voltage\.$/,
    () => ({
      vi: "Nhập điện áp định mức của cuộn điều áp.",
      es: "Introduzca la tensión asignada del devanado regulado.",
      tr: "Kademeli sargının anma gerilimini girin.",
      id: "Masukkan tegangan pengenal belitan yang di-tap.",
    }),
  ],
  [
    /^A delta winding has no neutral; the tap changer sits at the line end\.$/,
    () => ({
      vi: "Cuộn tam giác không có trung tính; bộ chuyển nấc đặt ở đầu dây.",
      es: "Un devanado en triángulo no tiene neutro; el cambiador va en el extremo de línea.",
      tr: "Üçgen sargıda nötr yoktur; kademe değiştirici hat ucundadır.",
      id: "Belitan delta tidak punya netral; OLTC dipasang di ujung saluran.",
    }),
  ],
  [
    /^Voltage above the catalogue: the highest tap changer class is Um 363 kV\.$/,
    () => ({
      vi: "Điện áp vượt catalogue: cấp cao nhất của bộ chuyển nấc là Um 363 kV.",
      es: "Tensión por encima del catálogo: la clase más alta del cambiador es Um 363 kV.",
      tr: "Gerilim katalog üstünde: en yüksek kademe değiştirici sınıfı Um 363 kV.",
      id: "Tegangan di atas katalog: kelas OLTC tertinggi Um 363 kV.",
    }),
  ],
  [
    /^Autotransformer HV class Um ([\d.]+) kV is above the catalogue \(top 363 kV\)\. Give the tap changer's insulation to earth from the OS \(CLI: --earth-um\): ([\d., ]+) kV\.$/,
    (m) => ({
      vi: `Cấp cao áp của biến áp tự ngẫu Um ${m[1]} kV vượt catalogue (cao nhất 363 kV). Nhập cách điện với đất của bộ chuyển nấc theo OS: ${m[2]} kV.`,
      es: `La clase de AT del autotransformador, Um ${m[1]} kV, supera el catálogo (máx. 363 kV). Indique el aislamiento a tierra del cambiador según la OS: ${m[2]} kV.`,
      tr: `Ototransformatör YG sınıfı Um ${m[1]} kV katalog üstünde (en yüksek 363 kV). Kademe değiştiricinin toprağa yalıtımını OS'den girin: ${m[2]} kV.`,
      id: `Kelas TT autotransformator Um ${m[1]} kV di atas katalog (maks. 363 kV). Masukkan isolasi ke tanah OLTC dari OS: ${m[2]} kV.`,
    }),
  ],
];

export function localizeNote(en: string, lang: Lang): string {
  if (lang !== "vi" && lang !== "es" && lang !== "tr" && lang !== "id") return en;
  for (const [re, make] of RULES) {
    const m = en.match(re);
    if (m) return make(m)[lang];
  }
  return en;
}

/** Pick the note list for the page language. */
export function notesFor(lang: Lang, zh: readonly string[], en: readonly string[]): string[] {
  return lang === "zh" ? [...zh] : en.map((e) => localizeNote(e, lang));
}
