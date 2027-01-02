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
  "listed drum OCTC": { vi: "không tải (OCTC) kiểu trống trong danh mục", es: "sin tensión (OCTC) de tambor de la lista", tr: "listedeki yüksüz (OCTC) tambur tipi", id: "tanpa beban (OCTC) tipe drum dalam daftar" },
  "cage OCTC": { vi: "không tải (OCTC) kiểu lồng", es: "sin tensión (OCTC) de jaula", tr: "yüksüz (OCTC) kafes tipi", id: "tanpa beban (OCTC) tipe sangkar" },
  OCTC: { vi: "không tải (OCTC)", es: "sin tensión (OCTC)", tr: "yüksüz (OCTC)", id: "tanpa beban (OCTC)" },
};
// A construction somebody picked goes with the scope.
const BUILT: Record<string, Tr> = {
  compound: { vi: "kiểu hỗn hợp", es: "compuestos", tr: "bileşik", id: "kompaun" },
  combined: { vi: "kiểu kết hợp", es: "combinados", tr: "birleşik", id: "gabungan" },
};
for (const [en, words] of Object.entries(SCOPE).filter(([k]) => /^(in|on)-tank/.test(k))) {
  for (const [kind, add] of Object.entries(BUILT)) {
    SCOPE[`${en} ${kind}`] = { vi: `${words.vi} ${add.vi}`, es: `${add.es} ${words.es}`, tr: `${words.tr} ${add.tr}`, id: `${add.id} ${words.id}` };
  }
}
const SCOPE_RE = Object.keys(SCOPE)
  .sort((a, b) => b.length - a.length)
  .join("|");
const sc = (en: string) => SCOPE[en];

/** Words inside the technical-review list (engine `review`). */
const REVIEW_ITEM: Record<keyof Tr, Array<[string, string]>> = {
  vi: [["CV2 above 500 A on a furnace", "CV2 trên 500 A cho máy biến áp lò"], ["CV2 above 500 A on a rectifier", "CV2 trên 500 A cho máy biến áp chỉnh lưu"], ["uncommon drum type", "kiểu trống ít gặp"], ["selector grade", "cấp bộ chọn"], ["tap code", "mã nấc"], ["cage B above 5 positions", "lồng B trên 5 nấc"], ["positions", "nấc"], ["earth >", "với đất >"]],
  es: [["CV2 above 500 A on a furnace", "CV2 por encima de 500 A en horno"], ["CV2 above 500 A on a rectifier", "CV2 por encima de 500 A en rectificador"], ["uncommon drum type", "tipo de tambor poco común"], ["selector grade", "clase del selector"], ["tap code", "código de tomas"], ["cage B above 5 positions", "jaula B con más de 5 posiciones"], ["positions", "posiciones"], ["earth >", "a tierra >"]],
  tr: [["CV2 above 500 A on a furnace", "ocak trafosunda 500 A üzerinde CV2"], ["CV2 above 500 A on a rectifier", "redresör trafosunda 500 A üzerinde CV2"], ["uncommon drum type", "az görülen tambur tipi"], ["selector grade", "seçici sınıfı"], ["tap code", "kademe kodu"], ["cage B above 5 positions", "5 konumdan fazla B kafes"], ["positions", "konum"], ["earth >", "toprağa karşı >"]],
  id: [["CV2 above 500 A on a furnace", "CV2 di atas 500 A pada trafo tungku"], ["CV2 above 500 A on a rectifier", "CV2 di atas 500 A pada trafo penyearah"], ["uncommon drum type", "tipe drum yang jarang"], ["selector grade", "kelas selektor"], ["tap code", "kode tap"], ["cage B above 5 positions", "sangkar B di atas 5 posisi"], ["positions", "posisi"], ["earth >", "ke tanah >"]],
};

const DIST: Record<string, Tr> = {
  "earth insulation": { vi: "cách điện với đất", es: "aislamiento a tierra", tr: "toprağa yalıtım", id: "isolasi ke tanah" },
  "across-tap (a)": { vi: "hai đầu cuộn điều chỉnh (a)", es: "entre extremos del devanado de regulación (a)", tr: "ayar sargısının uçları arası (a)", id: "antar ujung belitan pengatur (a)" },
  "between selector contacts (a1)": { vi: "giữa các tiếp điểm bộ chọn (a1)", es: "entre contactos del selector (a1)", tr: "seçici kontakları arası (a1)", id: "antar-kontak selektor (a1)" },
  "phase-to-phase (b)": { vi: "giữa các pha (b)", es: "entre fases (b)", tr: "fazlar arası (b)", id: "antar fasa (b)" },
  "coarse-fine same-phase (c1)": { vi: "thô-tinh cùng pha (c1)", es: "gruesa-fina, misma fase (c1)", tr: "kaba-ince, aynı faz (c1)", id: "kasar-halus sefasa (c1)" },
  "coarse-fine phase-to-phase (c2)": { vi: "thô-tinh giữa các pha (c2)", es: "gruesa-fina, entre fases (c2)", tr: "kaba-ince, fazlar arası (c2)", id: "kasar-halus antar fasa (c2)" },
};

/** A furnace's note: what is checked, then what is still open (`dutyNotes` in lib/engine.ts). */
const FURNACE_LEAD: Record<string, Tr> = {
  "Furnace duty: step voltage and step capacity are checked at 80 % of the rating.": {
    vi: "Máy biến áp lò: điện áp nấc và công suất nấc được kiểm tra ở 80 % giá trị định mức.",
    es: "Transformador de horno: la tensión y la potencia de escalón se comprueban al 80 % del valor asignado.",
    tr: "Ocak trafosu: kademe gerilimi ve kademe gücü anma değerinin %80’i ile kontrol edilir.",
    id: "Transformator tungku: tegangan dan kapasitas per tap diperiksa pada 80 % dari nilai pengenal.",
  },
  "Furnace duty.": { vi: "Máy biến áp lò.", es: "Transformador de horno.", tr: "Ocak trafosu.", id: "Transformator tungku." },
  "Rectifier duty.": { vi: "Máy biến áp chỉnh lưu.", es: "Transformador rectificador.", tr: "Redresör trafosu.", id: "Transformator penyearah." },
};
const FURNACE_TAIL: Record<string, Tr> = {
  "": { vi: "", es: "", tr: "", id: "" },
  " The overload factor is not given, so the type is provisional: send it.": {
    vi: " Chưa có hệ số quá tải nên loại này chỉ là chọn sơ bộ; hãy bổ sung.",
    es: " Falta el factor de sobrecarga, así que el tipo es provisional: indíquelo.",
    tr: " Aşırı yük katsayısı verilmedi; tip ön seçimdir, lütfen bildirin.",
    id: " Faktor beban lebih belum diisi, jadi tipe ini masih sementara; mohon lengkapi.",
  },
  " The current entered must be the real maximum overload current; confirm the type with the factory.": {
    vi: " Dòng đã nhập phải là dòng quá tải lớn nhất thực tế; cần nhà máy xác nhận loại này.",
    es: " La corriente indicada debe ser la máxima de sobrecarga real; confirme el tipo con la fábrica.",
    tr: " Girilen akım gerçek maksimum aşırı yük akımı olmalıdır; tipi fabrikaya doğrulatın.",
    id: " Arus yang diisi harus arus beban lebih maksimum yang sebenarnya; konfirmasikan tipe ke pabrik.",
  },
  " Send the wiring diagram and the nameplate to the factory to confirm the type.": {
    vi: " Hãy gửi sơ đồ đấu dây và nhãn máy cho nhà máy để xác nhận loại.",
    es: " Envíe el esquema de conexión y la placa a la fábrica para confirmar el tipo.",
    tr: " Tipin doğrulanması için bağlantı şemasını ve etiketi fabrikaya gönderin.",
    id: " Kirim diagram belitan dan pelat nama ke pabrik untuk konfirmasi tipe.",
  },
};
const anyOf = (words: Record<string, unknown>) => Object.keys(words).map((k) => k.replace(/[.()%]/g, "\\$&")).join("|");

