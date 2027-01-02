/**
 * Duties on the exact edge of a printed limit, where a selection goes wrong
 * first. `want` was worked out by hand from the data books before the engine
 * ran; `why` says what the case is there to catch. `note` must appear in the
 * Chinese cautions; `quiet` means no factory review may appear.
 */
export type WeakSpot = { id: string; why: string; args: string; want: string | null; note?: RegExp; quiet?: true };

const Y = "--conn Y --um 72.5 --pm 8";
const CAGE = "--octc --structure cage";
const DRUM = "--octc --structure drum --um 40.5 --conn D --pos 5 --iu 580 --contact 6x5";

export const WEAK_SPOTS: { group: string; cases: WeakSpot[] }[] = [
  {
    group: "级电压 × 电流：单看都够，乘起来不够",
    cases: [
      { id: "V1", why: "VCV-G 600 A 级容量 800 kVA，400 A × 2000 V 正好用满", args: `--iu 400 --ust 2000 ${Y}`, want: "CV2III-600Y/72.5-10193W", quiet: true },
      { id: "V2", why: "多 1 A 就是 802 kVA，应换 VCM", args: `--iu 401 --ust 2000 ${Y}`, want: "CM2III-500Y/72.5B-10193W", quiet: true },
      { id: "V3", why: "12 触头的级电压上限是 1500 V", args: "--iu 533 --ust 1500 --conn Y --um 72.5 --pm 11", want: "CV2III-600Y/72.5-12231W", quiet: true },
      { id: "V4", why: "1501 V 超过 12 触头上限，10 触头的 2000 V 不能借用", args: "--iu 533 --ust 1501 --conn Y --um 72.5 --pm 11", want: "CM2III-600Y/72.5B-12231W", quiet: true },
      { id: "V5", why: "VCM 500 A 级容量 1400 kVA 正好用满", args: `--iu 500 --ust 2800 ${Y}`, want: "CM2III-500Y/72.5B-10193W", note: /2500 V.*1250 kVA/ },
      { id: "V6", why: "1405 kVA 超过 500 A 档，应升到 600 A 档", args: `--iu 500 --ust 2810 ${Y}`, want: "CM2III-600Y/72.5B-10193W", note: /2500 V/ },
      { id: "V7", why: "1512 kVA 超过 VCM 600 A 的 1500，应换 SHZV", args: `--iu 560 --ust 2700 ${Y}`, want: "SHZVIII-600Y/72.5B-10193W", quiet: true },
      { id: "V8", why: "HWV 1000 A 级容量 2600 kVA 正好用满", args: "--mount on-tank --iu 1000 --ust 2600 --conn Y --um 72.5 --pm 8", want: "HWVIII-1000Y/72.5-10193W", quiet: true },
      { id: "V9", why: "英文样本曲线画到 2820 V，但 2650 kVA 已超表值，不能选", args: "--mount on-tank --iu 1000 --ust 2650 --conn Y --um 72.5 --pm 8", want: null },
      { id: "V10", why: "CHVT 1500 A 只有 6000 kVA；1450 A × 4200 V 要 6090，单相 SDZV 1600 A 有 6600", args: `--iu 1450 --ust 4200 ${Y}`, want: "3xSDZVI-1600/72.5B-10193W" },
    ],
  },
  {
    group: "中英文样本对不上的地方：型号照给，但必须提醒",
    cases: [
      { id: "E1", why: "VCM 级电压：中文 2500 V，英文 3300 V。2500 V 不该提醒", args: `--iu 480 --ust 2500 ${Y}`, want: "CM2III-500Y/72.5B-10193W", quiet: true },
      { id: "E2", why: "2600 V 只有英文样本允许", args: `--iu 480 --ust 2600 ${Y}`, want: "CM2III-500Y/72.5B-10193W", note: /级电压超过 2500 V。/ },
      { id: "E3", why: "VCM 1200 A：3047 kVA 在 3000 和 3100 之间", args: `--phases I --iu 1150 --ust 2650 --um 72.5 --conn Y --pm 8`, want: "CM2I-1200/72.5B-10193W", note: /3000 kVA/ },
      { id: "E4", why: "VCM 用于 252 kV：中文新样本只到 170 kV", args: "--iu 420 --ust 1000 --um 252 --conn Y --pm 8", want: "CM2III-500Y/252D-10193W", note: /252 kV/ },
      { id: "E4b", why: "430 A 以上的 220 kV 绕组按惯例用 SHZV，插件和网页要一致", args: "--iu 480 --ust 1000 --um 252 --conn Y --pm 8", want: "SHZVIII-600Y/252D-10193W", quiet: true },
      { id: "E5", why: "SHZV 1000 A、±13 档，14 触头是常规结构", args: "--iu 950 --ust 800 --um 126 --conn Y --pm 13", want: "SHZVIII-1000Y/126C-14271W", quiet: true },
      { id: "E6", why: "±16 档要用 18 触头笼式选择器，样本只做到 600 A", args: "--iu 950 --ust 800 --um 126 --conn Y --pm 16", want: "SHZVIII-1000Y/126C-18353W", note: /18353W/ },
      { id: "E7", why: "同样 ±16 档，600 A 可以用，不该提醒", args: "--iu 580 --ust 2700 --um 126 --conn Y --pm 16", want: "SHZVIII-600Y/126C-18353W", quiet: true },
      { id: "E8", why: "单相到 1500 A 都可以用 18 触头", args: "--iu 950 --ust 800 --um 126 --conn D --pm 16", want: "3xCM2I-1200/126C-18353W", quiet: true },
      { id: "E9", why: "单相 1600 A 配 18 触头超出 1500 A", args: "--phases I --iu 1550 --ust 800 --um 126 --conn Y --pm 16", want: "SHZVI-1600/126C-18353W", note: /1600 A 配 18353W/ },
      { id: "E10", why: "CZ 中文样本 900 V、250 kVA、13 档，压线时不提醒", args: "--mount dry --reg 0 --iu 277 --ust 900 --um 40.5 --conn D --pos 13", want: "3xCZI-500/40.5-13", quiet: true },
      { id: "E11", why: "CZ 14 档只有英文样本有", args: "--mount dry --reg 0 --iu 270 --ust 900 --um 40.5 --conn D --pos 14", want: "3xCZI-500/40.5-14", note: /13 档/ },
      { id: "E12", why: "CZ 950 V 是英文样本上限", args: "--mount dry --reg 0 --iu 270 --ust 951 --um 40.5 --conn D --pos 9", want: null },
      { id: "E13", why: "35 kV 级 VCV-G：同一距离样本印了 200/85 和 250/95 两组数", args: "--iu 300 --ust 500 --um 40.5 --conn D --pm 8 --earth-li 250 --earth-ac 95", want: "CV2III-350D/40.5-10193W", note: /200 \/ 85/ },
      { id: "E14", why: "国标 35 kV 常用的 200/85 两组数都够，不该提醒", args: "--iu 300 --ust 500 --um 40.5 --conn D --pm 8 --earth-li 200 --earth-ac 85", want: "CV2III-350D/40.5-10193W", quiet: true },
    ],
  },
  {
    group: "调压绕组耐压：压线和多 1 kV",
    cases: [
      { id: "A1", why: "复合式跨调压绕组 200 kV 封顶", args: `--iu 300 --ust 800 ${Y} --across-li 200`, want: "CV2III-350Y/72.5-10193W", quiet: true },
      { id: "A2", why: "201 kV 就该换组合式", args: `--iu 300 --ust 800 ${Y} --across-li 201`, want: "CM2III-500Y/72.5B-10193W" },
      { id: "A3", why: "B 级到 265 kV", args: `--iu 480 --ust 800 ${Y} --structure combined --across-li 265`, want: "CM2III-500Y/72.5B-10193W" },
      { id: "A4", why: "266 kV 升 C 级", args: `--iu 480 --ust 800 ${Y} --structure combined --across-li 266`, want: "CM2III-500Y/72.5C-10193W" },
      { id: "A5", why: "VCM 的 C 级是 350，SHZV 是 365，不能混用", args: `--iu 480 --ust 800 ${Y} --across-li 351`, want: "CM2III-500Y/72.5D-10193W" },
      { id: "A6", why: "SHZV 的 C 级 365 正好用满", args: "--iu 950 --ust 800 --um 126 --conn Y --pm 8 --across-li 365", want: "SHZVIII-1000Y/126C-10193W" },
      { id: "A7", why: "CMD 的 D 级按中文样本 460 kV", args: "--oil --iu 950 --ust 800 --um 126 --conn Y --pm 8 --across-li 460", want: "CMDIII-1000Y/126D-10193W" },
      { id: "A8", why: "461 kV 过去按英文样本 490 放行，现在升 DE 级并提醒", args: "--oil --iu 950 --ust 800 --um 126 --conn Y --pm 8 --across-li 461", want: "CMDIII-1000Y/126DE-10193W", note: /DE 级/ },
      { id: "A9", why: "只给工频也要管用：B 级工频 50 kV，51 kV 升 C 级", args: `--iu 480 --ust 800 ${Y} --structure combined --across-ac 51`, want: "CM2III-500Y/72.5C-10193W" },
      { id: "A10", why: "DE 级到 550 kV 为止，551 kV 起只有 SHZV 的 E 级", args: "--iu 480 --ust 800 --um 252 --conn Y --pm 8 --across-li 551", want: "SHZVIII-600Y/252E-10193W" },
      { id: "A11", why: "E 级雷电 670 kV、工频 180 kV 正好压线", args: "--iu 480 --ust 800 --um 72.5 --conn Y --pm 8 --across-li 670 --across-ac 180", want: "SHZVIII-600Y/72.5E-10193W" },
      { id: "A12", why: "比 E 级多 1 kV 就没有型号", args: "--iu 480 --ust 800 --um 72.5 --conn Y --pm 8 --across-li 671", want: null },
      { id: "A13", why: "直接指定 E 级：只有 SHZV 有，要说明为什么换型号", args: `--iu 300 --ust 800 ${Y} --grade E`, want: "SHZVIII-400Y/72.5E-10193W", note: /E 级只有 SHZV 有/ },
      { id: "A14", why: "油灭弧没有 E 级，不能悄悄给 DE 级", args: `--iu 300 --ust 800 ${Y} --oil --grade E`, want: null },
      { id: "A15", why: "C 级相间雷电 SHZV 新版为 365 kV，过去按 350 升到 D 级", args: `--iu 580 --ust 3500 ${Y} --b-li 365 --b-ac 82`, want: "SHZVIII-1000Y/72.5C-10193W" },
    ],
  },
  {
    group: "笼式无载：档位分界和 B 笼",
    cases: [
      { id: "C1", why: "5 档用最小的 A 笼", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 5`, want: "WSLIV-600Y/72.5-6x5A", quiet: true },
      { id: "C2", why: "6 档起 A、B 笼放不下，应为 D 笼", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 6`, want: "WSLIV-600Y/72.5-7x6D", quiet: true },
      { id: "C3", why: "A 笼电流到 800 A，801 A 换 B 笼", args: `${CAGE} --series IV --iu 801 --um 72.5 --conn Y --pos 5`, want: "WSLIV-1000Y/72.5-6x5B", quiet: true },
      { id: "C4", why: "11 档是 D 笼最后一档", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 11`, want: "WSLIV-600Y/72.5-12x11D", quiet: true },
      { id: "C5", why: "12 档只剩 E 笼", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 12`, want: "WSLIV-600Y/72.5-14x13E", quiet: true },
      { id: "C6", why: "18 档没有笼式", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 18`, want: null },
      { id: "C7", why: "双桥跨接 9 档：过去误按 2013 版给 B 笼", args: `${CAGE} --series VII --iu 580 --um 72.5 --conn D --pos 9`, want: "WSLVII-600D/72.5-10x9E", quiet: true },
      { id: "C8", why: "双桥跨接 11 档，D 笼有数据", args: `${CAGE} --series VII --iu 580 --um 72.5 --conn D --pos 11`, want: "WSLVII-600D/72.5-12x11D", quiet: true },
      { id: "C9", why: "客户指定 B 笼开孔时仍可核对，但要提醒", args: `${CAGE} --series VII --iu 580 --um 72.5 --conn D --pos 9 --contact 10x9B`, want: "WSLVII-600D/72.5-10x9B", note: /B 笼超过 5 档/ },
      { id: "C10", why: "D 笼 6–11 档跨分接 125 kV，126 kV 应换 E 笼", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 9 --across-li 126`, want: "WSLIV-600Y/72.5-10x9E", quiet: true },
      { id: "C11", why: "E 笼 280 kV 封顶，不能再往上推", args: `${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 9 --across-li 281`, want: null },
      { id: "C12", why: "12 kV 6 档以上样本只有旧版 B 笼", args: `${CAGE} --series IV --iu 580 --um 12 --conn D --pos 9`, want: "WSLIV-600D/12-10x9B", note: /B 笼超过 5 档/ },
      { id: "C13", why: "正反调 170 kV：B 笼相间中文 240 kV、英文 750 kV，241 kV 应换 D 笼", args: `${CAGE} --series II --iu 580 --um 170 --conn Y --pos 5 --b-li 241`, want: "WSLII-600Y/170-6x5D", quiet: true },
    ],
  },
  {
    group: "短路电流和持续时间",
    cases: [
      { id: "S1", why: "VCV-G 350 A 热稳定 5 kA 正好", args: `--iu 300 --ust 800 ${Y} --sc-ka 5 --sc-s 3`, want: "CV2III-350Y/72.5-10193W", quiet: true },
      { id: "S2", why: "5.1 kA 应升到 600 A 档，电流虽然够", args: `--iu 300 --ust 800 ${Y} --sc-ka 5.1 --sc-s 3`, want: "CV2III-600Y/72.5-10193W", quiet: true },
      { id: "S3", why: "4 秒要折算：5 kA 只剩 4.33 kA", args: `--iu 300 --ust 800 ${Y} --sc-ka 4.4 --sc-s 4`, want: "CV2III-600Y/72.5-10193W", quiet: true },
      { id: "S4", why: "1 秒不能反过来放大到 8.7 kA", args: `--iu 300 --ust 800 ${Y} --sc-ka 5.1 --sc-s 1`, want: "CV2III-600Y/72.5-10193W", quiet: true },
      { id: "S5", why: "峰值单独超：13 kA 大于 12.5 kA", args: `--iu 300 --ust 800 ${Y} --sc-ka 4 --sc-s 3 --sc-peak 13`, want: "CV2III-600Y/72.5-10193W", quiet: true },
      { id: "S6", why: "鼓式 600 A：6.5 kA、3 秒，两版样本都够", args: `${DRUM} --sc-ka 6.5 --sc-s 3`, want: "WSGV-600D/40.5-6x5A", quiet: true },
      { id: "S7", why: "8 kA、3 秒只有英文样本允许，中文是 2 秒", args: `${DRUM} --sc-ka 8 --sc-s 3`, want: "WSGV-600D/40.5-6x5A", note: /短路 8 kA \/ 3 s/ },
      { id: "S8", why: "8 kA、2 秒两版都够，不该提醒", args: `${DRUM} --sc-ka 8 --sc-s 2`, want: "WSGV-600D/40.5-6x5A", quiet: true },
    ],
  },
  {
    group: "招标行里容易被漏掉的话",
    cases: [
      { id: "L1", why: "电炉变过载 2.5 倍，按额定电流选会偏小", args: "--line|电炉变压器 HSSPZ-40000/35 40 MVA 35±8x1.25%/0.8 kV Dd0", want: "CV2III-600D/40.5-10193W", note: /过载倍数|接线图和铭牌/ },
      { id: "L2", why: "给出实际最大电流 1058 A 后应换三台单相", args: "--line|电炉变压器 HSSPZ-40000/35 40 MVA 35±8x1.25%/0.8 kV Dd0|--os-imax|1058", want: "3xCM2I-1200/72.5B-10193W", note: /最大过载电流|接线图和铭牌/ },
      { id: "L3", why: "多档冷却容量按最大 50 MVA，不按 31.5", args: "--line|31.5/40/50 MVA ONAN/ONAF1/ONAF2 110±8x1.25%/10.5 kV YNd11", want: "CV2III-350Y/72.5-10193W" },
      { id: "L4", why: "整流变含谐波", args: "--line|整流变压器 63 MVA 110±8x1.25%/1.2 kV YNd11", want: "CV2III-600Y/72.5-10193W", note: /谐波/ },
      { id: "L5", why: "环境 −40 ℃ 超出样本 −25 ℃", args: "--line|50MVA 110±8x1.25%/10.5 kV YNd11 环境温度 -40~+40℃", want: "CV2III-350Y/72.5-10193W", note: /−25 ℃/ },
      { id: "L6", why: "−25 ℃ 正好在范围内，不该提醒", args: "--line|50MVA 110±8x1.25%/10.5 kV YNd11 环境温度 -25~+40℃", want: "CV2III-350Y/72.5-10193W" },
      { id: "L7", why: "酯类油只认可部分型号，且须密封", args: "--line|50 MVA 110±8x1.25%/10.5 kV YNd11 FR3 natural ester", want: "CV2III-350Y/72.5-10193W", note: /密封/ },
      { id: "L8", why: "一行两段调压，有载只看 110 kV 侧：367 A", args: "--line|63MVA 110±8×1.25%/38.5±2×2.5%/10.5kV YNyn0d11", want: "CV2III-600Y/72.5-10193W" },
      { id: "L9", why: "同一行选无载要看 38.5 kV 侧：994 A", args: "--octc|--line|63MVA 110±8×1.25%/38.5±2×2.5%/10.5kV YNyn0d11", want: "WSLIV-1000Y/72.5-6x5B" },
      { id: "L10", why: "写明 1.5 倍过载，291.6 A 按 437 A 选", args: "--mva|50|--kv|110|--tap|neutral|--pm|8|--step-pct|1.25|--k|1.5", want: "CV2III-600Y/72.5-10193W" },
    ],
  },
  {
    group: "无载没填 a：工频耐压至少是调压范围运行电压的 2 倍",
    cases: [
      { id: "R1", why: "5 档每级 8125 V，两端 32.5 kV，2 倍正好 65 kV，A 型够", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 5 --ust 8125`, want: "WSLIV-600Y/126-6x5A" },
      { id: "R2", why: "多 1 V 换 B 型（90 kV），要说明", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 5 --ust 8126`, want: "WSLIV-600Y/126-6x5B", note: /32\.5 kV 的 2 倍/ },
      { id: "R3", why: "750 kV、±2×2.5%：86.6 kV，B 型够；过去说级电压超限", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 5 --ust 10825`, want: "WSLIV-600Y/126-6x5B", note: /43\.3 kV 的 2 倍/ },
      { id: "R4", why: "客户给了 a 就按客户的", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 5 --ust 10825 --across-ac 65`, want: "WSLIV-600Y/126-6x5A" },
      { id: "R5", why: "500 kV、±4×1.25%：57.7 kV，D 型只有 50，换 E 型", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 9 --ust 3608`, want: "WSLIV-600Y/126-10x9E", note: /28\.9 kV 的 2 倍/ },
      { id: "R6", why: "17 档只有 E 型 38 kV：两端 19 kV 正好", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 17 --ust 1187.5`, want: "WSLIV-600Y/126-18x17E" },
      { id: "R7", why: "17 档两端 25.4 kV，2 倍超过 38 kV，不能选", args: `${CAGE} --series IV --iu 20 --um 126 --conn Y --pos 17 --ust 1588`, want: null },
      { id: "R8", why: "正反调的调压绕组只承受一半，D 型 50 kV 正好", args: `${CAGE} --series II --iu 20 --um 126 --conn Y --pos 9 --ust 6250`, want: "WSLII-600Y/126-10x9D" },
    ],
  },
  {
    group: "电炉变和酯类油",
    cases: [
      { id: "F1", why: "级电压 1600 V 正好是 VCV-G 2000 V 的 80%", args: `--furnace --iu 300 --ust 1600 ${Y}`, want: "CV2III-350Y/72.5-10193W", note: /80%/ },
      { id: "F2", why: "多 1 V 就换 VCM（3300 V 的 80% 为 2640 V）", args: `--furnace --iu 300 --ust 1601 ${Y}`, want: "CM2III-500Y/72.5B-10193W", note: /80%/ },
      { id: "F3", why: "650 kVA 超过 VCV-G 600 A 的 800 kVA × 80%，级电压和电流都够", args: `--furnace --iu 500 --ust 1300 ${Y}`, want: "CM2III-500Y/72.5B-10193W", note: /80%/ },
      { id: "F4", why: "同一工况不是电炉变时 VCV-G 就够", args: `--iu 500 --ust 1300 ${Y}`, want: "CV2III-600Y/72.5-10193W" },
      { id: "F5", why: "招标行写明电炉变，不用另外说", args: "--line|电炉变压器 63 MVA 110±8x2.5%/10.5 kV YNd11", want: "CM2III-500Y/72.5B-10193W", note: /80%/ },
      { id: "F6", why: "酯类油不用油灭弧的开关，要说明原因", args: `--ester --iu 300 --ust 800 ${Y} --oil`, want: null },
      { id: "F7", why: "220 kV 级用酯类油，绝缘是否放大要问厂家", args: "--ester --iu 450 --ust 2000 --um 252 --conn Y --pm 8", want: "SHZVIII-600Y/252D-10193W", note: /放大一级/ },
      { id: "F8", why: "220 kV 级以上酯类油没有依据", args: "--ester --iu 450 --ust 2000 --um 300 --conn Y --pm 8", want: "SHZVIII-600Y/300DE-10193W", note: /最高 220 kV 级/ },
      { id: "F9", why: "酯类油、电流用到 97%，宜选大一级", args: `--ester --iu 340 --ust 800 ${Y}`, want: "CV2III-350Y/72.5-10193W", note: /大一级电流/ },
      { id: "F10", why: "无载开关可用于酯类油，不该出现有载的话", args: `--ester ${CAGE} --series IV --iu 580 --um 72.5 --conn Y --pos 5`, want: "WSLIV-600Y/72.5-6x5A", note: /注明油品/ },
    ],
  },
];

export const argvOf = (c: WeakSpot): string[] => c.args.split(c.args.includes("|") ? "|" : /\s+/);