const RULES: Rule[] = [
  // Grade E, furnace and ester (lib/engine.ts, 3.6.5).
  [
    /^Selector grade E is made on SHZV only, so SHZV was selected\.$/,
    () => ({
      vi: `Chỉ SHZV có bộ chọn cấp E, nên đã chọn SHZV.`,
      es: `Solo SHZV tiene selector de clase E, por eso se eligió SHZV.`,
      tr: `E sınıfı seçici yalnız SHZV’de var; bu yüzden SHZV seçildi.`,
      id: `Hanya SHZV yang memiliki selektor kelas E, jadi SHZV dipilih.`,
    }),
  ],
  [
    /^Selector grade E is made on SHZV only, an in-tank vacuum type\. Choose vacuum, or another grade\.$/,
    () => ({
      vi: `Chỉ SHZV, loại chân không trong thùng, có bộ chọn cấp E. Hãy chọn chân không hoặc cấp khác.`,
      es: `Solo SHZV, un tipo de vacío en cuba, tiene selector de clase E. Elija vacío u otra clase.`,
      tr: `E sınıfı seçici yalnız kazan içi vakumlu SHZV’de var. Vakum ya da başka bir sınıf seçin.`,
      id: `Hanya SHZV, tipe vakum dalam tangki, yang memiliki selektor kelas E. Pilih vakum atau kelas lain.`,
    }),
  ],
  [
    /^The SHZVG brochure lists a grade E too; ask the factory whether one three-phase SHZVG can be made for this duty\.$/,
    () => ({
      vi: `Tài liệu SHZVG cũng có cấp E; hãy hỏi nhà máy có thể dùng một bộ SHZVG ba pha cho điều kiện này không.`,
      es: `El catálogo de SHZVG también incluye la clase E; consulte a la fábrica si puede fabricarse un solo SHZVG trifásico para este servicio.`,
      tr: `SHZVG kataloğunda da E sınıfı var; bu koşul için tek bir üç fazlı SHZVG üretilip üretilemeyeceğini fabrikaya sorun.`,
      id: `Brosur SHZVG juga memuat kelas E; tanyakan ke pabrik apakah satu SHZVG tiga fasa dapat dibuat untuk kondisi ini.`,
    }),
  ],
  [
    /^Reactor-type switches are vacuum only; the choice of arcing in oil does not apply\.$/,
    () => ({
      vi: `Bộ chuyển nấc kiểu điện kháng chỉ có loại chân không; lựa chọn dập hồ quang trong dầu không áp dụng.`,
      es: `Los cambiadores de reactancia son solo de vacío; la elección de arco en aceite no se aplica.`,
      tr: `Reaktör tipi şalterler yalnız vakumludur; yağda ark seçimi geçerli değildir.`,
      id: `Tipe reaktor hanya tersedia vakum; pilihan pemadaman busur dalam minyak tidak berlaku.`,
    }),
  ],
  [
    new RegExp(`^(${anyOf(FURNACE_LEAD)})(${anyOf(FURNACE_TAIL)})$`),
    (m) => {
      const it = (l: keyof Tr) => FURNACE_LEAD[m[1]][l] + FURNACE_TAIL[m[2]][l];
      return { vi: it("vi"), es: it("es"), tr: it("tr"), id: it("id") };
    },
  ],
  [
    /^Non-sinusoidal current is harder to interrupt\. Send the current waveform, the overload and the number of operations a year to the factory\.$/,
    () => ({
      vi: "Dòng điện có sóng hài khó cắt hơn; hãy gửi dạng sóng dòng điện, mức quá tải và số lần chuyển nấc mỗi năm cho nhà máy.",
      es: "La corriente con armónicos es más difícil de interrumpir: envíe a la fábrica la forma de onda, la sobrecarga y las maniobras al año.",
      tr: "Harmonikli akımı kesmek daha zordur; akım dalga şeklini, aşırı yükü ve yıllık işlem sayısını fabrikaya gönderin.",
      id: "Arus berharmonik lebih sulit diputus; kirim bentuk gelombang arus, beban lebih, dan jumlah operasi per tahun ke pabrik.",
    }),
  ],
  [
    /^The current holds harmonics\. Send the current waveform and the overload to the factory\.$/,
    () => ({
      vi: "Dòng điện có sóng hài; hãy gửi dạng sóng dòng điện và mức quá tải cho nhà máy.",
      es: "La corriente contiene armónicos: envíe a la fábrica la forma de onda y la sobrecarga.",
      tr: "Akım harmonik içerir; akım dalga şeklini ve aşırı yükü fabrikaya gönderin.",
      id: "Arus mengandung harmonik; kirim bentuk gelombang arus dan beban lebih ke pabrik.",
    }),
  ],
  [
    /^On a furnace transformer, a type with arcing in oil should have an oil filter\.$/,
    () => ({
      vi: "Với máy biến áp lò, loại dập hồ quang trong dầu nên có bộ lọc dầu.",
      es: "En un transformador de horno, un tipo con arco en aceite debería llevar filtro de aceite.",
      tr: "Ocak trafosunda, yağda ark söndüren tipte yağ filtresi önerilir.",
      id: "Pada transformator tungku, tipe dengan busur dalam minyak sebaiknya memakai filter minyak.",
    }),
  ],
  [
    /^On a rectifier transformer, a type with arcing in oil should have an oil filter\.$/,
    () => ({
      vi: "Với máy biến áp chỉnh lưu, loại dập hồ quang trong dầu nên có bộ lọc dầu.",
      es: "En un transformador rectificador, un tipo con arco en aceite debería llevar filtro de aceite.",
      tr: "Redresör trafosunda, yağda ark söndüren tipte yağ filtresi önerilir.",
      id: "Pada transformator penyearah, tipe dengan busur dalam minyak sebaiknya memakai filter minyak.",
    }),
  ],
  [
    /^Above (\d+) operations a day a furnace does not take (\S+): give the number of operations a day\.$/,
    (m) => ({
      vi: `Máy biến áp lò trên ${m[1]} lần chuyển nấc mỗi ngày không dùng ${m[2]}; hãy cho biết số lần mỗi ngày.`,
      es: `Con más de ${m[1]} maniobras al día, un horno no admite ${m[2]}: indique las maniobras diarias.`,
      tr: `Ocak trafosunda günde ${m[1]} işlemin üzerinde ${m[2]} kullanılmaz; günlük işlem sayısını bildirin.`,
      id: `Trafo tungku di atas ${m[1]} operasi per hari tidak memakai ${m[2]}; sebutkan jumlah operasi per hari.`,
    }),
  ],
  [
    /^Above (\d+) operations a day a furnace takes only CM2, SHZV or SHZVG: give the number of operations a day\.$/,
    (m) => ({
      vi: `Máy biến áp lò trên ${m[1]} lần chuyển nấc mỗi ngày chỉ dùng CM2, SHZV hoặc SHZVG; hãy cho biết số lần mỗi ngày.`,
      es: `Con más de ${m[1]} maniobras al día, un horno solo admite CM2, SHZV o SHZVG: indique las maniobras diarias.`,
      tr: `Ocak trafosunda günde ${m[1]} işlemin üzerinde yalnız CM2, SHZV veya SHZVG kullanılır; günlük işlem sayısını bildirin.`,
      id: `Trafo tungku di atas ${m[1]} operasi per hari hanya memakai CM2, SHZV, atau SHZVG; sebutkan jumlah operasi per hari.`,
    }),
  ],
  [
    /^Above (\d+) operations a day an engineer has to verify the type on a furnace: give the number of operations a day\.$/,
    (m) => ({
      vi: `Máy biến áp lò trên ${m[1]} lần chuyển nấc mỗi ngày phải được kỹ sư kiểm tra; hãy cho biết số lần mỗi ngày.`,
      es: `Con más de ${m[1]} maniobras al día, un ingeniero debe verificar el tipo para horno: indique las maniobras diarias.`,
      tr: `Ocak trafosunda günde ${m[1]} işlemin üzerinde tipi bir mühendis doğrulamalıdır; günlük işlem sayısını bildirin.`,
      id: `Trafo tungku di atas ${m[1]} operasi per hari harus diperiksa insinyur; sebutkan jumlah operasi per hari.`,
    }),
  ],
  [
    /^The maximum overload current \(([\d.]+) A\) is below the (lowest|worst)-tap current; ([\d.]+) A was used instead\. Verify the overload\.$/,
    (m) => {
      const low = m[2] === "lowest";
      return {
        vi: `Dòng quá tải lớn nhất ${m[1]} A thấp hơn dòng ${low ? "nấc thấp nhất" : "nấc bất lợi nhất"}; đã dùng ${m[3]} A. Hãy kiểm tra.`,
        es: `La corriente máxima de sobrecarga (${m[1]} A) es menor que la de la toma ${low ? "más baja" : "más desfavorable"}; se usó ${m[3]} A. Verifíquela.`,
        tr: `Maksimum aşırı yük akımı ${m[1]} A, ${low ? "en düşük" : "en elverişsiz"} kademe akımının altında; bunun yerine ${m[3]} A kullanıldı. Kontrol edin.`,
        id: `Arus beban lebih maksimum ${m[1]} A lebih rendah dari arus tap ${low ? "terendah" : "terburuk"}; dipakai ${m[3]} A. Mohon periksa.`,
      };
    },
  ],
  [
    /^The maximum overload current \(([\d.]+) A\) is below the specified maximum current; ([\d.]+) A was used instead\. Verify the overload\.$/,
    (m) => ({
      vi: `Dòng quá tải lớn nhất ${m[1]} A thấp hơn dòng tối đa trong quy cách đặt hàng; đã dùng ${m[2]} A. Hãy kiểm tra.`,
      es: `La corriente máxima de sobrecarga (${m[1]} A) es menor que la corriente máxima del pedido; se usó ${m[2]} A. Verifíquela.`,
      tr: `Maksimum aşırı yük akımı ${m[1]} A, siparişteki azami akımın altında; bunun yerine ${m[2]} A kullanıldı. Kontrol edin.`,
      id: `Arus beban lebih maksimum ${m[1]} A lebih rendah dari arus maksimum pesanan; dipakai ${m[2]} A. Mohon periksa.`,
    }),
  ],
  [
    /^Specified maximum current \(([\d.]+) A\) is below the calculated ([\d.]+) A and was not used\. Verify against the order specification\.$/,
    (m) => ({
      vi: `Dòng điện tối đa đã nhập (${m[1]} A) thấp hơn giá trị tính toán ${m[2]} A nên không được dùng. Vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La corriente máxima indicada (${m[1]} A) es menor que los ${m[2]} A calculados y no se usó. Revise la especificación de pedido.`,
      tr: `Belirtilen azami akım (${m[1]} A) hesaplanan ${m[2]} A değerinin altındadır ve kullanılmadı. Sipariş şartnamesini kontrol edin.`,
      id: `Arus maksimum yang diisi (${m[1]} A) lebih rendah dari hitungan ${m[2]} A sehingga tidak dipakai. Periksa spesifikasi pesanan.`,
    }),
  ],
  [
    /^The maximum overload current \(([\d.]+) A\) is ([\d.]+) times the (lowest|worst)-tap current of ([\d.]+) A; confirm it with the factory\.$/,
    (m) => {
      const low = m[3] === "lowest";
      return {
        vi: `Dòng quá tải lớn nhất ${m[1]} A bằng ${m[2]} lần dòng ${low ? "nấc thấp nhất" : "nấc bất lợi nhất"} ${m[4]} A; hãy xác nhận với nhà máy.`,
        es: `La corriente máxima de sobrecarga (${m[1]} A) es ${m[2]} veces la de la toma ${low ? "más baja" : "más desfavorable"} (${m[4]} A); confírmela con la fábrica.`,
        tr: `Maksimum aşırı yük akımı ${m[1]} A, ${low ? "en düşük" : "en elverişsiz"} kademe akımı ${m[4]} A değerinin ${m[2]} katı; fabrikaya doğrulatın.`,
        id: `Arus beban lebih maksimum ${m[1]} A adalah ${m[2]} kali arus tap ${low ? "terendah" : "terburuk"} ${m[4]} A; konfirmasikan ke pabrik.`,
      };
    },
  ],
  [
    /^The current safety factor ([\d.]+) multiplies the maximum overload current as well; check that the overload is not counted twice\.$/,
    (m) => ({
      vi: `Hệ số an toàn dòng ${m[1]} còn nhân với dòng quá tải lớn nhất; hãy kiểm tra quá tải có bị tính hai lần không.`,
      es: `El factor de seguridad ${m[1]} multiplica también la corriente máxima de sobrecarga; compruebe que no se cuente dos veces.`,
      tr: `Akım güvenlik katsayısı ${m[1]} maksimum aşırı yük akımıyla da çarpılıyor; aşırı yük iki kez sayılmış olabilir, kontrol edin.`,
      id: `Faktor keamanan arus ${m[1]} juga dikalikan pada arus beban lebih maksimum; periksa apakah beban lebih terhitung dua kali.`,
    }),
  ],
  [
    /^Possible customer data error: a maximum overload current of ([\d.]+) A is ([\d.]+) times the calculated (\d+) A\./,
    (m) => ({
      vi: `Dòng quá tải lớn nhất ${m[1]} A gấp ${m[2]} lần dòng tính được ${m[3]} A. Hãy kiểm tra dấu thập phân và đơn vị.`,
      es: `La corriente máxima de sobrecarga de ${m[1]} A es ${m[2]} veces la calculada de ${m[3]} A. Compruebe la coma decimal y la unidad.`,
      tr: `Maksimum aşırı yük akımı ${m[1]} A, hesaplanan ${m[3]} A değerinin ${m[2]} katı. Ondalık ayırıcıyı ve birimi kontrol edin.`,
      id: `Arus beban lebih maksimum ${m[1]} A adalah ${m[2]} kali arus hitung ${m[3]} A. Periksa koma desimal dan satuannya.`,
    }),
  ],
  [
    /^The short-circuit current was worked out from the current entered\./,
    () => ({
      vi: "Dòng ngắn mạch được tính từ dòng đã nhập. Nếu đó là dòng quá tải thì kết quả sẽ quá cao; hãy bổ sung công suất máy biến áp.",
      es: "La corriente de cortocircuito se calculó con la corriente indicada. Si es la de sobrecarga, el resultado es demasiado alto: indique la potencia del transformador.",
      tr: "Kısa devre akımı girilen akımdan hesaplandı. Bu aşırı yük akımıysa sonuç fazla yüksektir; trafo gücünü bildirin.",
      id: "Arus hubung singkat dihitung dari arus yang diisi. Jika itu arus beban lebih, hasilnya terlalu besar; lengkapi kapasitas trafo.",
    }),
  ],
  [
    /^A short-circuit current of ([\d.]+) kA( peak)? may be the network fault level;/,
    (m) => ({
      vi: `Dòng ngắn mạch ${m[2] ? "đỉnh " : ""}${m[1]} kA có thể là mức ngắn mạch của lưới; chỉ với dòng đã nhập thì không phân biệt được. Hãy bổ sung công suất máy biến áp.`,
      es: `Una corriente de cortocircuito de ${m[1]} kA${m[2] ? " de cresta" : ""} puede ser el nivel de la red; la corriente indicada no basta para distinguirlo. Indique la potencia del transformador.`,
      tr: `${m[1]} kA${m[2] ? " tepe" : ""} kısa devre akımı şebeke seviyesi olabilir; yalnız girilen akımla ayırt edilemez. Trafo gücünü bildirin.`,
      id: `Arus hubung singkat ${m[2] ? "puncak " : ""}${m[1]} kA mungkin level gangguan jaringan; arus yang diisi saja tidak cukup untuk membedakannya. Lengkapi kapasitas trafo.`,
    }),
  ],
  [
    /^Ester liquids are confirmed for CV2, CM2, SHZV, SHZVG and HWV up to the 220 kV class only; confirm this type with the factory\.$/,
    () => ({
      vi: `Dầu este chỉ được xác nhận cho CV2, CM2, SHZV, SHZVG và HWV đến cấp 220 kV; cần xác nhận loại này với nhà máy.`,
      es: `Los ésteres solo están confirmados para CV2, CM2, SHZV, SHZVG y HWV hasta la clase de 220 kV; confirme este tipo con la fábrica.`,
      tr: `Ester sıvılar yalnız CV2, CM2, SHZV, SHZVG ve HWV için, 220 kV sınıfına kadar onaylıdır; bu tipi fabrikayla doğrulayın.`,
      id: `Cairan ester hanya dikonfirmasi untuk CV2, CM2, SHZV, SHZVG, dan HWV hingga kelas 220 kV; konfirmasikan tipe ini ke pabrik.`,
    }),
  ],
  [
    /^Ester-filled transformer: with natural ester the tank must be sealed, and tap changing blocked below the lowest oil temperature allowed\. State the liquid in the order\.$/,
    () => ({
      vi: `Máy biến áp dùng dầu este: với este tự nhiên, thùng phải kín và phải khóa chuyển nấc khi dầu dưới nhiệt độ thấp nhất cho phép. Ghi rõ loại dầu khi đặt hàng.`,
      es: `Transformador con éster: con éster natural la cuba debe ser hermética y el cambio de tomas debe bloquearse por debajo de la temperatura mínima del líquido. Indique el líquido en el pedido.`,
      tr: `Esterli trafo: doğal esterde kazan sızdırmaz olmalı ve izin verilen en düşük yağ sıcaklığının altında kademe değişimi kilitlenmelidir. Siparişte sıvıyı belirtin.`,
      id: `Trafo berisi ester: untuk ester alami tangki harus tertutup rapat, dan perpindahan tap dikunci di bawah suhu minyak terendah yang diizinkan. Sebutkan cairannya saat memesan.`,
    }),
  ],
  [
    /^Ester-filled transformer: state the liquid in the order\.$/,
    () => ({
      vi: `Máy biến áp dùng dầu este: ghi rõ loại dầu khi đặt hàng.`,
      es: `Transformador con éster: indique el líquido en el pedido.`,
      tr: `Esterli trafo: siparişte sıvıyı belirtin.`,
      id: `Trafo berisi ester: sebutkan cairannya saat memesan.`,
    }),
  ],
  [
    /^With ester at the 220 kV class, ask the factory whether to go up one step in insulation to earth or in selector grade\.$/,
    () => ({
      vi: `Với dầu este ở cấp 220 kV, hãy hỏi nhà máy có cần tăng một cấp cách điện với đất hoặc cấp bộ chọn không.`,
      es: `Con éster en la clase de 220 kV, consulte a la fábrica si conviene subir un nivel el aislamiento a tierra o la clase del selector.`,
      tr: `220 kV sınıfında ester kullanılıyorsa toprağa yalıtımın ya da seçici sınıfının bir kademe büyütülüp büyütülmeyeceğini fabrikaya sorun.`,
      id: `Dengan ester pada kelas 220 kV, tanyakan ke pabrik apakah isolasi ke tanah atau kelas selektor perlu dinaikkan satu tingkat.`,
    }),
  ],
  [
    /^The current is close to the rating; with ester, consider the next larger current\.$/,
    () => ({
      vi: `Dòng điện gần giá trị định mức; với dầu este nên chọn dòng lớn hơn một cấp.`,
      es: `La corriente está cerca del valor nominal; con éster conviene elegir la corriente superior.`,
      tr: `Akım anma değerine yakın; esterde bir üst akım değerini düşünün.`,
      id: `Arus mendekati nilai pengenal; dengan ester, pertimbangkan arus satu tingkat lebih besar.`,
    }),
  ],
  [
    /^An ester-filled transformer takes a vacuum type\. Types with arcing in oil are only for a switch that keeps its own mineral oil, as agreed with the factory\. Choose vacuum\.$/,
    () => ({
      vi: `Máy biến áp dùng dầu este phải dùng loại chân không. Loại dập hồ quang trong dầu chỉ dùng khi khoang công tắc giữ dầu khoáng riêng và được nhà máy đồng ý. Hãy chọn chân không.`,
      es: `Un transformador con éster lleva un tipo de vacío. Los tipos con arco en aceite solo valen si el cambiador conserva su propio aceite mineral, con el acuerdo de la fábrica. Elija vacío.`,
      tr: `Esterli trafoda vakumlu tip kullanılır. Yağda ark söndüren tipler yalnız şalter kendi mineral yağını koruyorsa ve fabrika onaylarsa kullanılabilir. Vakum seçin.`,
      id: `Trafo berisi ester memakai tipe vakum. Tipe pemadaman dalam minyak hanya untuk sakelar yang tetap memakai minyak mineral sendiri, dengan persetujuan pabrik. Pilih vakum.`,
    }),
  ],
  // The customer's own figures (lib/inputSanity.ts).
  // Short circuit (lib/engine.ts).
  [
    /^No published short-circuit withstand for (.+) (\d+) A: not checked, confirm with the factory\.$/,
    (m) => ({
      vi: `Catalogue không có mức chịu ngắn mạch của ${m[1]} ${m[2]} A: chưa kiểm tra, cần hỏi nhà máy.`,
      es: `El catálogo no indica la resistencia al cortocircuito de ${m[1]} ${m[2]} A: sin verificar, consulte a fábrica.`,
      tr: `Katalogda ${m[1]} ${m[2]} A için kısa devre dayanımı yok: kontrol edilmedi, fabrikaya sorun.`,
      id: `Katalog tidak memuat ketahanan hubung singkat ${m[1]} ${m[2]} A: belum diperiksa, tanyakan ke pabrik.`,
    }),
  ],
  [
    /^No short-circuit duration stated; checked for 3 s\.$/,
    () => ({
      vi: "Chưa nhập thời gian ngắn mạch; đã kiểm tra với 3 s.",
      es: "Duración del cortocircuito no indicada; verificado para 3 s.",
      tr: "Kısa devre süresi belirtilmedi; 3 s için kontrol edildi.",
      id: "Durasi hubung singkat tidak diisi; diperiksa untuk 3 s.",
    }),
  ],
  [
    /^The short-circuit (current|peak) of ([\d.]+) kA is above the ([\d.]+) kA of (\S+), so this type was taken instead\.$/,
    (m) => {
      const peak = m[1] === "peak";
      return {
        vi: `${peak ? "Đỉnh dòng" : "Dòng"} ngắn mạch ${m[2]} kA vượt ${m[3]} kA của ${m[4]}, nên đã chọn loại này.`,
        es: `La ${peak ? "cresta" : "corriente"} de cortocircuito de ${m[2]} kA supera los ${m[3]} kA de ${m[4]}; por eso se eligió este tipo.`,
        tr: `${m[2]} kA kısa devre ${peak ? "tepe akımı" : "akımı"}, ${m[4]} tipinin ${m[3]} kA sınırını aşıyor; bu nedenle bu tip seçildi.`,
        id: `${peak ? "Puncak arus" : "Arus"} hubung singkat ${m[2]} kA melebihi ${m[3]} kA pada ${m[4]}, jadi tipe ini yang dipilih.`,
      };
    },
  ],
  [
    /^No type for this duty withstands (.+?) through the switch(?: for ([\d.]+) s)?\. (.+) (\d+) A, for example, takes ([\d.]+) kA for 3 s and ([\d.]+) kA peak\. (?:It comes from the impedance of ([\d.]+) %)?/,
    (m) => {
      const need = (peak: string) => m[1]!.replace(/([\d.]+ kA) peak/, peak);
      const time = m[2] ? ` (${m[2]} s)` : "", own = `${m[3]} ${m[4]} A: 3 s ${m[5]} kA`;
      return {
        vi: `Không có loại nào chịu được dòng ngắn mạch ${need("đỉnh $1")}${time} qua bộ chuyển nấc. Ví dụ ${own}, đỉnh ${m[6]} kA. ${m[7] ? `Tính theo điện áp ngắn mạch ${m[7]} %, vui lòng kiểm tra.` : "Kiểm tra đây là dòng qua bộ chuyển nấc, không phải mức ngắn mạch của lưới."}`,
        es: `Ningún tipo soporta ${need("$1 de cresta")}${time} de cortocircuito a través del cambiador. Por ejemplo, ${own}, cresta ${m[6]} kA. ${m[7] ? `Calculado con una impedancia del ${m[7]} %: compruébela.` : "Compruebe que sea la corriente por el cambiador y no el nivel de la red."}`,
        tr: `Hiçbir tip anahtardan geçen ${need("$1 tepe")}${time} kısa devre akımına dayanmaz. Örneğin ${own}, tepe ${m[6]} kA. ${m[7] ? `%${m[7]} empedansa göre hesaplandı, empedansı kontrol edin.` : "Değerin şebeke seviyesi değil, anahtardan geçen akım olduğunu kontrol edin."}`,
        id: `Tidak ada tipe yang tahan arus hubung singkat ${need("puncak $1")}${time} melalui sakelar. Contoh ${own}, puncak ${m[6]} kA. ${m[7] ? `Dihitung dari impedansi ${m[7]} %, periksa kembali.` : "Pastikan ini arus melalui sakelar, bukan level gangguan jaringan."}`,
      };
    },
  ],
  [
    /^Possible customer data error: an impedance of ([\d.]+) % is not plausible\./,
    (m) => ({
      vi: `Điện áp ngắn mạch ${m[1]} % không hợp lý. Nhập theo phần trăm trên nhãn máy, ví dụ 10.5.`,
      es: `Una impedancia de ${m[1]} % no es verosímil. Indique el porcentaje de la placa, por ejemplo 10.5.`,
      tr: `%${m[1]} kısa devre empedansı makul değil. Etiketteki yüzdeyi girin, örneğin 10.5.`,
      id: `Impedansi ${m[1]} % tidak masuk akal. Isi persentase di pelat nama, misalnya 10.5.`,
    }),
  ],
  [
    /^([\d.]+ kA)( peak)? is over 30 times the through-current of (\d+) A and looks like the network fault level, so it was not used\. (The short circuit was checked from the impedance|Ask the transformer maker)?/,
    (m) => ({
      vi: `${m[2] ? "Đỉnh " : ""}${m[1]} lớn hơn 30 lần dòng qua ${m[3]} A, giống mức ngắn mạch của lưới nên không dùng để kiểm tra. ${!m[4] ? "Hãy nhập điện áp ngắn mạch của máy biến áp." : m[4].startsWith("The") ? "Đã kiểm tra theo điện áp ngắn mạch." : "Hãy hỏi nhà chế tạo máy biến áp dòng ngắn mạch qua bộ chuyển nấc."}`,
      es: `${m[1]}${m[2] ? " de cresta" : ""} supera 30 veces la corriente de paso de ${m[3]} A y parece el nivel de cortocircuito de la red, así que no se usó. ${!m[4] ? "Indique la impedancia del transformador." : m[4].startsWith("The") ? "Se comprobó con la impedancia." : "Pida al fabricante del transformador la corriente a través del cambiador."}`,
      tr: `${m[1]}${m[2] ? " tepe" : ""}, ${m[3]} A geçiş akımının 30 katını aşıyor ve şebeke kısa devre seviyesi gibi görünüyor; kontrolde kullanılmadı. ${!m[4] ? "Trafonun kısa devre empedansını girin." : m[4].startsWith("The") ? "Kontrol empedansa göre yapıldı." : "Anahtardan geçen akımı trafo üreticisinden isteyin."}`,
      id: `${m[1]}${m[2] ? " puncak" : ""} melebihi 30 kali arus lewat ${m[3]} A dan tampak seperti level gangguan jaringan, jadi tidak dipakai. ${!m[4] ? "Isi impedansi hubung singkat trafo." : m[4].startsWith("The") ? "Pemeriksaan memakai impedansi." : "Minta arus melalui sakelar dari pabrikan trafo."}`,
    }),
  ],
  [
    /^The impedance was not used: on an autotransformer/,
    () => ({
      vi: "Không dùng điện áp ngắn mạch: với máy tự ngẫu, dòng ngắn mạch còn phụ thuộc lưới hai phía. Hãy hỏi nhà chế tạo dòng qua bộ chuyển nấc.",
      es: "No se usó la impedancia: en un autotransformador la corriente de cortocircuito depende también de las redes. Pida al fabricante la corriente a través del cambiador.",
      tr: "Empedans kullanılmadı: ototrafoda kısa devre akımı şebekelere de bağlıdır. Anahtardan geçen akımı trafo üreticisinden isteyin.",
      id: "Impedansi tidak dipakai: pada autotransformator arus hubung singkat juga bergantung pada jaringan. Minta arus melalui sakelar dari pabrikan trafo.",
    }),
  ],
  [
    /^The impedance was not used: only the rated current is known/,
    () => ({
      vi: "Không dùng điện áp ngắn mạch vì chỉ biết dòng định mức. Hãy nhập dải điều chỉnh hoặc dòng nấc thấp nhất.",
      es: "No se usó la impedancia: solo se conoce la corriente nominal. Indique el rango de tomas o la corriente en la toma más baja.",
      tr: "Empedans kullanılmadı: yalnızca anma akımı biliniyor. Kademe aralığını veya en düşük kademe akımını girin.",
      id: "Impedansi tidak dipakai: hanya arus pengenal yang diketahui. Isi rentang tap atau arus pada tap terendah.",
    }),
  ],
  [
    /^The stated short-circuit current was checked; the impedance was not used\.$/,
    () => ({
      vi: "Đã kiểm tra theo dòng ngắn mạch đã cho, không dùng điện áp ngắn mạch.",
      es: "Se comprobó la corriente de cortocircuito indicada; la impedancia no se usó.",
      tr: "Verilen kısa devre akımı kontrol edildi, empedans kullanılmadı.",
      id: "Arus hubung singkat yang diberikan sudah diperiksa; impedansi tidak dipakai.",
    }),
  ],
  [
    /^Possible customer data error: the current is as high as ([\d.]+) A\. Check the capacity unit/,
    (m) => ({
      vi: `Dòng điện lên tới ${m[1]} A. Kiểm tra đơn vị công suất (MVA hay kVA), điện áp và dòng điện.`,
      es: `La corriente llega a ${m[1]} A. Compruebe la unidad de potencia (MVA o kVA), la tensión y la corriente.`,
      tr: `Akım ${m[1]} A gibi yüksek bir değerde. Güç birimini (MVA mı kVA mı), gerilimi ve akımı kontrol edin.`,
      id: `Arusnya mencapai ${m[1]} A. Periksa satuan daya (MVA atau kVA), tegangan, dan arus.`,
    }),
  ],
  [
    /^Possible customer data error: a rated voltage of ([\d.]+) kV is not plausible\./,
    (m) => ({
      vi: `Điện áp định mức ${m[1]} kV không hợp lý. Nhập theo kV, ví dụ 110.`,
      es: `Una tensión nominal de ${m[1]} kV no es verosímil. Indíquela en kV, por ejemplo 110.`,
      tr: `${m[1]} kV anma gerilimi makul değil. Değeri kV olarak girin, örneğin 110.`,
      id: `Tegangan pengenal ${m[1]} kV tidak wajar. Isi dalam kV, misalnya 110.`,
    }),
  ],
  [
    /^Possible customer data error: a step of ([\d.]+) % is not plausible\./,
    (m) => ({
      vi: `Mỗi nấc ${m[1]} % không hợp lý. Nhập theo phần trăm, ví dụ 1.25.`,
      es: `Un escalón del ${m[1]} % no es verosímil. Indíquelo en porcentaje, por ejemplo 1.25.`,
      tr: `Kademe başına % ${m[1]} makul değil. Değeri yüzde olarak girin, örneğin 1.25.`,
      id: `Langkah ${m[1]} % tidak wajar. Isi dalam persen, misalnya 1.25.`,
    }),
  ],
  [
    /^Possible customer data error: a current safety factor of ([\d.]+) is not plausible\./,
    (m) => ({
      vi: `Hệ số an toàn dòng điện ${m[1]} không hợp lý. Kiểm tra dấu thập phân, ví dụ 1.2.`,
      es: `Un factor de seguridad de corriente de ${m[1]} no es verosímil. Compruebe el punto decimal, por ejemplo 1.2.`,
      tr: `${m[1]} akım emniyet katsayısı makul değil. Ondalık noktayı kontrol edin, örneğin 1.2.`,
      id: `Faktor keamanan arus ${m[1]} tidak wajar. Periksa tanda desimal, misalnya 1.2.`,
    }),
  ],
  [
    /^Possible customer data error: the current is only ([\d.]+) A\. Check the capacity unit/,
    (m) => ({
      vi: `Dòng điện chỉ có ${m[1]} A. Kiểm tra đơn vị công suất (MVA hay kVA), điện áp và dòng điện.`,
      es: `La corriente es de solo ${m[1]} A. Compruebe la unidad de potencia (MVA o kVA), la tensión y la corriente.`,
      tr: `Akım yalnızca ${m[1]} A. Güç birimini (MVA mı kVA mı), gerilimi ve akımı kontrol edin.`,
      id: `Arusnya hanya ${m[1]} A. Periksa satuan daya (MVA atau kVA), tegangan, dan arus.`,
    }),
  ],
  [
    new RegExp(`^Possible customer data error: (${Object.keys(DIST).map((k) => k.replace(/[()]/g, "\\$&")).join("|")}) AC \\(([\\d.]+) kV\\) ≥ LI \\(([\\d.]+) kV\\)\\.`),
    (m) => ({
      vi: `Cách điện ${DIST[m[1]].vi.replace("cách điện ", "")}: AC (${m[2]} kV) không thấp hơn LI (${m[3]} kV). Có thể LI và AC bị nhập ngược; hãy hỏi lại khách hàng.`,
      es: `Aislamiento ${DIST[m[1]].es.replace("aislamiento ", "")}: AC (${m[2]} kV) no es menor que LI (${m[3]} kV). LI y AC pueden estar invertidos; consulte al cliente.`,
      tr: `Yalıtım, ${DIST[m[1]].tr}: AC (${m[2]} kV), LI değerinden (${m[3]} kV) düşük değil. LI ve AC yer değiştirmiş olabilir; müşteriye sorun.`,
      id: `Isolasi ${DIST[m[1]].id.replace("isolasi ", "")}: AC (${m[2]} kV) tidak lebih rendah dari LI (${m[3]} kV). LI dan AC mungkin tertukar; tanyakan ke pelanggan.`,
    }),
  ],
  [
    /^Possible customer data error: withstand between selector contacts \(a1\) exceeds across-tap withstand \(a\)\./,
    () => ({
      vi: "Mức chịu giữa các tiếp điểm bộ chọn (a1) cao hơn hai đầu cuộn điều chỉnh (a). Có thể a và a1 bị nhập ngược; hãy hỏi lại khách hàng.",
      es: "La tensión soportada entre contactos del selector (a1) supera la de todo el devanado de regulación (a). a y a1 pueden estar invertidos; consulte al cliente.",
      tr: "Seçici kontakları arası dayanım (a1), tüm ayar sargısının dayanımından (a) yüksek. a ve a1 yer değiştirmiş olabilir; müşteriye sorun.",
      id: "Ketahanan antar-kontak selektor (a1) lebih tinggi dari seluruh belitan pengatur (a). a dan a1 mungkin tertukar; tanyakan ke pelanggan.",
    }),
  ],
  [
    /^Possible customer data error: across-tap withstand \(a\) exceeds earth withstand\./,
    () => ({
      vi: "Mức chịu a cao hơn mức chịu với đất, hiếm gặp ở máy biến áp điện lực. Hãy kiểm tra lại các cột số liệu.",
      es: "La tensión soportada a supera la de tierra, algo poco común en transformadores de potencia. Compruebe las columnas del pedido.",
      tr: "a dayanımı toprağa dayanımdan yüksek; güç transformatörlerinde nadirdir. Sipariş formundaki sütunları kontrol edin.",
      id: "Ketahanan a lebih tinggi dari ketahanan ke tanah, jarang pada transformator daya. Periksa kolom pada lembar pesanan.",
    }),
  ],
  [
    /^Possible customer data error: stated Imax \(([\d.]+) A\) differs by ~(3|√3)× from calculated ([\d.]+) A/,
    (m) => ({
      vi: `Dòng lớn nhất đã cho ${m[1]} A lệch khoảng ${m[2]} lần so với ${m[3]} A tính từ công suất. ${m[2] === "3" ? "Có thể nhầm công suất một pha với cả tổ ba pha." : "Có thể nhầm điện áp pha với điện áp dây."}`,
      es: `La corriente máxima indicada, ${m[1]} A, difiere unas ${m[2]} veces de los ${m[3]} A calculados. ${m[2] === "3" ? "Puede haberse confundido la potencia de una unidad monofásica con la del banco." : "Puede haberse confundido la tensión de fase con la de línea."}`,
      tr: `Verilen azami akım ${m[1]} A, hesaplanan ${m[3]} A değerinden yaklaşık ${m[2]} kat farklı. ${m[2] === "3" ? "Tek fazlı ünite gücü ile üç fazlı grup gücü karışmış olabilir." : "Faz gerilimi ile hat gerilimi karışmış olabilir."}`,
      id: `Arus maksimum yang diberikan, ${m[1]} A, berbeda sekitar ${m[2]} kali dari ${m[3]} A hasil hitungan. ${m[2] === "3" ? "Daya satu unit satu fasa mungkin tertukar dengan daya bank tiga fasa." : "Tegangan fasa mungkin tertukar dengan tegangan saluran."}`,
    }),
  ],
  [
    /^Data check: stated current \(([\d.]+) A\) is close to rated \(([\d.]+) A\) but well below lowest-tap \(([\d.]+) A\)/,
    (m) => ({
      vi: `Dòng đã cho ${m[1]} A gần dòng định mức (${m[2]} A) nhưng thấp hơn nhiều so với dòng ở nấc thấp nhất (${m[3]} A). Hãy xác nhận đó là dòng định mức hay dòng lớn nhất.`,
      es: `La corriente indicada, ${m[1]} A, es casi la nominal (${m[2]} A) y muy inferior a la de la toma más baja (${m[3]} A). Confirme si es la nominal o la máxima.`,
      tr: `Verilen akım ${m[1]} A, anma akımına (${m[2]} A) yakın ama en düşük kademedeki akımın (${m[3]} A) çok altında. Anma akımı mı azami akım mı olduğunu doğrulayın.`,
      id: `Arus yang diberikan, ${m[1]} A, mendekati arus pengenal (${m[2]} A) tetapi jauh di bawah arus tap terendah (${m[3]} A). Pastikan itu arus pengenal atau arus maksimum.`,
    }),
  ],
  [
    /^Possible customer data error: one-sided tap range is ([\d.]+)% \((\d+) × ([\d.]+)%\)\./,
    (m) => ({
      vi: `Dải điều chỉnh một phía tới ${m[1]}% (${m[2]} × ${m[3]}%). Kiểm tra xem tổng dải có bị nhập thành % mỗi nấc không.`,
      es: `El rango de regulación por un lado llega al ${m[1]} % (${m[2]} × ${m[3]} %). Compruebe si se indicó el rango total como % por escalón.`,
      tr: `Tek yönlü ayar aralığı %${m[1]} (${m[2]} × %${m[3]}). Toplam aralık, kademe başına yüzde olarak girilmiş olabilir.`,
      id: `Rentang pengaturan satu sisi mencapai ${m[1]}% (${m[2]} × ${m[3]}%). Periksa apakah rentang total diisi sebagai % per tap.`,
    }),
  ],
  [
    /^Possible customer data error: step voltage Ust = ([\d.]+) V is outside typical OLTC magnitude/,
    (m) => ({
      vi: `Điện áp nấc ${m[1]} V nằm ngoài khoảng thường gặp (100–6000 V). Kiểm tra đơn vị V / kV hoặc dấu thập phân.`,
      es: `La tensión de escalón, ${m[1]} V, está fuera de lo habitual (100–6000 V). Compruebe la unidad (V o kV) o la coma decimal.`,
      tr: `Kademe gerilimi ${m[1]} V, olağan aralığın (100–6000 V) dışında. Birimi (V / kV) veya ondalık ayırıcıyı kontrol edin.`,
      id: `Tegangan tap ${m[1]} V di luar kisaran umum (100–6000 V). Periksa satuan V / kV atau tanda desimal.`,
    }),
  ],
  [
    /^Possible customer data error: stated earth Um ([\d.]+) kV \((.+?) kV\) conflicts with stated earth withstand \((.+?) kV\)\./,
    (m) => ({
      vi: `Um ${m[1]} kV đã chọn (${m[2]} kV) không khớp với mức chịu với đất đã nhập (${m[3]} kV). Hãy hỏi khách hàng lấy theo giá trị nào.`,
      es: `La Um indicada, ${m[1]} kV (${m[2]} kV), no concuerda con el aislamiento a tierra indicado (${m[3]} kV). Pregunte al cliente cuál vale.`,
      tr: `Verilen Um ${m[1]} kV (${m[2]} kV), girilen toprağa dayanımla (${m[3]} kV) çelişiyor. Hangisinin geçerli olduğunu müşteriye sorun.`,
      id: `Um ${m[1]} kV yang diberikan (${m[2]} kV) tidak cocok dengan ketahanan ke tanah yang diisi (${m[3]} kV). Tanyakan ke pelanggan mana yang berlaku.`,
    }),
  ],
  [
    /^Possible customer data error: autotransformer HV\/MV ratio ([\d.]+)\/([\d.]+) kV \(([\d.]+)\) is unusual/,
    (m) => ({
      vi: `Tỷ số cao/trung áp ${m[1]}/${m[2]} kV (${m[3]}) của máy tự ngẫu khác thường (thường 1.1–4.5). Kiểm tra xem trung áp có bị nhập thành điện áp cuộn thứ ba không.`,
      es: `La relación AT/MT ${m[1]}/${m[2]} kV (${m[3]}) del autotransformador es inusual (normal 1.1–4.5). Compruebe si se indicó como MT la tensión del terciario.`,
      tr: `Ototransformatörün YG/OG oranı ${m[1]}/${m[2]} kV (${m[3]}) olağan dışı (genelde 1.1–4.5). OG yerine üçüncü sargı gerilimi girilmiş olabilir.`,
      id: `Rasio TT/TM autotransformator ${m[1]}/${m[2]} kV (${m[3]}) tidak lazim (biasanya 1.1–4.5). Periksa apakah tegangan belitan tersier diisi sebagai TM.`,
    }),
  ],
  [
    /^Stated (a|b|c1|c2) \((.+?)\) is above the highest available for this duty \((.+?)\)\. Contact engineering\.$/,
    (m) => ({
      vi: `${m[1]} yêu cầu ${m[2]}, vượt mức cao nhất chọn được cho điều kiện này (${m[3]}). Liên hệ kỹ thuật.`,
      es: `${m[1]} exige ${m[2]}, por encima del máximo disponible para este servicio (${m[3]}). Contacte con ingeniería.`,
      tr: `${m[1]} için ${m[2]} isteniyor; bu göreve uyan en yüksek değeri (${m[3]}) aşıyor. Mühendislikle görüşün.`,
      id: `${m[1]} diminta ${m[2]}, di atas nilai tertinggi untuk kondisi ini (${m[3]}). Hubungi bagian teknik.`,
    }),
  ],
  [
    /^Earth (LI|AC) ([\d.]+) kV exceeds the catalogue limit of ([\d.]+) kV\.$/,
    ([, test, need, limit]) => ({
      vi: `${test} với đất ${need} kV vượt giới hạn danh mục ${limit} kV.`,
      es: `${test} a tierra de ${need} kV supera el límite de catálogo de ${limit} kV.`,
      tr: `Toprak ${test} değeri ${need} kV, katalog sınırı olan ${limit} kV değerini aşıyor.`,
      id: `${test} ke tanah ${need} kV melebihi batas katalog ${limit} kV.`,
    }),
  ],
  [
    /^Sized on the rated current, below the lowest-tap current; for full capacity at the lowest tap, size on that current\.$/,
    () => ({
      vi: `Đã chọn theo dòng định mức, thấp hơn dòng ở nấc thấp nhất; nếu cần đủ công suất ở nấc thấp nhất, hãy chọn theo dòng ở nấc đó.`,
      es: `Dimensionado con la corriente nominal, inferior a la de la toma más baja; si esa toma debe dar plena potencia, use su corriente.`,
      tr: `Anma akımına göre seçildi; en düşük kademe akımı daha yüksektir. O kademede tam güç gerekiyorsa o akıma göre seçin.`,
      id: `Dipilih menurut arus pengenal, lebih rendah daripada arus tap terendah; bila tap itu harus berkapasitas penuh, pakai arusnya.`,
    }),
  ],
  [
    /^Variable flux: sized on the worst tap; check the maker's table\.$/,
    () => ({
      vi: `Từ thông biến thiên: tính theo nấc bất lợi nhất; hãy đối chiếu bảng nấc của nhà sản xuất.`,
      es: `Flujo variable: calculado en la toma más desfavorable; compruebe la tabla de tomas del fabricante.`,
      tr: `Değişken akı: en elverişsiz kademeye göre hesaplandı; üreticinin kademe tablosunu kontrol edin.`,
      id: `Fluks variabel: dihitung pada tap terberat; periksa tabel tap pabrikan.`,
    }),
  ],
  [
    /^(CVT|CZ) is catalogued for linear regulation only; engineering confirmation is required for this regulation mode\.$/,
    (m) => ({
      vi: `${m[1]} trong catalogue chỉ có kiểu điều chỉnh tuyến tính; cần bộ phận kỹ thuật xác nhận cho chế độ điều chỉnh này.`,
      es: `${m[1]} figura en catálogo solo para regulación lineal; se requiere confirmación de ingeniería para este modo de regulación.`,
      tr: `${m[1]} katalogda yalnızca doğrusal ayar içindir; bu ayar modu için mühendislik onayı gerekir.`,
      id: `${m[1]} di katalog hanya untuk regulasi linear; diperlukan konfirmasi teknis untuk mode regulasi ini.`,
    }),
  ],
  // Engine cautions. The 1% over-rating note went with the tolerance
  // (2026-11-04 audit D2: IEC 60214-2 says "not less than").
  [
    /^Step voltage not specified; step-voltage and step-capacity limits were not checked\.$/,
    () => ({
      vi: `Chưa nhập điện áp nấc; giới hạn điện áp nấc và công suất nấc chưa được kiểm tra.`,
      es: `No se indicó la tensión de escalón; no se comprobaron los límites de tensión ni de potencia por escalón.`,
      tr: `Kademe gerilimi belirtilmedi; kademe gerilimi ve kademe gücü sınırları kontrol edilmedi.`,
      id: `Tegangan per tap tidak diisi; batas tegangan tap dan kapasitas tap tidak diperiksa.`,
    }),
  ],

  [
    /^Tap code (\S+) is not a standard connection diagram; engineering confirmation is required\.$/,
    (m) => ({
      vi: `Mã nấc ${m[1]} không thuộc sơ đồ đấu dây tiêu chuẩn; cần bộ phận kỹ thuật xác nhận.`,
      es: `El código de tomas ${m[1]} no corresponde a un esquema de conexión estándar; requiere confirmación de ingeniería.`,
      tr: `${m[1]} kademe kodu standart bağlantı şeması değildir; mühendislik onayı gerekir.`,
      id: `Kode tap ${m[1]} bukan diagram sambungan standar; diperlukan konfirmasi teknis.`,
    }),
  ],

  [
    /^Compound types do not use a selector grade; set selector grade (\S+) to Auto or choose combined construction\.$/,
    (m) => ({
      vi: `Loại phức hợp không có cấp bộ chọn; hãy đặt cấp ${m[1]} về Tự động hoặc chọn kết cấu tổ hợp.`,
      es: `Los tipos compuestos no utilizan clase de selector; cambie la clase ${m[1]} a Automático o elija construcción combinada.`,
      tr: `Bileşik tiplerde seçici sınıfı yoktur; ${m[1]} sınıfını Otomatik yapın veya kombine yapıyı seçin.`,
      id: `Tipe kompon tidak menggunakan kelas selektor; ubah kelas ${m[1]} ke Otomatis atau pilih konstruksi kombinasi.`,
    }),
  ],
  [
    /^No model with a selector grade fits this mounting and switching medium; set selector grade (\S+) to Auto\.$/,
    (m) => ({
      vi: `Không có mẫu có cấp bộ chọn phù hợp với kiểu lắp và môi chất này; hãy đặt cấp ${m[1]} về Tự động.`,
      es: `Ningún modelo con clase de selector se ajusta a este montaje y medio de corte; cambie la clase ${m[1]} a Automático.`,
      tr: `Bu montaj ve kesme ortamına uyan seçici sınıflı model yok; ${m[1]} sınıfını Otomatik yapın.`,
      id: `Tidak ada model berkelas selektor yang sesuai untuk pemasangan dan media ini; ubah kelas ${m[1]} ke Otomatis.`,
    }),
  ],
  [
    /^The brochure gives no internal insulation for SV at Um 72\.5 kV; confirm with the factory\.$/,
    () => ({
      vi: "Tài liệu không nêu cách điện bên trong của SV ở Um 72.5 kV; hãy xác nhận với nhà máy.",
      es: "El catálogo no indica el aislamiento interno de SV para Um 72.5 kV; confírmelo con la fábrica.",
      tr: "Katalog, SV için Um 72.5 kV iç yalıtım değerini vermiyor; fabrikaya doğrulatın.",
      id: "Brosur tidak mencantumkan isolasi dalam SV pada Um 72.5 kV; konfirmasikan ke pabrik.",
    }),
  ],
  [
    /^Selector grade (\S+) is not made at Um ([\d.]+) kV; grade (\S+) selected\.$/,
    ([, from, um, to]) => ({
      vi: `Um ${um} kV không có cấp bộ chọn ${from}; đã chọn cấp ${to}.`,
      es: `No existe la clase de selector ${from} para Um ${um} kV; se seleccionó la clase ${to}.`,
      tr: `Um ${um} kV için ${from} seçici sınıfı yok; ${to} sınıfı seçildi.`,
      id: `Um ${um} kV tidak memiliki kelas selektor ${from}; kelas ${to} dipilih.`,
    }),
  ],
  [
    /^Selector grade automatically raised from (\S+) to (\S+) to meet the insulation requirements\.$/,
    (m) => ({
      vi: `Cấp bộ chọn đã tự động nâng từ ${m[1]} lên ${m[2]} để đáp ứng yêu cầu cách điện.`,
      es: `La clase del selector se elevó automáticamente de ${m[1]} a ${m[2]} para cumplir los requisitos de aislamiento.`,
      tr: `Seçici sınıfı, yalıtım gereksinimlerini karşılamak için otomatik olarak ${m[1]}'den ${m[2]}'ye yükseltildi.`,
      id: `Kelas selektor dinaikkan otomatis dari ${m[1]} ke ${m[2]} untuk memenuhi persyaratan isolasi.`,
    }),
  ],
  [
    /^Catalogue across-tap withstand data is not available for (\S+); across-tap insulation was not checked and requires engineering confirmation\.$/,
    (m) => ({
      vi: `Catalogue chưa có dữ liệu điện áp chịu đựng giữa các nấc cho ${m[1]}; hạng mục này chưa được kiểm tra, cần kỹ thuật xác nhận.`,
      es: `El catálogo no dispone de datos de rigidez entre tomas para ${m[1]}; no se comprobó este aislamiento y requiere confirmación de ingeniería.`,
      tr: `Katalogda ${m[1]} için kademeler arası dayanım verisi yoktur; bu yalıtım kontrol edilmedi ve mühendislik onayı gerekir.`,
      id: `Data ketahanan antar-tap untuk ${m[1]} tidak tersedia di katalog; isolasi ini tidak diperiksa dan perlu konfirmasi teknis.`,
    }),
  ],
  [
    /^(?:Selector-contact \(a1\) withstand is unverified for|Catalogue data does not specify adjacent-tap \(a1\) withstand for) (\S+); the entered a1 value was not checked and requires engineering confirmation\.$/,
    (m) => ({
      vi: `Chưa xác minh điện áp chịu đựng giữa các tiếp điểm bộ chọn (a1) cho ${m[1]}; giá trị a1 đã nhập chưa được kiểm tra, cần kỹ thuật xác nhận.`,
      es: `No se ha verificado la rigidez entre contactos del selector (a1) para ${m[1]}; el valor a1 indicado no se comprobó y requiere confirmación de ingeniería.`,
      tr: `Katalogda ${m[1]} için seçici kontakları arası (a1) dayanım doğrulanmamıştır; girilen a1 değeri kontrol edilmedi ve mühendislik onayı gerekir.`,
      id: `Belum terverifikasi ketahanan antar-kontak selektor (a1) untuk ${m[1]}; nilai a1 yang diisi tidak diperiksa dan perlu konfirmasi teknis.`,
    }),
  ],
  // 2026-11-04 r2 engine track (ENGINE-1/2/3, ORDERS-1/9)
  [
    /^Selector grade (\S+) selected from the specified across-tap insulation, below the standard grade (\S+) for Um ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} được chọn theo cách điện giữa các nấc đã nhập, thấp hơn cấp tiêu chuẩn ${m[2]} cho Um ${m[3]} kV.`,
      es: `Clase del selector ${m[1]} seleccionada según el aislamiento entre tomas indicado, inferior a la clase estándar ${m[2]} para Um ${m[3]} kV.`,
      tr: `Seçici sınıfı ${m[1]}, belirtilen kademeler arası yalıtıma göre seçildi; Um ${m[3]} kV için standart ${m[2]} sınıfının altındadır.`,
      id: `Kelas selektor ${m[1]} dipilih dari isolasi antar-tap yang diisi, di bawah kelas standar ${m[2]} untuk Um ${m[3]} kV.`,
    }),
  ],

  [
    /^Manually selected selector grade (\S+) is below the standard grade (\S+) for Um ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} được chọn thủ công, thấp hơn cấp tiêu chuẩn ${m[2]} cho Um ${m[3]} kV.`,
      es: `La clase del selector ${m[1]} seleccionada manualmente es inferior a la clase estándar ${m[2]} para Um ${m[3]} kV.`,
      tr: `Manuel seçilen ${m[1]} seçici sınıfı, Um ${m[3]} kV için standart ${m[2]} sınıfının altındadır.`,
      id: `Kelas selektor ${m[1]} yang dipilih manual berada di bawah kelas standar ${m[2]} untuk Um ${m[3]} kV.`,
    }),
  ],

  [
    /^Selector grade automatically raised to (\S+) for a tapped winding of 330 kV class or above\.$/,
    (m) => ({
      vi: `Cấp bộ chọn đã tự động nâng lên ${m[1]} do cuộn điều chỉnh từ cấp 330 kV trở lên.`,
      es: `La clase del selector se elevó automáticamente a ${m[1]} por ser un devanado regulado de clase 330 kV o superior.`,
      tr: `330 kV sınıfı ve üzeri ayar sargısı nedeniyle seçici sınıfı otomatik olarak ${m[1]}'ye yükseltildi.`,
      id: `Kelas selektor dinaikkan otomatis ke ${m[1]} untuk belitan regulasi kelas 330 kV ke atas.`,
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
    /^Contact (\S+) covers up to (\d+) positions; (\d+) requested\.$/,
    (m) => ({
      vi: `Tiếp điểm ${m[1]} chỉ đáp ứng tối đa ${m[2]} vị trí; yêu cầu ${m[3]}.`,
      es: `El contacto ${m[1]} cubre hasta ${m[2]} posiciones; se solicitaron ${m[3]}.`,
      tr: `${m[1]} kontağı en fazla ${m[2]} konumu karşılar; ${m[3]} talep edildi.`,
      id: `Kontak ${m[1]} mencakup hingga ${m[2]} posisi; diminta ${m[3]}.`,
    }),
  ],
  // 2026-11-04 r3 engine track (ENGINE-6/7/8/10)
  [
    /^No ([\d.]+) kV catalogue model covers this duty; stepped up to Um ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Không có mẫu ${m[1]} kV nào trong catalogue đáp ứng chế độ này; đã tự động nâng lên cấp Um ${m[2]} kV.`,
      es: `Ningún modelo de catálogo de ${m[1]} kV cubre este servicio; se elevó automáticamente a Um ${m[2]} kV.`,
      tr: `Katalogda bu görevi karşılayan ${m[1]} kV model yok; otomatik olarak Um ${m[2]} kV sınıfına yükseltildi.`,
      id: `Tidak ada model katalog ${m[1]} kV yang memenuhi beban ini; dinaikkan otomatis ke Um ${m[2]} kV.`,
    }),
  ],

  [
    /^Phase-to-phase insulation exceeds the star-point \(Y\) limit \(([\d.]+)\/([\d.]+) kV\); switched to delta \(D\) insulation \(([\d.]+)\/([\d.]+) kV\)\.$/,
    (m) => ({
      vi: `Cách điện pha-pha vượt giới hạn điểm sao (Y) (${m[1]}/${m[2]} kV); đã chuyển sang cách điện tam giác (D) (${m[3]}/${m[4]} kV).`,
      es: `El aislamiento entre fases supera el límite en estrella (Y) (${m[1]}/${m[2]} kV); se cambió a aislamiento en triángulo (D) (${m[3]}/${m[4]} kV).`,
      tr: `Fazlar arası yalıtım yıldız noktası (Y) sınırını (${m[1]}/${m[2]} kV) aşıyor; üçgen (D) yalıtımına (${m[3]}/${m[4]} kV) geçildi.`,
      id: `Isolasi antar-fasa melampaui batas titik bintang (Y) (${m[1]}/${m[2]} kV); dialihkan ke isolasi delta (D) (${m[3]}/${m[4]} kV).`,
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
    /^Selector grade (\S+) selected from the specified across-tap withstand \((.+) kV; 330 kV class alone gives (\S+)\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn ${m[1]} được chọn theo điện áp chịu đựng giữa các nấc đã nhập (${m[2]} kV; cấp 330 kV cho mức ${m[3]}).`,
      es: `Clase del selector ${m[1]} seleccionada según la rigidez entre tomas indicada (${m[2]} kV; la clase 330 kV da ${m[3]}).`,
      tr: `Seçici sınıfı ${m[1]}, belirtilen kademeler arası dayanım gerilimine göre seçildi (${m[2]} kV; 330 kV sınıfı ${m[3]} verir).`,
      id: `Kelas selektor ${m[1]} dipilih dari tegangan ketahanan antar-tap yang diisi (${m[2]} kV; kelas 330 kV menghasilkan ${m[3]}).`,
    }),
  ],

  [
    /^Negative tapping range \(([\d.]+)%\) is unusually wide, giving a lowest-tap current of ([\d.]+) A; verify against the order specification\.$/,
    (m) => ({
      vi: `Dải điều chỉnh âm (${m[1]}%) lớn bất thường, cho dòng ở nấc thấp nhất ${m[2]} A; vui lòng kiểm tra lại quy cách đặt hàng.`,
      es: `El rango negativo de regulación (${m[1]}%) es inusualmente amplio y da una corriente de ${m[2]} A en la toma más baja; verifíquelo con la especificación de pedido.`,
      tr: `Negatif ayar aralığı (%${m[1]}) alışılmadık derecede geniş olup en düşük kademe akımı ${m[2]} A'dır; sipariş şartnamesiyle doğrulayın.`,
      id: `Rentang tap negatif (${m[1]}%) sangat lebar dengan arus tap terendah ${m[2]} A; periksa kembali pada spesifikasi pesanan.`,
    }),
  ],

  [
    /^Selector grade automatically set to (\S+) per Turkish 110 kV neutral practice \(grade (\S+) also meets the duty\)\.$/,
    (m) => ({
      vi: `Cấp bộ chọn đã tự động đặt ở ${m[1]} theo thông lệ trung tính 110 kV tại Thổ Nhĩ Kỳ (cấp ${m[2]} cũng đáp ứng).`,
      es: `Clase del selector fijada automáticamente en ${m[1]} según la práctica habitual en neutros de 110 kV en Turquía (la clase ${m[2]} también cumple).`,
      tr: `Seçici sınıfı, Türkiye 110 kV nötr uygulamasına göre otomatik olarak ${m[1]} seçildi (${m[2]} sınıfı da yeterlidir).`,
      id: `Kelas selektor ditetapkan otomatis ke ${m[1]} sesuai praktik netral 110 kV di Turki (kelas ${m[2]} juga memenuhi).`,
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
    /^Neutral insulation to earth not specified; Um 40\.5 kV selected automatically \(many projects require 72\.5 kV\)\.$/,
    () => ({
      vi: `Chưa nhập cách điện trung tính với đất; đã tự động chọn Um 40.5 kV (nhiều dự án yêu cầu 72.5 kV).`,
      es: `Aislamiento a tierra del neutro no indicado; se seleccionó automáticamente Um 40.5 kV (muchos proyectos requieren 72.5 kV).`,
      tr: `Nötr toprağa yalıtımı belirtilmedi; otomatik olarak Um 40.5 kV seçildi (birçok proje 72.5 kV ister).`,
      id: `Isolasi netral ke tanah tidak diisi; Um 40.5 kV dipilih otomatis (banyak proyek mensyaratkan 72.5 kV).`,
    }),
  ],

  [
    /^Neutral insulation to earth not specified; Um ([\d.]+) kV selected per Italian practice \(some projects use 72\.5 kV\)\.$/,
    (m) => ({
      vi: `Chưa nhập cách điện trung tính với đất; đã tự động chọn Um ${m[1]} kV theo thông lệ tại Ý (một số dự án dùng 72.5 kV).`,
      es: `Aislamiento a tierra del neutro no indicado; se seleccionó Um ${m[1]} kV según la práctica habitual en Italia (algunos proyectos usan 72.5 kV).`,
      tr: `Nötr toprağa yalıtımı belirtilmedi; İtalya uygulamasına göre Um ${m[1]} kV seçildi (bazı projeler 72.5 kV kullanır).`,
      id: `Isolasi netral ke tanah tidak diisi; Um ${m[1]} kV dipilih sesuai praktik di Italia (sebagian proyek memakai 72.5 kV).`,
    }),
  ],

  [
    /^Neutral insulation to earth not specified; Um ([\d.]+) kV selected per Turkish practice\.$/,
    (m) => ({
      vi: `Chưa nhập cách điện trung tính với đất; đã tự động chọn Um ${m[1]} kV theo thông lệ tại Thổ Nhĩ Kỳ.`,
      es: `Aislamiento a tierra del neutro no indicado; se seleccionó Um ${m[1]} kV según la práctica habitual en Turquía.`,
      tr: `Nötr toprağa yalıtımı belirtilmedi; Türkiye uygulamasına göre Um ${m[1]} kV seçildi.`,
      id: `Isolasi netral ke tanah tidak diisi; Um ${m[1]} kV dipilih sesuai praktik di Turki.`,
    }),
  ],

  [
    /^Neutral insulation to earth not specified; Um ([\d.]+) kV selected automatically \(many projects use 72\.5 kV\)\.$/,
    (m) => ({
      vi: `Chưa nhập cách điện trung tính với đất; đã tự động chọn Um ${m[1]} kV (nhiều dự án dùng 72.5 kV).`,
      es: `Aislamiento a tierra del neutro no indicado; se seleccionó automáticamente Um ${m[1]} kV (muchos proyectos usan 72.5 kV).`,
      tr: `Nötr toprağa yalıtımı belirtilmedi; otomatik olarak Um ${m[1]} kV seçildi (birçok proje 72.5 kV kullanır).`,
      id: `Isolasi netral ke tanah tidak diisi; Um ${m[1]} kV dipilih otomatis (banyak proyek memakai 72.5 kV).`,
    }),
  ],

  [
    /^MV line: insulation to earth not specified; Um ([\d.]+) kV selected automatically\.$/,
    (m) => ({
      vi: `Đường dây trung áp: chưa nhập cách điện với đất; đã tự động chọn Um ${m[1]} kV.`,
      es: `Línea de MT: aislamiento a tierra no indicado; se seleccionó automáticamente Um ${m[1]} kV.`,
      tr: `OG hattı: toprağa yalıtım belirtilmedi; otomatik olarak Um ${m[1]} kV seçildi.`,
      id: `Saluran TM: isolasi ke tanah tidak diisi; Um ${m[1]} kV dipilih otomatis.`,
    }),
  ],
  [
    /^Series winding MV end: insulation to earth not specified; Um ([\d.]+) kV selected automatically\.$/,
    (m) => ({
      vi: `Đầu trung áp cuộn nối tiếp: chưa nhập cách điện với đất; đã tự động chọn Um ${m[1]} kV.`,
      es: `Extremo MT del devanado serie: aislamiento a tierra no indicado; se seleccionó automáticamente Um ${m[1]} kV.`,
      tr: `Seri sargı OG ucu: toprağa yalıtım belirtilmedi; otomatik olarak Um ${m[1]} kV seçildi.`,
      id: `Ujung TM belitan seri: isolasi ke tanah tidak diisi; Um ${m[1]} kV dipilih otomatis.`,
    }),
  ],
  [
    /^Neutral-end regulation operates under variable flux and is sized for the worst-case tap; verify each tap against the transformer tap table\.$/,
    () => ({
      vi: `Điều áp tại trung tính có từ thông biến thiên, đã tính theo nấc bất lợi nhất; vui lòng kiểm tra từng nấc theo bảng phân nấc của máy biến áp.`,
      es: `La regulación en el neutro opera con flujo variable y se dimensionó para la toma más desfavorable; verifique cada toma con la tabla de tomas del transformador.`,
      tr: `Nötr ucu ayarı değişken akı ile çalışır ve en olumsuz kademeye göre seçilmiştir; her kademeyi transformatör kademe tablosundan doğrulayın.`,
      id: `Regulasi di ujung netral bekerja dengan fluks variabel dan dihitung pada tap terburuk; periksa setiap tap pada tabel tap transformator.`,
    }),
  ],

  [
    /^Autotransformer step voltage is (\d+) V at the rated tap; this model is limited to (\d+) V at the highest-voltage step\.$/,
    (m) => ({
      vi: `Điện áp nấc máy biến áp tự ngẫu ở nấc định mức là ${m[1]} V; mẫu này không đáp ứng nếu nấc lớn nhất vượt quá ${m[2]} V.`,
      es: `La tensión de escalón del autotransformador es de ${m[1]} V en la toma nominal; este modelo tiene un límite de ${m[2]} V en el escalón máximo.`,
      tr: `Ototransformatörün anma kademesindeki kademe gerilimi ${m[1]} V'dur; en yüksek kademe ${m[2]} V'u aşarsa bu model yetersiz kalır.`,
      id: `Tegangan per tap autotransformator pada tap pengenal adalah ${m[1]} V; model ini tidak mencukupi jika tap maksimum melebihi ${m[2]} V.`,
    }),
  ],

  [
    /^Specified maximum current \(([\d.]+) A\) is below the rated current; sized on the (?:calculated ([\d.]+) A|rated current × ([\d.]+))\. Verify against the order specification\.$/,
    (m) => ({
      vi: `Dòng điện tối đa đã nhập (${m[1]} A) thấp hơn dòng định mức; đã chọn theo ${m[2] ? `giá trị tính toán ${m[2]} A` : `dòng định mức × ${m[3]}`}. Vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La corriente máxima indicada (${m[1]} A) es inferior a la corriente nominal; se dimensionó con ${m[2] ? `los ${m[2]} A calculados` : `la corriente nominal × ${m[3]}`}. Revise la especificación de pedido.`,
      tr: `Belirtilen azami akım (${m[1]} A) anma akımının altındadır; ${m[2] ? `hesaplanan ${m[2]} A` : `anma akımı × ${m[3]}`} ile seçim yapıldı. Sipariş şartnamesini kontrol edin.`,
      id: `Arus maksimum yang diisi (${m[1]} A) di bawah arus pengenal; pemilihan menggunakan ${m[2] ? `nilai hitungan ${m[2]} A` : `arus pengenal × ${m[3]}`}. Periksa spesifikasi pesanan.`,
    }),
  ],

  [
    /^Specified maximum current \(([\d.]+) A\) is below the calculated ([\d.]+) A; treated as current-limited below −([\d.]+)% and sized on the (?:specified value|rated current × ([\d.]+))\.$/,
    (m) => ({
      vi: `Dòng điện tối đa đã nhập (${m[1]} A) thấp hơn giá trị tính toán (${m[2]} A); được hiểu là giới hạn dòng dưới −${m[3]}% và chọn theo ${m[4] ? `dòng định mức × ${m[4]}` : "giá trị đã nhập"}.`,
      es: `La corriente máxima indicada (${m[1]} A) es menor que la calculada (${m[2]} A); se asume limitada por debajo de −${m[3]}% y se dimensiona con ${m[4] ? `la corriente nominal × ${m[4]}` : "el valor indicado"}.`,
      tr: `Belirtilen azami akım (${m[1]} A) hesaplanan değerin (${m[2]} A) altındadır; −%${m[3]} altında sınırlı kabul edilerek ${m[4] ? `anma akımı × ${m[4]}` : "belirtilen değer"} ile seçildi.`,
      id: `Arus maksimum yang diisi (${m[1]} A) lebih rendah dari hitungan (${m[2]} A); dianggap dibatasi di bawah −${m[3]}% dan dipilih sesuai ${m[4] ? `arus pengenal × ${m[4]}` : "nilai yang diisi"}.`,
    }),
  ],

  [
    /^Specified maximum current \(([\d.]+) A\) is far above the calculated ([\d.]+) A; sized on the (?:specified value|rated current × ([\d.]+))\. Verify against the order specification\.$/,
    (m) => ({
      vi: `Dòng điện tối đa đã nhập (${m[1]} A) cao hơn nhiều so với giá trị tính toán (${m[2]} A); đã chọn theo ${m[3] ? `dòng định mức × ${m[3]}` : "giá trị đã nhập"}. Vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La corriente máxima indicada (${m[1]} A) supera ampliamente los ${m[2]} A calculados; se dimensionó con ${m[3] ? `la corriente nominal × ${m[3]}` : "el valor indicado"}. Verifique la especificación de pedido.`,
      tr: `Belirtilen azami akım (${m[1]} A) hesaplanan değerden (${m[2]} A) çok yüksektir; ${m[3] ? `anma akımı × ${m[3]}` : "belirtilen değer"} ile seçildi. Sipariş şartnamesini kontrol edin.`,
      id: `Arus maksimum yang diisi (${m[1]} A) jauh di atas nilai hitungan (${m[2]} A); dipilih sesuai ${m[3] ? `arus pengenal × ${m[3]}` : "nilai yang diisi"}. Periksa spesifikasi pesanan.`,
    }),
  ],

  [
    /^Specified step voltage \((\d+) V\) is below the calculated (\d+) V; sized on (\d+) V\. Verify against the order specification\.$/,
    (m) => ({
      vi: `Điện áp nấc đã nhập (${m[1]} V) thấp hơn giá trị tính toán (${m[2]} V); đã chọn theo ${m[3]} V. Vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La tensión de escalón indicada (${m[1]} V) es inferior a los ${m[2]} V calculados; se dimensionó con ${m[3]} V. Verifique la especificación de pedido.`,
      tr: `Belirtilen kademe gerilimi (${m[1]} V) hesaplanan ${m[2]} V değerinin altındadır; ${m[3]} V ile seçildi. Sipariş şartnamesini kontrol edin.`,
      id: `Tegangan per tap yang diisi (${m[1]} V) di bawah nilai hitungan (${m[2]} V); dipilih berdasarkan ${m[3]} V. Periksa spesifikasi pesanan.`,
    }),
  ],

  [
    /^Specified step voltage \((\d+) V\) appears to be a line-to-line value \(calculated phase step: (\d+) V\); sized on the specified value\. Verify against the order specification\.$/,
    (m) => ({
      vi: `Điện áp nấc đã nhập (${m[1]} V) có thể là điện áp dây (giá trị tính theo pha: ${m[2]} V); đã chọn theo giá trị đã nhập. Vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La tensión de escalón indicada (${m[1]} V) parece un valor entre fases (escalón de fase calculado: ${m[2]} V); se dimensionó con el valor indicado. Verifique la especificación de pedido.`,
      tr: `Belirtilen kademe gerilimi (${m[1]} V) hat gerilimi gibi görünmektedir (hesaplanan faz kademesi: ${m[2]} V); belirtilen değerle seçildi. Sipariş şartnamesini kontrol edin.`,
      id: `Tegangan per tap yang diisi (${m[1]} V) tampak seperti nilai antar-fasa (hitungan fasa: ${m[2]} V); dipilih sesuai nilai yang diisi. Periksa spesifikasi pesanan.`,
    }),
  ],

  // 2026-11-04 final ENGINE-12: the step a stated Ust implies.
  [
    /^Specified step voltage \((\d+) V\) corresponds to ([\d.]+)% per step rather than ([\d.]+)%; lowest-tap current calculated at ([\d.]+)%\.$/,
    (m) => ({
      vi: `Điện áp nấc đã nhập (${m[1]} V) tương ứng ${m[2]}% mỗi nấc thay vì ${m[3]}%; dòng nấc thấp nhất đã tính theo ${m[4]}%.`,
      es: `La tensión de escalón indicada (${m[1]} V) corresponde a ${m[2]}% por escalón y no a ${m[3]}%; la corriente en la toma más baja se calculó con ${m[4]}%.`,
      tr: `Belirtilen kademe gerilimi (${m[1]} V) kademe başına %${m[3]} yerine %${m[2]} değerine karşılık gelir; en düşük kademe akımı %${m[4]} ile hesaplandı.`,
      id: `Tegangan per tap yang diisi (${m[1]} V) setara dengan ${m[2]}% per tap, bukan ${m[3]}%; arus tap terendah dihitung pada ${m[4]}%.`,
    }),
  ],

  [
    /^Specified step voltage \((\d+) V\) corresponds to ([\d.]+)% per step, which conflicts with the entered ([\d.]+)%; verify against the order specification\.$/,
    (m) => ({
      vi: `Điện áp nấc đã nhập (${m[1]} V) tương ứng ${m[2]}% mỗi nấc, không khớp với mức ${m[3]}% đã nhập; vui lòng kiểm tra quy cách đặt hàng.`,
      es: `La tensión de escalón indicada (${m[1]} V) corresponde a ${m[2]}% por escalón y no coincide con el ${m[3]}% indicado; verifique la especificación de pedido.`,
      tr: `Belirtilen kademe gerilimi (${m[1]} V) kademe başına %${m[2]} değerine karşılık gelir ve girilen %${m[3]} ile uyuşmaz; sipariş şartnamesini kontrol edin.`,
      id: `Tegangan per tap yang diisi (${m[1]} V) setara dengan ${m[2]}% per tap, tidak sesuai dengan ${m[3]}% yang diisi; periksa spesifikasi pesanan.`,
    }),
  ],

  [
    /^Mid-winding: insulation to earth not specified; Um ([\d.]+) kV selected automatically from the line-end class\.$/,
    (m) => ({
      vi: `Giữa cuộn dây: chưa nhập cách điện với đất; đã tự động chọn Um ${m[1]} kV theo cấp đầu dây.`,
      es: `Centro del devanado: aislamiento a tierra no indicado; se seleccionó automáticamente Um ${m[1]} kV según la clase del extremo de línea.`,
      tr: `Sargı ortası: toprağa yalıtım belirtilmedi; hat ucu sınıfına göre otomatik olarak Um ${m[1]} kV seçildi.`,
      id: `Tengah belitan: isolasi ke tanah tidak diisi; Um ${m[1]} kV dipilih otomatis mengikuti kelas ujung saluran.`,
    }),
  ],

  [
    /^Neutral insulation to earth not specified; Um ([\d.]+) kV selected automatically\.$/,
    (m) => ({
      vi: `Chưa nhập cách điện trung tính với đất; đã tự động chọn Um ${m[1]} kV.`,
      es: `Aislamiento a tierra del neutro no indicado; se seleccionó automáticamente Um ${m[1]} kV.`,
      tr: `Nötr toprağa yalıtımı belirtilmedi; otomatik olarak Um ${m[1]} kV seçildi.`,
      id: `Isolasi netral ke tanah tidak diisi; Um ${m[1]} kV dipilih otomatis.`,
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
    /^Sized on the MVA of one single-phase unit: enter 110 for 110\/√3 kV; for a unit between two lines \(V\/v traction\), pick delta\.$/,
    () => ({
      vi: "Đã tính theo công suất một máy 1 pha: 110/√3 kV thì nhập 110; máy nối giữa hai dây (kéo tàu V/v) thì chọn tam giác.",
      es: "Calculado con la potencia de una unidad monofásica: indique 110 para 110/√3 kV; si va entre dos líneas (tracción V/v), elija triángulo.",
      tr: "Tek fazlı bir ünitenin gücüne göre hesaplandı: 110/√3 kV için 110 girin; iki hat arasına bağlıysa (V/v cer) üçgeni seçin.",
      id: "Dihitung dari kapasitas satu unit 1 fasa: isi 110 untuk 110/√3 kV; bila terhubung antara dua saluran (traksi V/v), pilih delta.",
    }),
  ],
  [
    /^The capacity is taken as the whole three-phase bank's; if it is one single-phase unit's, set the transformer phases to single-phase\.$/,
    () => ({
      vi: "Công suất được hiểu là của cả tổ ba pha; nếu là của một máy một pha, hãy đổi số pha máy biến áp thành một pha.",
      es: "La potencia se toma como la de todo el banco trifásico; si es la de una sola unidad monofásica, cambie las fases del transformador a monofásico.",
      tr: "Güç, üç fazlı grubun toplam gücü olarak alındı; tek fazlı bir ünitenin gücüyse trafo faz sayısını tek faz yapın.",
      id: "Kapasitas dihitung sebagai total bank tiga fasa; bila ini kapasitas satu unit satu fasa, ubah fasa trafo menjadi satu fasa.",
    }),
  ],
  [
    /^Two-phase capacity mode uses the three-phase current formula; for V\/V, Scott, or other two-phase connections, switch to current input\.$/,
    () => ({
      vi: `Chế độ nhập công suất cho 2 pha vẫn dùng công thức 3 pha; với đấu nối V/V, Scott hoặc 2 pha khác, vui lòng chuyển sang nhập dòng điện.`,
      es: `El modo por potencia en bifásico usa la fórmula trifásica; para conexiones V/V, Scott u otras bifásicas, pase a entrada por corriente.`,
      tr: `İki fazlı güç girişi üç fazlı formülü kullanır; V/V, Scott veya diğer iki fazlı bağlantılar için akım girişine geçin.`,
      id: `Mode kapasitas 2 fasa memakai rumus arus 3 fasa; untuk sambungan V/V, Scott, atau 2 fasa lainnya, beralihlah ke input arus.`,
    }),
  ],
  [
    /^Step voltage must be a number ≥ 0 \(use 0 if unspecified\)\.$/,
    () => ({
      vi: "Điện áp nấc phải là số ≥ 0 (nhập 0 nếu chưa xác định).",
      es: "La tensión de escalón debe ser un número ≥ 0 (use 0 si no se indica).",
      tr: "Kademe gerilimi ≥ 0 bir sayı olmalıdır (belirtilmemişse 0 girin).",
      id: "Tegangan per tap harus angka ≥ 0 (isi 0 jika tidak ditentukan).",
    }),
  ],
  [
    /^(.+) must be a number ≥ 0 \(kV\)\.$/,
    (m) => ({
      vi: `${m[1]} phải là số ≥ 0 (kV).`,
      es: `${m[1]} debe ser un número ≥ 0 (kV).`,
      tr: `${m[1]} ≥ 0 bir sayı olmalıdır (kV).`,
      id: `${m[1]} harus berupa angka ≥ 0 (kV).`,
    }),
  ],
  [
    /^± steps must be a whole number of at least 1\.$/,
    () => ({
      vi: "Số nấc ± phải là số nguyên từ 1 trở lên.",
      es: "Los escalones ± deben ser un número entero de al menos 1.",
      tr: "± kademe sayısı en az 1 olan bir tam sayı olmalıdır.",
      id: "Jumlah tap ± harus bilangan bulat minimal 1.",
    }),
  ],
  [
    /^Stated a1 \(between selected and preselected taps, LI (\S+) \/ AC (\S+) kV\) is above every type that fits this duty\. Contact engineering\.$/,
    (m) => ({
      vi: `Giá trị a1 đã nhập (giữa nấc kề nhau, LI ${m[1]} / AC ${m[2]} kV) vượt mọi mẫu phù hợp. Liên hệ kỹ thuật.`,
      es: `El valor a1 indicado (entre tomas adyacentes, LI ${m[1]} / AC ${m[2]} kV) supera todos los modelos válidos. Contacte con ingeniería.`,
      tr: `Belirtilen a1 değeri (komşu kademeler arası, LI ${m[1]} / AC ${m[2]} kV) uygun tüm modelleri aşar. Mühendislikle görüşün.`,
      id: `Nilai a1 yang diisi (antar-tap berdekatan, LI ${m[1]} / AC ${m[2]} kV) melampaui semua model yang sesuai. Hubungi teknik.`,
    }),
  ],
  [
    /^Order specification values \((.+)\) conflict with calculated values \((.+)\); verify the winding diagram and tap table\.$/,
    (m) => ({
      vi: `Giá trị trong quy cách đặt hàng (${m[1]}) không khớp với giá trị tính toán (${m[2]}); vui lòng kiểm tra sơ đồ cuộn dây và bảng phân nấc.`,
      es: `Los valores de la especificación de pedido (${m[1]}) no coinciden con los calculados (${m[2]}); verifique el esquema de devanados y la tabla de tomas.`,
      tr: `Sipariş şartnamesindeki değerler (${m[1]}) hesaplanan değerlerle (${m[2]}) uyuşmuyor; sargı şemasını ve kademe tablosunu doğrulayın.`,
      id: `Nilai spesifikasi pesanan (${m[1]}) tidak sesuai dengan nilai hitungan (${m[2]}); periksa diagram belitan dan tabel tap.`,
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
    /^Autotransformers require combined tap-changers; compound types \(CV\/CV2\/SV\) are limited to 200 kV across the tap winding\.$/,
    () => ({
      vi: "Máy biến áp tự ngẫu yêu cầu bộ chuyển nấc kiểu tổ hợp; kiểu phức hợp (CV/CV2/SV) chỉ chịu tối đa 200 kV qua cuộn điều chỉnh.",
      es: "Los autotransformadores requieren cambiadores combinados; los tipos compuestos (CV/CV2/SV) se limitan a 200 kV a través del devanado de regulación.",
      tr: "Ototransformatörler kombine kademe değiştirici gerektirir; bileşik tipler (CV/CV2/SV) ayar sargısı boyunca 200 kV ile sınırlıdır.",
      id: "Autotransformator memerlukan pengubah tap tipe kombinasi; tipe kompon (CV/CV2/SV) terbatas hingga 200 kV melintasi belitan regulasi.",
    }),
  ],
  [
    /^Tapped windings of 220 kV class and above require combined tap-changers; compound types \(CV\/CV2\/SV\) are limited to 200 kV across the tap winding\.$/,
    () => ({
      vi: "Cuộn điều áp cấp 220 kV trở lên yêu cầu bộ chuyển nấc kiểu tổ hợp; kiểu phức hợp (CV/CV2/SV) chỉ chịu tối đa 200 kV qua cuộn điều chỉnh.",
      es: "Los devanados regulados de clase 220 kV o superior requieren cambiadores combinados; los tipos compuestos (CV/CV2/SV) se limitan a 200 kV a través del devanado de regulación.",
      tr: "220 kV sınıfı ve üzeri ayar sargıları kombine kademe değiştirici gerektirir; bileşik tipler (CV/CV2/SV) ayar sargısı boyunca 200 kV ile sınırlıdır.",
      id: "Belitan regulasi kelas 220 kV ke atas memerlukan pengubah tap tipe kombinasi; tipe kompon (CV/CV2/SV) terbatas hingga 200 kV melintasi belitan regulasi.",
    }),
  ],
  [
    /^Factory technical review required: (.+)\.$/,
    (m) => {
      const it = (l: keyof typeof REVIEW_ITEM) => REVIEW_ITEM[l].reduce((s, [a, b]) => s.split(a).join(b), m[1]!);
      return {
        vi: `Cần nhà sản xuất thẩm định kỹ thuật: ${it("vi")}.`,
        es: `Requiere revisión técnica de fábrica: ${it("es")}.`,
        tr: `Fabrika teknik incelemesi gerekir: ${it("tr")}.`,
        id: `Diperlukan tinjauan teknis pabrik: ${it("id")}.`,
      };
    },
  ],

  [
    /^(Reversing|Coarse-fine): whether a tie-in resistor is required depends on winding capacitances; include the regulating winding layout and capacitances with your inquiry\.$/,
    (m) => {
      const rev = m[1] === "Reversing";
      return {
        vi: `${rev ? "Đảo chiều" : "Thô-tinh"}: việc có cần điện trở ghim thế hay không tùy thuộc điện dung cuộn dây; vui lòng cung cấp bố trí và điện dung cuộn điều chỉnh khi hỏi giá.`,
        es: `${rev ? "Inversión" : "Grueso-fino"}: la necesidad de resistencia de fijación depende de las capacitancias del devanado; incluya la disposición y capacitancias del devanado de regulación en su consulta.`,
        tr: `${rev ? "Ters çevirmeli" : "Kaba-ince"}: potansiyel direnci gereksinimi sargı kapasitanslarına bağlıdır; talebinizde ayar sargısının yerleşimini ve kapasitanslarını belirtin.`,
        id: `${rev ? "Pembalik" : "Kasar-halus"}: perlu tidaknya resistor pengikat bergantung pada kapasitansi belitan; sertakan susunan dan kapasitansi belitan regulasi dalam permintaan Anda.`,
      };
    },
  ],

  [
    /^(The stated earth withstand, good for|The chosen) Um ([\d.]+) kV,? is below the system class \(Um ([\d.]+) kV\): the switch sits on the ([\d.]+) kV side\. Check it\.$/,
    (m) => {
      const tests = m[1].startsWith("The stated");
      return {
        vi: `${tests ? `Mức chịu điện áp với đất đã nhập chỉ đạt Um ${m[2]} kV` : `Um ${m[2]} kV đã chọn là quá thấp`}: bộ điều áp nằm ở phía ${m[4]} kV, cần Um ${m[3]} kV. Hãy kiểm tra lại.`,
        es: `${tests ? `El aislamiento a tierra indicado solo alcanza Um ${m[2]} kV` : `La Um ${m[2]} kV elegida es demasiado baja`}: el cambiador está en el lado de ${m[4]} kV y necesita Um ${m[3]} kV. Compruébelo.`,
        tr: `${tests ? `Girilen toprağa dayanım yalnızca Um ${m[2]} kV sınıfına yeter` : `Seçilen Um ${m[2]} kV çok düşük`}: şalter ${m[4]} kV tarafında, Um ${m[3]} kV gerekir. Kontrol edin.`,
        id: `${tests ? `Ketahanan ke tanah yang diisi hanya mencapai Um ${m[2]} kV` : `Um ${m[2]} kV yang dipilih terlalu rendah`}: sakelar berada di sisi ${m[4]} kV dan perlu Um ${m[3]} kV. Periksa kembali.`,
      };
    },
  ],
  [
    /^Withstand across the tap winding not stated(?:; selector grade (\S+) selected automatically| and not checked)\. Ask the transformer maker for its LI and AC\.$/,
    (m) => ({
      vi: `Chưa nhập mức chịu điện áp hai đầu cuộn điều chỉnh, ${m[1] ? `đã tự động chọn cấp ${m[1]}` : "chưa kiểm tra"}. Hãy hỏi nhà chế tạo máy biến áp trị số LI và AC.`,
      es: `Aislamiento entre extremos del devanado de regulación no indicado${m[1] ? `; clase ${m[1]} seleccionada automáticamente` : " ni comprobado"}. Pida al fabricante del transformador los valores LI y AC.`,
      tr: `Ayar sargısının uçları arası dayanım girilmedi${m[1] ? `; ${m[1]} sınıfı otomatik seçildi` : ", kontrol edilmedi"}. LI ve AC değerlerini trafo üreticisinden isteyin.`,
      id: `Ketahanan antar-ujung belitan pengatur tidak diisi${m[1] ? `; kelas ${m[1]} dipilih otomatis` : " dan tidak diperiksa"}. Minta nilai LI dan AC dari pabrik trafo.`,
    }),
  ],
  [
    /^Impedance not stated: the short-circuit current was not checked\.$/,
    () => ({
      vi: "Chưa nhập tổng trở ngắn mạch, dòng ngắn mạch chưa được kiểm tra.",
      es: "Impedancia no indicada: no se comprobó la corriente de cortocircuito.",
      tr: "Kısa devre empedansı girilmedi; kısa devre akımı kontrol edilmedi.",
      id: "Impedansi tidak diisi; arus hubung singkat tidak diperiksa.",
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
    /^(\S+) does not use a selector grade; specified (.+) insulation was not checked and requires engineering confirmation\.$/,
    (m) => ({
      vi: `${m[1]} không có cấp bộ chọn; cách điện ${m[2]} đã nhập chưa được kiểm tra, cần kỹ thuật xác nhận.`,
      es: `${m[1]} no utiliza clase de selector; el aislamiento ${m[2]} indicado no se comprobó y requiere confirmación de ingeniería.`,
      tr: `${m[1]} modelinde seçici sınıfı yoktur; belirtilen ${m[2]} yalıtımı kontrol edilmedi ve mühendislik onayı gerekir.`,
      id: `${m[1]} tidak menggunakan kelas selektor; isolasi ${m[2]} yang diisi tidak diperiksa dan perlu konfirmasi teknis.`,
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
  [
    /^Off-circuit switches are made for mounting in the tank only\.$/,
    () => ({
      vi: "Bộ chuyển nấc không tải chỉ có kiểu lắp trong thùng.",
      es: "Los cambiadores sin tensión solo se fabrican para montaje dentro de la cuba.",
      tr: "Yüksüz (OCTC) kademe değiştiriciler yalnızca kazan içi montaj için üretilir.",
      id: "Pengubah tap tanpa beban hanya dibuat untuk pemasangan di dalam tangki.",
    }),
  ],
  [
    /^Dry-type switches are of compound construction only\. Set the construction to Auto\.$/,
    () => ({
      vi: "Bộ chuyển nấc kiểu khô chỉ có kết cấu hỗn hợp. Hãy đặt kết cấu về Tự động.",
      es: "Los cambiadores secos solo son de construcción compuesta. Ponga la construcción en Automático.",
      tr: "Kuru tip kademe değiştiriciler yalnızca bileşik yapıdadır. Yapıyı Otomatik olarak ayarlayın.",
      id: "Pengubah tap tipe kering hanya berkonstruksi kompaun. Atur konstruksi ke Otomatis.",
    }),
  ],
  [
    /^(On-tank|Reactor) switches are of combined construction only\. Set the construction to Auto\.$/,
    (m) => ({
      vi: `Bộ chuyển nấc ${m[1] === "Reactor" ? "dùng cho cuộn kháng" : "lắp ngoài thùng"} chỉ có kết cấu kết hợp. Hãy đặt kết cấu về Tự động.`,
      es: `Los cambiadores ${m[1] === "Reactor" ? "para reactancias" : "fuera de la cuba"} solo son de construcción combinada. Ponga la construcción en Automático.`,
      tr: `${m[1] === "Reactor" ? "Reaktör tipi" : "Kazan dışı"} kademe değiştiriciler yalnızca birleşik yapıdadır. Yapıyı Otomatik olarak ayarlayın.`,
      id: `Pengubah tap ${m[1] === "Reactor" ? "untuk reaktor" : "luar tangki"} hanya berkonstruksi gabungan. Atur konstruksi ke Otomatis.`,
    }),
  ],
  [
    /^Dry-type switches are of compound construction only, not for (an autotransformer above Um 40\.5 kV|a tapped winding of 220 kV class and above)\.$/,
    (m) => ({
      vi: `Bộ chuyển nấc kiểu khô chỉ có kết cấu hỗn hợp, không dùng cho ${m[1].startsWith("an auto") ? "máy biến áp tự ngẫu có Um trên 40.5 kV" : "cuộn điều chỉnh cấp 220 kV trở lên"}.`,
      es: `Los cambiadores secos solo son de construcción compuesta y no sirven para ${m[1].startsWith("an auto") ? "un autotransformador con Um superior a 40.5 kV" : "un devanado de regulación de clase 220 kV o superior"}.`,
      tr: `Kuru tip kademe değiştiriciler yalnızca bileşik yapıdadır; ${m[1].startsWith("an auto") ? "Um 40.5 kV üzerindeki ototransformatörlerde" : "220 kV sınıfı ve üzerindeki kademe sargılarında"} kullanılamaz.`,
      id: `Pengubah tap tipe kering hanya berkonstruksi kompaun, tidak untuk ${m[1].startsWith("an auto") ? "autotransformator dengan Um di atas 40.5 kV" : "belitan tap kelas 220 kV ke atas"}.`,
    }),
  ],
  [
    new RegExp(`^There is no two-phase (${SCOPE_RE}) switch: these are made three-phase and single-phase\\.$`),
    (m) => ({
      vi: `Không có bộ chuyển nấc hai pha loại ${sc(m[1]).vi}: chỉ có ba pha và một pha.`,
      es: `No hay cambiador bifásico ${sc(m[1]).es}: solo se fabrican trifásicos y monofásicos.`,
      tr: `İki fazlı ${sc(m[1]).tr} kademe değiştirici yoktur: yalnızca üç fazlı ve tek fazlı üretilir.`,
      id: `Tidak ada pengubah tap dua fase ${sc(m[1]).id}: hanya dibuat tiga fase dan satu fase.`,
    }),
  ],
  [
    /^No two-phase off-circuit type suits this connection and wiring\. Confirm with the factory\.$/,
    () => ({
      vi: "Không có kiểu không tải hai pha phù hợp với cách đấu này. Cần nhà máy xác nhận.",
      es: "Ningún tipo bifásico sin tensión sirve para esta conexión y este esquema. Confírmelo con la fábrica.",
      tr: "Bu bağlantı ve şemaya uyan iki fazlı yüksüz (OCTC) tip yok. Fabrikaya doğrulatın.",
      id: "Tidak ada tipe dua fase tanpa beban yang cocok dengan hubungan ini. Konfirmasikan ke pabrik.",
    }),
  ],
  [
    /^The voltage across the tap winding in service is ([\d.]+) kV, and no off-circuit type for this duty holds twice that\. Give the AC withstand across the tap winding\.$/,
    (m) => ({
      vi: `Khi vận hành, điện áp giữa hai đầu cuộn điều chỉnh là ${m[1]} kV; không có kiểu không tải nào chịu được gấp đôi. Hãy nhập độ bền AC giữa hai đầu cuộn điều chỉnh.`,
      es: `La tensión en servicio entre los extremos del devanado de regulación es de ${m[1]} kV y ningún tipo sin tensión para este caso soporta el doble. Indique el nivel AC entre los extremos del devanado.`,
      tr: `Ayar sargısının uçları arasında işletme gerilimi ${m[1]} kV ve bu göreve uygun hiçbir yüksüz (OCTC) tip bunun iki katına dayanmaz. Sargı uçları arası AC dayanımını girin.`,
      id: `Tegangan kerja antara ujung belitan pengatur ${m[1]} kV dan tidak ada tipe tanpa beban untuk tugas ini yang tahan dua kalinya. Isi ketahanan AC antara ujung belitan pengatur.`,
    }),
  ],
  [
    /^Parameters out of catalogue range \(current, Um or positions\)\.$/,
    () => ({
      vi: "Thông số vượt phạm vi catalogue (dòng điện, Um hoặc số nấc).",
      es: "Parámetros fuera del catálogo (corriente, Um o posiciones).",
      tr: "Parametreler katalog aralığı dışında (akım, Um veya kademe sayısı).",
      id: "Parameter di luar rentang katalog (arus, Um, atau jumlah posisi).",
    }),
  ],
  [
    /^AC withstand across the tap winding not stated; size (\w+) selected automatically for twice the ([\d.]+) kV across it in service\.$/,
    (m) => ({
      vi: `Chưa nhập độ bền AC giữa hai đầu cuộn điều chỉnh; đã tự động chọn cỡ ${m[1]} theo hai lần điện áp vận hành ${m[2]} kV giữa hai đầu.`,
      es: `No se indicó el nivel AC entre los extremos del devanado de regulación; se eligió automáticamente el tamaño ${m[1]} para el doble de los ${m[2]} kV en servicio.`,
      tr: `Ayar sargısı uçları arası AC dayanımı girilmedi; uçlar arasındaki ${m[2]} kV işletme geriliminin iki katı için ${m[1]} boyutu otomatik seçildi.`,
      id: `Ketahanan AC antara ujung belitan pengatur belum diisi; ukuran ${m[1]} dipilih otomatis untuk dua kali tegangan kerja ${m[2]} kV di antaranya.`,
    }),
  ],
  // Off circuit, no type (engine octcGap)
  [
    /^No off-circuit type at Um ([\d.]+) kV fits this duty; the highest is ([\d.]+) kV\.$/,
    (m) => ({
      vi: `Không có kiểu OCTC ở Um ${m[1]} kV cho chế độ này; cao nhất là ${m[2]} kV.`,
      es: `Ningún tipo OCTC con Um ${m[1]} kV sirve para este servicio; el máximo es ${m[2]} kV.`,
      tr: `Um ${m[1]} kV için bu göreve uyan OCTC tipi yok; en yüksek ${m[2]} kV.`,
      id: `Tidak ada tipe OCTC pada Um ${m[1]} kV untuk kondisi ini; tertinggi ${m[2]} kV.`,
    }),
  ],
  [
    /^Off-circuit types for this current at Um ([\d.]+) kV go up to (\d+) positions; (\d+) requested\.$/,
    (m) => ({
      vi: `Với dòng điện này ở Um ${m[1]} kV, OCTC có tối đa ${m[2]} vị trí; yêu cầu ${m[3]}.`,
      es: `Con esta corriente y Um ${m[1]} kV, los OCTC llegan a ${m[2]} posiciones; se piden ${m[3]}.`,
      tr: `Bu akımda ve Um ${m[1]} kV'ta OCTC en fazla ${m[2]} kademeli; istenen ${m[3]}.`,
      id: `Untuk arus ini pada Um ${m[1]} kV, OCTC paling banyak ${m[2]} posisi; diminta ${m[3]}.`,
    }),
  ],
  [
    /^Off-circuit types with (\d+) positions at Um ([\d.]+) kV go up to (\d+) A; ([\d.]+) A needed\.$/,
    (m) => ({
      vi: `OCTC ${m[1]} vị trí ở Um ${m[2]} kV có tối đa ${m[3]} A; cần ${m[4]} A.`,
      es: `Los OCTC de ${m[1]} posiciones con Um ${m[2]} kV llegan a ${m[3]} A; se necesitan ${m[4]} A.`,
      tr: `Um ${m[2]} kV'ta ${m[1]} kademeli OCTC en fazla ${m[3]} A; gereken ${m[4]} A.`,
      id: `OCTC ${m[1]} posisi pada Um ${m[2]} kV paling besar ${m[3]} A; perlu ${m[4]} A.`,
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
    new RegExp(`^At Um ([\\d.]+) kV(?: with (\\d+) positions)?, through-current ([\\d.]+) A is above the largest (${SCOPE_RE}) rating \\(([\\d.]+) A, (\\S+)\\)\\.$`),
    (m) => ({
      vi: `Ở Um ${m[1]} kV${m[2] ? `, ${m[2]} vị trí` : ""}, dòng qua ${m[3]} A vượt định mức ${sc(m[4]).vi} lớn nhất (${m[5]} A, ${m[6]}).`,
      es: `Con Um ${m[1]} kV${m[2] ? ` y ${m[2]} posiciones` : ""}, la corriente de ${m[3]} A supera la mayor capacidad ${sc(m[4]).es} (${m[5]} A, ${m[6]}).`,
      tr: `Um ${m[1]} kV${m[2] ? ` ve ${m[2]} kademede` : " için"} ${m[3]} A akım, en büyük ${sc(m[4]).tr} anma değerinin üzerinde (${m[5]} A, ${m[6]}).`,
      id: `Pada Um ${m[1]} kV${m[2] ? ` dengan ${m[2]} posisi` : ""}, arus ${m[3]} A di atas rating ${sc(m[4]).id} terbesar (${m[5]} A, ${m[6]}).`,
    }),
  ],
  [
    /^Through-current ([\d.]+) A is above the (\S+) series maximum \((\d+) A\)\.$/,
    (m) => ({
      vi: `Dòng điện ${m[1]} A vượt dòng lớn nhất của dòng ${m[2]} (${m[3]} A).`,
      es: `La corriente de ${m[1]} A supera el máximo de la serie ${m[2]} (${m[3]} A).`,
      tr: `${m[1]} A akım, ${m[2]} serisinin en büyük değerinin üzerinde (${m[3]} A).`,
      id: `Arus ${m[1]} A di atas maksimum seri ${m[2]} (${m[3]} A).`,
    }),
  ],
  [
    /^Through-current ([\d.]+) A is above the listed (\S+) types \(max (\d+) A(?: at Um ([\d.]+) kV)?\)\. The series goes up to (\d+) A; confirm a larger rating with the factory\.$/,
    (m) => ({
      vi: `Dòng điện ${m[1]} A vượt các kiểu ${m[2]} đã có trong danh mục (tối đa ${m[3]} A${m[4] ? ` ở ${m[4]} kV` : ""}). Dòng này có đến ${m[5]} A; định mức lớn hơn cần nhà máy xác nhận.`,
      es: `La corriente de ${m[1]} A supera los tipos ${m[2]} de la lista (máx. ${m[3]} A${m[4] ? ` a ${m[4]} kV` : ""}). La serie llega a ${m[5]} A; confirme una nominal mayor con la fábrica.`,
      tr: `${m[1]} A akım, listedeki ${m[2]} tiplerinin üzerinde (${m[4] ? `${m[4]} kV'ta ` : ""}en fazla ${m[3]} A). Seri ${m[5]} A'e kadar çıkar; daha büyük değeri fabrikaya doğrulatın.`,
      id: `Arus ${m[1]} A di atas tipe ${m[2]} dalam daftar (maks. ${m[3]} A${m[4] ? ` pada ${m[4]} kV` : ""}). Seri ini sampai ${m[5]} A; pastikan rating yang lebih besar dengan pabrik.`,
    }),
  ],
  [
    /^Lead arrangement B is made as single-phase WDG only\. For three phases on delta, confirm the arrangement with the factory from the wiring diagram\.$/,
    () => ({
      vi: "Đầu dây kiểu B chỉ có ở WDG một pha. Với ba pha nối tam giác, hãy xác nhận cách bố trí với nhà máy theo sơ đồ đấu dây.",
      es: "Las salidas B solo existen en WDG monofásico. Para tres fases en triángulo, confirme la disposición con la fábrica según el esquema de conexión.",
      tr: "B uç düzeni yalnızca tek fazlı WDG'de vardır. Üçgen bağlı üç faz için düzeni bağlantı şemasına göre fabrikaya doğrulatın.",
      id: "Susunan kabel B hanya ada pada WDG satu fasa. Untuk tiga fasa delta, pastikan susunannya dengan pabrik berdasarkan diagram sambungan.",
    }),
  ],
  [
    /^Three-phase WSG is made with wiring II, IV and V only\. (\S+) takes single- and two-phase drums \(WDG, WLG\); confirm the arrangement with the factory from the wiring diagram\.$/,
    (m) => ({
      vi: `WSG ba pha chỉ có sơ đồ II, IV và V. ${m[1]} dùng kiểu trống một pha và hai pha (WDG, WLG); hãy xác nhận cách bố trí với nhà máy theo sơ đồ đấu dây.`,
      es: `El WSG trifásico solo tiene conexiones II, IV y V. ${m[1]} usa tambores de una y dos fases (WDG, WLG); confirme la disposición con la fábrica según el esquema de conexión.`,
      tr: `Üç fazlı WSG yalnızca II, IV ve V bağlantılıdır. ${m[1]} için tek ve iki fazlı tamburlar (WDG, WLG) kullanılır; düzeni bağlantı şemasına göre fabrikaya doğrulatın.`,
      id: `WSG tiga fasa hanya punya sambungan II, IV, dan V. ${m[1]} memakai drum satu dan dua fasa (WDG, WLG); pastikan susunannya dengan pabrik berdasarkan diagram sambungan.`,
    }),
  ],
  [
    /^(W[DLS]G [IV]+) is made with (.+), not (\S+)\.$/,
    (m) => ({
      vi: `${m[1]} chỉ có ${m[2]}, không có ${m[3]}.`,
      es: `${m[1]} se fabrica con ${m[2]}, no con ${m[3]}.`,
      tr: `${m[1]} yalnızca ${m[2]} ile yapılır, ${m[3]} yoktur.`,
      id: `${m[1]} dibuat dengan ${m[2]}, bukan ${m[3]}.`,
    }),
  ],
  [
    /^The brochure has no (W[DLS]G [IV]+) with lead arrangement ([ABC])\.$/,
    (m) => ({
      vi: `Tài liệu không có ${m[1]} với đầu dây kiểu ${m[2]}.`,
      es: `El catálogo no tiene ${m[1]} con salidas ${m[2]}.`,
      tr: `Katalogda ${m[2]} uç düzenli ${m[1]} yok.`,
      id: `Brosur tidak memiliki ${m[1]} dengan susunan kabel ${m[2]}.`,
    }),
  ],
  [
    /^(W[DLS]G [IV]+) contact (.+) is for (delta \(D\)|star \(Y\)) only(?:; (?:delta \(D\)|star \(Y\)) takes (.+))?\.$/,
    (m) => {
      const d = m[3]!.startsWith("delta");
      const r = m[4];
      return {
        vi: `Tiếp điểm ${m[2]} của ${m[1]} chỉ dùng cho nối ${d ? "tam giác (D)" : "sao (Y)"}${r ? `; nối ${d ? "sao (Y)" : "tam giác (D)"} dùng ${r}` : ""}.`,
        es: `El contacto ${m[2]} de ${m[1]} es solo para ${d ? "triángulo (D)" : "estrella (Y)"}${r ? `; en ${d ? "estrella (Y)" : "triángulo (D)"} es ${r}` : ""}.`,
        tr: `${m[1]} ${m[2]} kontağı yalnızca ${d ? "üçgen (D)" : "yıldız (Y)"} içindir${r ? `; ${d ? "yıldızda (Y)" : "üçgende (D)"} ${r} kullanılır` : ""}.`,
        id: `Kontak ${m[2]} pada ${m[1]} hanya untuk ${d ? "delta (D)" : "bintang (Y)"}${r ? `; ${d ? "bintang (Y)" : "delta (D)"} memakai ${r}` : ""}.`,
      };
    },
  ],
  [
    /^(W[DLS]G [IV]+) (.+) has (\d+) positions; (\d+) are needed\.( The 5x7A is for delta \(D\) only\.| Wirings V and VII reach 7\.)?$/,
    (m) => {
      const t = m[5]?.includes("delta")
        ? [" 5x7A chỉ dùng cho nối tam giác (D).", " El 5x7A es solo para triángulo (D).", " 5x7A yalnızca üçgen (D) içindir.", " 5x7A hanya untuk delta (D)."]
        : m[5] ? [" Sơ đồ V và VII có đến 7 nấc.", " Las conexiones V y VII llegan a 7.", " V ve VII bağlantıları 7 konuma çıkar.", " Sambungan V dan VII sampai 7."] : ["", "", "", ""];
      return {
        vi: `${m[1]} ${m[2]} có ${m[3]} nấc, cần ${m[4]}.${t[0]}`,
        es: `${m[1]} ${m[2]} tiene ${m[3]} posiciones; se necesitan ${m[4]}.${t[1]}`,
        tr: `${m[1]} ${m[2]} ${m[3]} konumludur; ${m[4]} gerekir.${t[2]}`,
        id: `${m[1]} ${m[2]} punya ${m[3]} posisi; dibutuhkan ${m[4]}.${t[3]}`,
      };
    },
  ],
  [
    /^(W[DLS]G [IV]+) (.+?) (?:goes up to Um ([\d.]+) kV; ([\d.]+) kV is needed|at Um ([\d.]+) kV goes up to (\d+) A; ([\d.]+) A is needed)\.(?: The brochure gives (.+) for this duty\.| Confirm a larger one with the factory\.)$/,
    (m) => {
      const [top, need] = m[3] ? [`${m[3]} kV`, `${m[4]} kV`] : [`${m[6]} A`, `${m[7]} A`];
      const at = m[5];
      const o = m[8];
      return {
        vi: `${m[1]} ${m[2]}${at ? ` ở ${at} kV` : ""} tối đa ${top}, cần ${need}. ${o ? `Tài liệu cho ${o} ở trường hợp này.` : "Cỡ lớn hơn cần nhà máy xác nhận."}`,
        es: `${m[1]} ${m[2]}${at ? ` a ${at} kV` : ""} llega a ${top}; se necesitan ${need}. ${o ? `Para este caso el catálogo da ${o}.` : "Confirme uno mayor con la fábrica."}`,
        tr: `${m[1]} ${m[2]}${at ? ` ${at} kV'ta` : ""} en fazla ${top}; ${need} gerekir. ${o ? `Katalog bu durum için ${o} verir.` : "Daha büyüğünü fabrikaya doğrulatın."}`,
        id: `${m[1]} ${m[2]}${at ? ` pada ${at} kV` : ""} sampai ${top}; dibutuhkan ${need}. ${o ? `Untuk kasus ini brosur memberi ${o}.` : "Pastikan yang lebih besar dengan pabrik."}`,
      };
    },
  ],
  [
    /^Stated insulation is above this drum \((.+), Um ([\d.]+) kV\): (.+) \(LI \/ AC\)\.$/,
    (m) => ({
      vi: `Cách điện yêu cầu vượt giá trị của kiểu trống này (${m[1]}, ${m[2]} kV): ${m[3]} (LI / AC).`,
      es: `El aislamiento indicado supera el de este tambor (${m[1]}, ${m[2]} kV): ${m[3]} (LI / AC).`,
      tr: `İstenen yalıtım bu tamburun değerlerinin üzerinde (${m[1]}, ${m[2]} kV): ${m[3]} (LI / AC).`,
      id: `Isolasi yang diminta di atas nilai drum ini (${m[1]}, ${m[2]} kV): ${m[3]} (LI / AC).`,
    }),
  ],
  [
    /^Only lead arrangement C, without leads, covers this duty; confirm how it is connected in the transformer\.$/,
    () => ({
      vi: "Chỉ kiểu đầu dây C (không có dây ra) đáp ứng trường hợp này; hãy xác nhận cách đấu trong máy biến áp.",
      es: "Solo la disposición C, sin cables de salida, cubre este caso; confirme cómo se conecta en el transformador.",
      tr: "Bu durumu yalnızca uçsuz C düzeni karşılıyor; transformatör içindeki bağlantı şeklini doğrulayın.",
      id: "Hanya susunan C, tanpa kabel keluar, yang memenuhi kasus ini; pastikan cara penyambungannya di dalam trafo.",
    }),
  ],
  [
    /^A drum type covers this duty; set the construction to drum\.$/,
    () => ({
      vi: "Có kiểu trống phù hợp với trường hợp này; hãy chọn kết cấu kiểu trống.",
      es: "Hay un tipo de tambor que cubre este caso; elija la construcción de tambor.",
      tr: "Bu durumu karşılayan bir tambur tipi var; yapı olarak tamburu seçin.",
      id: "Ada tipe drum yang memenuhi kasus ini; pilih konstruksi drum.",
    }),
  ],
  [
    /^A cage type covers this duty\.$/,
    () => ({
      vi: "Có kiểu lồng phù hợp với trường hợp này.",
      es: "Hay un tipo de jaula que cubre este caso.",
      tr: "Bu durumu karşılayan bir kafes tipi var.",
      id: "Ada tipe sangkar yang memenuhi kasus ini.",
    }),
  ],
  [
    /^Series-parallel drums are written 3x2 or 4x2; check the contact against the wiring diagram\.$/,
    () => ({
      vi: "Kiểu trống nối tiếp-song song được ghi 3x2 hoặc 4x2; hãy đối chiếu tiếp điểm với sơ đồ đấu dây.",
      es: "Los tambores serie-paralelo se escriben 3x2 o 4x2; compruebe el contacto en el esquema de conexión.",
      tr: "Seri-paralel tamburlar 3x2 veya 4x2 yazılır; kontağı bağlantı şemasından kontrol edin.",
      id: "Drum seri-paralel ditulis 3x2 atau 4x2; periksa kontaknya pada diagram sambungan.",
    }),
  ],
  [
    /^A three-phase HWDK type carries Y or D; confirm the connection\.$/,
    () => ({
      vi: "Kiểu HWDK ba pha phải ghi Y hoặc D; hãy xác nhận cách đấu.",
      es: "El tipo HWDK trifásico lleva Y o D; confirme la conexión.",
      tr: "Üç fazlı HWDK tipinde Y veya D yazılır; bağlantıyı doğrulayın.",
      id: "Tipe HWDK tiga fasa memuat Y atau D; pastikan sambungannya.",
    }),
  ],
  [
    /^No brochure rating for (\S+) (\d+) A: step voltage and step capacity were checked on the (\d+) A figures and require factory confirmation\.$/,
    (m) => ({
      vi: `Tài liệu không có định mức cho ${m[1]} ${m[2]} A: điện áp nấc và công suất nấc được kiểm tra theo ${m[3]} A, cần nhà máy xác nhận.`,
      es: `El catálogo no da valores para ${m[1]} ${m[2]} A: la tensión y la potencia de escalón se comprobaron con las de ${m[3]} A y requieren confirmación de fábrica.`,
      tr: `Katalogda ${m[1]} ${m[2]} A için anma değeri yok: kademe gerilimi ve gücü ${m[3]} A değerleriyle kontrol edildi, fabrika onayı gerekir.`,
      id: `Brosur tidak memberi rating untuk ${m[1]} ${m[2]} A: tegangan dan kapasitas langkah diperiksa dengan nilai ${m[3]} A dan perlu konfirmasi pabrik.`,
    }),
  ],
  [
    /^Confirm the dimensions against the manufacturer's drawing\.$/,
    () => ({
      vi: "Xác nhận kích thước theo bản vẽ của nhà sản xuất.",
      es: "Confirme las dimensiones en el plano del fabricante.",
      tr: "Ölçüleri üretici çiziminden doğrulayın.",
      id: "Pastikan dimensi sesuai dengan gambar pabrikan.",
    }),
  ],
  [
    /^Confirm the two-phase cage wiring\. WSL is a three-phase unit\.$/,
    () => ({
      vi: "Kiểm tra sơ đồ đấu dây lồng hai pha. WSL có ba pha.",
      es: "Confirme el esquema de la jaula bifásica. WSL es trifásico.",
      tr: "İki fazlı kafes bağlantısını doğrulayın. WSL üç fazlıdır.",
      id: "Periksa sambungan sangkar dua fasa. WSL adalah unit tiga fasa.",
    }),
  ],
  [
    /^Contact (\S+) is a special wiring; check it against the wiring diagram or drawing number\.$/,
    m => ({
      vi: `Tiếp điểm ${m[1]} là sơ đồ đặc biệt; đối chiếu với sơ đồ đấu dây hoặc số bản vẽ.`,
      es: `El contacto ${m[1]} es una conexión especial; verifíquelo con el esquema o el número de plano.`,
      tr: `${m[1]} kontağı özel bir bağlantıdır; bağlantı şeması veya çizim numarasıyla doğrulayın.`,
      id: `Kontak ${m[1]} adalah sambungan khusus; cocokkan dengan diagram sambungan atau nomor gambar.`,
    }),
  ],
  [
    /^Contact (\S+) is not standard for wiring (\S+) \(brochure: (.+?)\), and the catalogue lists none for this duty\. Check the wiring diagram or drawing number\.$/,
    m => ({
      vi: `Tiếp điểm ${m[1]} không phải tiêu chuẩn của sơ đồ ${m[2]} (tài liệu: ${m[3]}) và danh mục không có kiểu cho điều kiện này. Kiểm tra sơ đồ đấu dây hoặc số bản vẽ.`,
      es: `El contacto ${m[1]} no es estándar para la conexión ${m[2]} (folleto: ${m[3]}) y el catálogo no tiene ninguno para estos datos. Revise el esquema o el número de plano.`,
      tr: `${m[1]} kontağı ${m[2]} bağlantısı için standart değildir (broşür: ${m[3]}) ve katalogda bu koşula uygun tip yok. Bağlantı şemasını veya çizim numarasını kontrol edin.`,
      id: `Kontak ${m[1]} bukan standar untuk sambungan ${m[2]} (brosur: ${m[3]}) dan katalog tidak memuat tipe untuk kondisi ini. Periksa diagram sambungan atau nomor gambar.`,
    }),
  ],
  [
    /^The brochure gives no internal insulation for a 12 kV reversing cage B above 5 positions; confirm with the factory\.$/,
    () => ({
      vi: "Tài liệu không có cách điện nội bộ cho lồng B 12 kV đảo chiều trên 5 nấc; cần nhà máy xác nhận.",
      es: "El folleto no da el aislamiento interno de la jaula B inversora de 12 kV con más de 5 posiciones; confírmelo con la fábrica.",
      tr: "Broşürde 5 konumun üzerindeki 12 kV ters çevirmeli B kafesi için iç yalıtım yok; fabrikadan teyit alın.",
      id: "Brosur tidak memuat isolasi internal sangkar B 12 kV pembalik di atas 5 posisi; konfirmasikan ke pabrik.",
    }),
  ],
  [
    /^Drum types have lead arrangements A, B and C only, not (\S+)\.$/,
    m => ({
      vi: `Kiểu tang chỉ có bố trí đầu dây A, B và C, không có ${m[1]}.`,
      es: `Los tipos de tambor solo tienen salidas A, B y C, no ${m[1]}.`,
      tr: `Tambur tiplerinde yalnızca A, B ve C uç düzenleri vardır, ${m[1]} yoktur.`,
      id: `Tipe drum hanya memiliki susunan kabel A, B, dan C, bukan ${m[1]}.`,
    }),
  ],
  [
    /^No matching type (\S+) drum\. Check the lead arrangement\.$/,
    m => ({
      vi: "Không có kiểu tang " + m[1] + " phù hợp. Kiểm tra bố trí dây dẫn.",
      es: "No hay tambor tipo " + m[1] + " adecuado. Revise la salida de los conductores.",
      tr: "Uygun " + m[1] + " tipi tambur yok. Uç düzenini kontrol edin.",
      id: "Tidak ada drum tipe " + m[1] + " yang sesuai. Periksa tata letak kabel.",
    }),
  ],
  [
    /^WLG is a two-phase unit; confirm the number of units with the factory\.$/,
    () => ({
      vi: "WLG là loại hai pha; cần nhà máy xác nhận số lượng.",
      es: "WLG es una unidad bifásica; confirme con la fábrica el número de unidades.",
      tr: "WLG iki fazlı bir ünitedir; ünite sayısını fabrikaya doğrulatın.",
      id: "WLG adalah unit dua fasa; pastikan jumlah unit dengan pabrik.",
    }),
  ],
  [
    /^Wiring (VI|VIII) \((Y-D|series-parallel)\) has 2 positions; (\d+) requested\.$/,
    (m) => {
      const yd = m[1] === "VI";
      return {
        vi: `Sơ đồ ${m[1]} (${yd ? "Y-D" : "nối tiếp - song song"}) chỉ có 2 vị trí; yêu cầu ${m[3]}.`,
        es: `La conexión ${m[1]} (${yd ? "Y-D" : "serie-paralelo"}) tiene 2 posiciones; se piden ${m[3]}.`,
        tr: `${m[1]} bağlantısı (${yd ? "Y-D" : "seri-paralel"}) 2 kademelidir; ${m[3]} isteniyor.`,
        id: `Sambungan ${m[1]} (${yd ? "Y-D" : "seri-paralel"}) hanya punya 2 posisi; diminta ${m[3]}.`,
      };
    },
  ],
  [
    /^Stated a \(LI \/ AC (.+?)\) is above grade DE \((.+?)\), the highest offered here\. The SHZVG brochure also lists grade E \((.+?)\); confirm with the factory whether it is made for this duty\.$/,
    (m) => ({
      vi: `a yêu cầu ${m[1]}, vượt cấp DE (${m[2]}), cấp cao nhất chọn được ở đây. Tài liệu SHZVG còn có cấp E (${m[3]}); cần hỏi nhà máy có sản xuất cho điều kiện này không.`,
      es: `a exige ${m[1]}, por encima del grado DE (${m[2]}), el mayor que se ofrece aquí. El catálogo de SHZVG incluye también el grado E (${m[3]}); confirme con la fábrica si se fabrica para este servicio.`,
      tr: `a için ${m[1]} isteniyor; burada sunulan en yüksek sınıf olan DE’yi (${m[2]}) aşıyor. SHZVG kataloğunda E sınıfı da (${m[3]}) var; bu koşul için üretilip üretilmediğini fabrikaya sorun.`,
      id: `a diminta ${m[1]}, di atas kelas DE (${m[2]}), yang tertinggi di sini. Brosur SHZVG juga memuat kelas E (${m[3]}); tanyakan ke pabrik apakah dibuat untuk kondisi ini.`,
    }),
  ],
  [
    /^Stated a \(LI \/ AC (.+?)\) is above every grade in the brochures, SHZVG grade E \((.+?)\) included\. Contact engineering\.$/,
    (m) => ({
      vi: `a yêu cầu ${m[1]}, vượt mọi cấp trong tài liệu, kể cả cấp E của SHZVG (${m[2]}). Hãy liên hệ bộ phận kỹ thuật.`,
      es: `a exige ${m[1]}, por encima de todos los grados de los catálogos, incluido el E de SHZVG (${m[2]}). Consulte a ingeniería.`,
      tr: `a için ${m[1]} isteniyor; SHZVG’nin E sınıfı (${m[2]}) dahil kataloglardaki tüm sınıfları aşıyor. Mühendislikle görüşün.`,
      id: `a diminta ${m[1]}, di atas semua kelas dalam brosur, termasuk kelas E SHZVG (${m[2]}). Hubungi engineering.`,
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
    /^Voltage exceeds the catalogue maximum: the highest tap-changer class is Um 363 kV\.$/,
    () => ({
      vi: "Điện áp vượt giới hạn catalogue: cấp cao nhất của bộ chuyển nấc là Um 363 kV.",
      es: "La tensión supera el máximo del catálogo: la clase más alta del cambiador es Um 363 kV.",
      tr: "Gerilim katalog üst sınırını aşıyor: en yüksek kademe değiştirici sınıfı Um 363 kV'dur.",
      id: "Tegangan melebihi batas katalog: kelas pengubah tap tertinggi adalah Um 363 kV.",
    }),
  ],
  [
    /^Autotransformer HV class \(Um ([\d.]+) kV\) and MV class \(Um ([\d.]+) kV\) both exceed the catalogue maximum of 363 kV\. Contact engineering\.$/,
    (m) => ({
      vi: `Cấp cao áp (Um ${m[1]} kV) và trung áp (Um ${m[2]} kV) của máy biến áp tự ngẫu đều vượt mức tối đa 363 kV của catalogue. Liên hệ kỹ thuật.`,
      es: `Las clases de AT (Um ${m[1]} kV) y MT (Um ${m[2]} kV) del autotransformador superan el máximo de 363 kV del catálogo. Contacte con ingeniería.`,
      tr: `Ototransformatörün YG (Um ${m[1]} kV) ve OG (Um ${m[2]} kV) sınıfları 363 kV katalog sınırını aşıyor. Mühendislikle görüşün.`,
      id: `Kelas TT (Um ${m[1]} kV) dan TM (Um ${m[2]} kV) autotransformator keduanya melebihi batas katalog 363 kV. Hubungi teknik.`,
    }),
  ],
  [
    /^Autotransformer HV class \(Um ([\d.]+) kV\) exceeds the catalogue maximum of 363 kV; specify the tap changer's insulation to earth from the order specification \(([\d., ]+) kV\)\.$/,
    (m) => ({
      vi: `Cấp cao áp của máy biến áp tự ngẫu (Um ${m[1]} kV) vượt mức tối đa 363 kV của catalogue; vui lòng chỉ định cách điện với đất của bộ chuyển nấc theo quy cách đặt hàng (${m[2]} kV).`,
      es: `La clase de AT del autotransformador (Um ${m[1]} kV) supera el máximo de 363 kV del catálogo; indique el aislamiento a tierra del cambiador según la especificación de pedido (${m[2]} kV).`,
      tr: `Ototransformatörün YG sınıfı (Um ${m[1]} kV) 363 kV katalog sınırını aşıyor; sipariş şartnamesine göre kademe değiştiricinin toprağa yalıtımını belirtin (${m[2]} kV).`,
      id: `Kelas TT autotransformator (Um ${m[1]} kV) melebihi batas katalog 363 kV; tentukan isolasi ke tanah pengubah tap sesuai spesifikasi pesanan (${m[2]} kV).`,
    }),
  ],
  [
    /^There is no on-tank type with arcing in oil: every on-tank type is vacuum\. Choose vacuum\.$/,
    () => ({
      vi: "Không có kiểu lắp ngoài thùng dập hồ quang trong dầu: mọi kiểu ngoài thùng đều là chân không. Hãy chọn chân không.",
      es: "No hay tipos fuera de la cuba con corte en aceite: todos son de vacío. Elija vacío.",
      tr: "Tank dışı, yağda ark söndürmeli tip yoktur: tank dışı tiplerin tümü vakumludur. Vakumu seçin.",
      id: "Tidak ada tipe luar tangki dengan pemadaman busur dalam minyak: semuanya vakum. Pilih vakum.",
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
