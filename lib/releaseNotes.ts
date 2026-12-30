import type { Lang } from "./i18n";

export type NoteKind = "fix" | "new" | "imp";
export type NoteGroup = { kind: NoteKind; items: string[] };
export type Release = {
  version: string;
  /** YYYY-MM */
  date: string;
  /** One line a reader can scan: what this release is about. */
  title: string;
  groups: NoteGroup[];
};

/** What is the same in every language: the exact day (from the version
 *  commit or tag, where git has one) and a screenshot of how the page looked
 *  in that release. Screenshots in public/changelog/ default to 1600 × 1000. */
export const RELEASE_META: Record<string, { day?: string; image?: string; size?: [number, number] }> = {
  "3.6.4": { day: "2026-12-30" },
  "3.6.3": { day: "2026-12-30", image: "/changelog/v3.6.3.webp", size: [1280, 728] },
  "3.6.2": { day: "2026-12-26" },
  "3.6.1": { day: "2026-12-26" },
  "3.6.0": { day: "2026-12-25", image: "/changelog/v3.6.0.gif", size: [1280, 811] },
  "3.5.9": { day: "2026-12-25" },
  "3.5.8": { day: "2026-12-23" },
  "3.5.7": { day: "2026-12-22" },
  "3.5.6": { day: "2026-12-22" },
  "3.5.5": { day: "2026-12-21" },
  "3.5.4": { day: "2026-12-21" },
  "3.5.3": { day: "2026-12-20", image: "/changelog/v3.5.3.webp", size: [2314, 1472] },
  "3.5.1": { day: "2026-12-19", image: "/changelog/v3.5.1.webp", size: [1600, 849] },
  "3.5.0": { day: "2026-12-18" },
  "3.4.1": { day: "2026-12-16" },
  "3.4.0": { day: "2026-12-16" },
  "3.3.3": { day: "2026-12-15", image: "/changelog/v3.3.3.svg", size: [1440, 672] },
  "3.3.2": { day: "2026-12-15" },
  "3.3.1": { day: "2026-12-15" },
  "3.3.0": { day: "2026-12-15", image: "/changelog/v3.3.0.webp" },
  "3.2.1": { day: "2026-12-13", image: "/changelog/v3.2.1.webp" },
  "3.2.0": { day: "2026-12-13", image: "/changelog/v3.2.0.webp" },
  "3.1.0": { day: "2026-12-12", image: "/changelog/v3.1.0.webp" },
  "3.0.4": { day: "2026-12-12" },
  "3.0.3": { day: "2026-12-11" },
  "3.0.2": { day: "2026-12-11" },
  "3.0.1": { day: "2026-12-11" },
  "3.0.0": { day: "2026-12-11", image: "/changelog/v3.0.0.webp" },
  "2.8.0": { day: "2026-12-10" },
  "2.7.1": { day: "2026-11-20" },
  "2.7.0": { day: "2026-11-20" },
  "2.6.0": { day: "2026-11-20" },
  "2.5.0": { day: "2026-11-18" },
  "2.4.1": { day: "2026-11-14" },
  "2.4.0": { day: "2026-11-14" },
  "2.3.2": { day: "2026-11-14" },
  "2.3.1": { day: "2026-11-14" },
  "2.3.0": { day: "2026-11-13", image: "/changelog/v2.3.0.webp" },
  "2.2.0": { day: "2026-10-31" },
  "2.1.0": { day: "2026-10-31" },
  "2.0.0": { day: "2026-10-28", image: "/changelog/v2.0.0.webp" },
  "1.3.0": { day: "2026-10-22", image: "/changelog/v1.3.0.webp" },
  "1.2.9": { day: "2026-09-18" },
  "1.1.0": { day: "2026-08-20" },
  "1.0.0": { day: "2026-08-19", image: "/changelog/v1.0.0.webp" },
};

/**
 * Version history, newest first. The result-pane popover shows the first two
 * releases; /changelog shows all of them, with the sidebar collapsed to
 * minor lines (v1.2, v1.1, …). Versions, dates, group kinds, and item
 * counts must stay identical across languages — only the item text is
 * translated. Each line a complete sentence in natural, plain words, not
 * every line opening with the same verb: AGENTS.md, Words for users.
 */
export const RELEASES: Record<Lang, Release[]> = {
  zh: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "按样本逐项核对无载开关，修正 CV、SV 级电压上限",
      groups: [
        { kind: "imp", items: [
          "提示写明缺对地绝缘：自耦变没填开关对地耐压时，提示改为「待确认对地绝缘」，点一下就能去填；这组数会改变型号里的设备电压。",
          "核对短路耐受：把流过开关的短路电流告诉 AI 选型插件，不够会另选型号。",
          "选型说明不再过期：AI 选型插件每次读最新说明，旧版插件会提醒更新一次。",
          "两版样本不一致会提醒：中英文样本上限不同时，型号照给，并写明要向厂家确认哪一项，涉及 VCM、CZ、SHZV 和鼓式无载开关。",
          "鼓式无载型号更全：少见的规格现在也能选出，并会提醒先问厂家。",
          "特殊工况会提醒：招标行写了电炉、整流、低温或酯类油时，AI 选型插件会说明要补什么；电炉变可按实际最大电流选。",
        ] },
        { kind: "fix", items: [
          "来回切换会丢参数：切换再切回，填过的耐压、等级、安全系数和级电压都还在。",
          "CV、SV 级电压上限偏高：±10 级最高 1320 V，±11 级最高 1200 V，以前都按 1400 V 选；线性 11、12 个位置也一样。",
          "双桥跨接笼径给小了：6 到 11 档以前推荐 B 笼，只有 2013 版样本这样写，现在改用 D 或 E 笼。",
          "CMD 的 D 级耐压偏高：调压绕组雷电冲击以前按 490 kV 选，现在按中文样本较低的 460 kV。",
          "正好等于上限却判超限：级电压或级容量刚好用满时，网页会多选大一档，现在给出刚好够用的型号。",
          "#182 无载开关相数选错：单相变压器现在给单相开关；WLG 每台管两相，不再直接推荐三台，也会核对相间耐压。",
          "#188 笼式耐压套错：VII、VIII 接线和部分 B 笼已按样本更正，以前接近上限时可能选到耐压不够的型号。",
          "HWDK 灭弧方式标错：它是真空开关，以前写成油灭弧，箱外选油时会误选到它。",
          "#190 选不出时说错原因：以前电流上限写低了，无载对地耐压超限却说成设备电压不合适；现在会写明卡在哪一项、上限是多少。",
          "#183 WSG 超出样本电流：现在最大 1000 A，超过 800 A 只在指定鼓式时推荐。",
          "#187 特殊触头当成标准：现在只按样本推荐，特殊触头会提醒核对接线图。",
          "#184 鼓式引线被换掉：没有符合你指定引线结构的型号时，会直接说明。",
          "#171 无载型号缺笼径：清单已补上笼径代号，不再推荐缺代号的型号。",
          "#193 三相 HWDK 型号缺接法：以前不带 Y 或 D，现在按所填接法写全。",
          "#192 缺厂家确认提示：CMD 1200 A 样本没有额定值，现在会写明。",
          "#197 档数不够没写明：反查时会直接写需要几档、该型号最多几档。",
          "插件更新误报失败：只装 Claude Code 桌面版时，更新后不再提示找不到命令。",
          "换用的型号没带回对话：从面板发回后，AI 助手现在读到的就是换用后的型号。",
          "DSH 更新时面板会坏：现在更新中照常可用，重启后换成新版。",
          "绝缘图画错：粗细调上下画反、单相无载叠在一起，已按样本重画。",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "新增两个动态主题；大量选型问题修复优化；用 affectUI 重写了网页界面，并提升了用户交互体验",
      groups: [
        { kind: "new", items: [
          "浅海、深海主题：鲨鱼、水母和潜水员都由字符拼成，在页面背后慢慢游动。在右上角的外观里切换。",
          "电流反算容量：填入额定或最负分接电流后，切回 MVA 会按当前工况换算。",
          "单相只填单台容量：不用先乘 3；V/v 牵引变请选角形。",
          "选不出时该改什么：会写明超出多少，并列出改一项就能选到的型号。",
        ] },
        { kind: "imp", items: [
          "顺序和铭牌一致：左侧分成变压器、绝缘、工况三组，从上往下填就行；自己填过的数值颜色更深，和默认值分得开。",
          "客户耐压逐项填：对着绕组图填客户给的耐压值；开关设备电压、分接选择器等级和无载笼式的外形尺寸也能直接选。",
          "额定电流默认 ×1.2：乘完仍低于最负分接电流时会提醒。",
          "DSH 里换语言和主题：选型时可以直接换，也能查看使用条款。",
          "读订货规范先看勾：用 AI 助手选型时，只采用打了勾的数值，看不清会先问。",
          "AI 回答更好懂：先说型号和理由，再说明哪些是假定、换个条件会选什么，以及还缺哪些资料。",
          "非常规工况测试：专挑刚好压线、少用接线和单相组，在网页上选型 87 次，查出的问题都已修正，[查看测试记录](https://github.com/erict16/oltc-selector/issues/179)。",
        ] },
        { kind: "fix", items: [
          "SV、HWDK 额定值偏高：已按样本改低，偏低的 SHZVG 已上调；以前可能选到不够用的开关，用过的结果请复核。",
          "#165 WSG 型号给错：IV、V 接线的触头代号，以及 6 个工作位置误选的 6×5，都已按样本更正；用过的型号请复核。",
          "#167 CVT 200 A 误选单相：现在只推荐三相，并提醒向厂家确认额定值。",
          "#168 CZ 600 A 超范围推荐：以前会选到 72.5 kV、17 档；现在最高 40.5 kV、9 档，并提醒向厂家确认额定值。",
          "#172 网页和 AI 型号不同：没给级电压时，从对话打开网页会换成别的型号；现在两边一致，网页会请你补上级电压。",
          "#175 干式误用正反调：CVT 和 CZ 样本只有线性调，选干式时会自动改成线性调；要用其他调压方式，请先向厂家确认。",
          "#178 Y-D、串并联位置算错：这两种无载接线只有 2 个工作位置，以前会按 5 个给出型号；用过的型号请复核。",
          "单相三台误配三相开关：用 AI 助手选型时，现在每台单相变压器各配一只开关，并提醒一组共需 3 只。",
          "#181 DSH 里选不出型号：在 DeepSeek Harness 里能正常选型了；读不懂填写的参数时，会停下来请你重新发送。",
          "#158 只填一项耐压，等级偏低：只填雷电或工频，不会再拉低自动选出的电压等级；手选的设备电压不够时，会改回自动。",
          "无载笼径被改掉：现在保留你指定的触头规格，笼径不符时提醒核对开孔。",
          "无载沿用有载级数：现在切到无载，会从常用的 ±2 × 2.5 % 开始。",
          "无载大电流选不出：10 kV 绕组 ±3 级及以上、电流较大时，现在会选到 72.5 kV 的笼式开关并写明。",
          "#170 选不出却不说原因：现在会写明卡在电压、级数还是电流。",
          "调压范围误报：按所选级数判断，±6 × 4 % 这类不再提醒。",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "AI 选型插件完成 150 组特殊工况测试",
      groups: [
        { kind: "imp", items: [
          "AI 选型插件：用 150 组特殊工况测试选型和原型号复核，重点检查耐压、分接位置、开关结构和无励磁开关笼径。[查看选型测试记录](https://github.com/erict16/oltc-selector/issues/157)。",
          "手机滚动：快速上下滑动时减少停顿，一键平滑回到页首。",
        ] },
        { kind: "fix", items: [
          "分接位置与电流：标书只写中性点侧时先确认接入位置。自耦变中性点调压且第三绕组带载时，先向厂家核实最大通过电流。",
          "级间耐压：补查 SHZVG、CVT 160 A 和 CZ 500 A 的级间耐压，按实际接线提示哪些耐压项不适用。",
          "绝缘等级：开关设备电压上调时说明选用等级，区分内部耐压和选择器等级，接入点电压不符时暂停推荐。",
          "原型号复核：按要求区分复合式和组合式，无励磁开关逐项核对耐压和档位，指定笼径时不再直接推荐不同开孔的型号。",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "选型参数重新分组，容量电流与调压分开填写",
      groups: [
        { kind: "imp", items: [
          "参数分组重排：原本混在「工况」里的参数拆成「容量 / 电流」和「调压」两组，电流安全系数紧跟容量和电流填写，不再跨段来回找。",
          "调压顺序与相数归位：原「单次调节比例」改称「每级调压」并紧跟级数、中间位放最后；「相数」移到「开关」组内，与有载 / 无载相邻。",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "绝缘耐压分开填了，页面交互与数据查错全面打磨",
      groups: [
        { kind: "new", items: [
          "对地耐压直接填：现在页面上的「绝缘水平」也能直接填对地雷电和工频耐压，按标书填就行，不用再自己换算开关电压档。",
          "开关电压独立作底线：现在页面上把「开关设备电压」移到了开关那一栏，手选档位当底线，耐压更高时会自动往上升。",
          "页面端自动查错：现在选型引擎把数据核验也接到了网页端，页面上填反工频和雷电、a1 超出纵绝缘或变比离谱时，结果卡会直接标出来提醒核对。",
          "型号与拆解悬停联动：现在页面上把鼠标划过主型号或下面的拆解格，对应的那一段会同步亮起来，对照编码更省眼。",
          "纵绝缘耐压直接看：现在结果卡里直接列出了纵绝缘的雷电和工频耐压（a），选不同选择器等级时能立刻看到变化。",
          "一键恢复默认参数：现在页面上点左上角标题就能恢复默认参数，改过工况时会先弹出确认防误触，未改动则轻提示回顶。",
        ] },
        { kind: "imp", items: [
          "a1 校验与实测优先：现在选型引擎补上了调压级间（a1）耐压校验，并改进了排序规则，样本里缺数据的系列不会再排到有实测数据的前面。",
          "页面细节与接线图打磨：现在页面上切双绕组和自耦变时接线图有了过渡，换语言不再位移；点「换用」会自动滚回顶部。",
          "插件更新命令：在 AI 选型插件里补充了各平台的更新命令行，后面出新版本时直接问 AI 就能拿到对应升级指令，不用翻文档。",
        ] },
        { kind: "fix", items: [
          "选型引擎与动效修正：现在选型引擎遇到只写“中性点侧”的双绕组参数时会先列对比工况待确认，单相折算不再重复提醒乘 3；页面上型号切换落定也不再轻跳。",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "自耦变对地绝缘提醒更精准，修复多处选型与交互问题",
      groups: [
        { kind: "new", items: [
          "用 AI 选型插件选型时，会自动识别耐压倒挂、单三相容量不符等数据异常。",
        ] },
        { kind: "imp", items: [
          "自耦变仅在未指定对地绝缘且低于高压等级时提示待确认，选定后立即消除。",
          "补齐常用电压、25 MVA 与 350 A 选项，单相按容量时标明三相组容量。",
          "横屏大屏下计算过程默认展开，步骤依次渐显；窄屏与插件侧边栏仍默认收起。",
        ] },
        { kind: "fix", items: [
          "单边调压、无载中性点耐压及 AI 选型插件连续选型时的计算不再算偏。",
          "AI 选型插件与侧边栏同步档数、自耦变位置、命名及深色配色，结果一致。",
          "修正数值修改、清空耐压误收起、页面打印排版及接线图加载跳动。",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "多语种选型文案重写，修正型号标识与多项选型细节",
      groups: [
        { kind: "imp", items: [
          "重写英文、越语、西语、土语和印尼语的选型提醒、报错和底部说明。",
          "型号拆解里的 Y 和 D 改为星点与分相绝缘，不再和绕组接法冲突。",
        ] },
        { kind: "fix", items: [
          "双绕组只填对地耐压时也能自动反推开关设备电压，不再误报未填写。",
          "绕组中部标记为对地绝缘假定值，插件会同步列出各绝缘等级型号。",
          "单相和两相按容量选型增加换算提醒，补齐漏翻报错及小语种图例。",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "中等宽屏接线图与配色优化，修正耐压校验问题",
      groups: [
        { kind: "imp", items: [
          "中等宽度屏幕下，接线图会自动放大填满右侧空间，比例更协调。",
          "调淡了负荷占比的蓝色，更新记录图表恢复之前的天蓝配色。",
          "收紧了主型号上方留白，其他可选只保留「换用」，底部型号上下居中。",
        ] },
        { kind: "fix", items: [
          "切离粗细调时自动清掉 c1 和 c2 耐压，不再隐藏继续生效。",
          "两相开关的耐压填写和校验补上了相间 b 与 c2，切单相时自动清空。",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "修复选择器等级卡住、手机滚动卡顿和公式错位",
      groups: [
        { kind: "fix", items: [
          "改选复合式、箱外、干式或电抗开关时，自动清掉已选的选择器等级。",
          "手机上下翻页时不再重复计算整个页面，滑动更顺畅。",
          "带分数的计算公式在苹果手机上等号和结果不再上下错位。",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "AI 选型插件回复更简洁，演示视频更新",
      groups: [
        { kind: "imp", items: [
          "AI 选型插件选完不再附带网页链接，计算过程在面板或网页里看。",
          "AI 选型插件页换了新演示视频：演示环境从 DeepSeek Harness 换成了 Antigravity，并补充了计算过程的展示。",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "自耦变选型更准，网页配色更干净",
      groups: [
        { kind: "new", items: [
          "自耦变开关在中压出线时，也可以选「调压侧」了：调高压时按中压不变、变磁通计算，电流各档相同，级电压取最高档。",
        ] },
        { kind: "imp", items: [
          "自耦变填了对地耐压，就按耐压定开关设备电压，不再一律按 170 kV。",
          "330 kV 级以上的中性点调压，自耦变也算在内，开关设备电压不超过 170 kV 时选择器等级自动上调一级。",
          "网页只用一种灰和一种蓝，深色模式的底色、文字和强调色都重新调过。",
          "用 AI 选型插件选自耦变时，单相组、高压线端和美标降容量都能正确填。",
          "其他可选的每个型号旁边有「换用」，点它即可换成该型号。",
        ] },
        { kind: "fix", items: [
          "电位电阻的提醒改成说清要提供什么：调压绕组布置和电容。",
          "打开选项列表时直接停在当前值，不再先跳一下，展开收起更顺滑。",
          "按电流填写的自耦变，打开选型链接时型号与 AI 选型插件的回答一致了。",
          "填 123 kV 等 IEC 电压时，按所属等级比较，不再误报低于系统等级。",
          "用中文对话时，AI 选型插件列出的待补资料也用中文。",
          "写了 48 个自耦变工况来压力测试选型程序，电流和级电压与手算全部一致。",
          "自耦变填了对地耐压时，110 kV 以上电位电阻的提醒不再漏掉。",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "现在可以在网页上看计算过程了",
      groups: [
        { kind: "new", items: ["选完型号可以展开「计算过程」，看额定电流、最负分接电流、级电压和级容量是怎么算的，每一项都和开关额定值对照。"] },
        { kind: "imp", items: [
          "AI 选型插件一条命令就能装好，选完会给出网页链接，计算过程在网页里看。",
          "网址不再带一长串参数，刷新网页后填好的内容还在。",
          "调压绕组是角接时，「开关位置」不再列出用不了的中性点。",
          "手机上选选项的方式和电脑一样了，每一项也更好点中。",
          "换型号时，只有变了的数值会平滑地换过去。",
          "接线简图里，调压绕组和分接引线画成一样粗。",
          "插件页上，鼠标移到下载和手动安装链接时只有文字变色。",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "AI 选型插件会用 LaTeX 公式写出完整计算过程",
      groups: [
        { kind: "new", items: ["现在用 AI 选型插件选型时，回答会用 LaTeX 公式写出额定电流、最负分接电流、级电压和级容量的计算，并与型号额定值逐项校核。", "自耦变开关在串联中压端时，可以选「调压侧」：调高压或调中压。"] },
        { kind: "imp", items: ["注意事项每条改得更短，每种语言都控制在一行内，更加美观。", "接线简图的文字统一为同一粗细，中文和英文看起来一致。"] },
        { kind: "fix", items: ["开关在绕组中部时，接线简图不再把调压绕组画成短接。"] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "加回选择器等级，测试了 60 个自耦变工况",
      groups: [{ kind: "new", items: ["Claude Code 侧边栏开始测试：用 AI 选型插件选完型，旁边会打开这次的选型页面。", "新增提示「需要提供更多参数」：缺的参数可能改变型号，例如自耦变没给对地绝缘。", "加回选项「选择器等级」：可以直接选 B、C、D 或 DE 级，也可以留自动。", "新增「a1 调压级间」耐压（选中和预选分接之间），按各系列样本校核。", "「开关位置」新增「绕组中部」：电流和级电压按线端算。", "自耦变没说开关位置时，AI 选型插件先列出各位置的电流和级电压，请你确认。"] }, { kind: "imp", items: ["没选选择器等级时，170 kV 默认 C 级（原来是 D 级）。", "自耦变开关在串联绕组中压端、没给对地绝缘时，按中压等级选，至少 170 kV。", "程序自动填的值，每个都单独写一句提醒，例如按开关设备电压定的选择器等级。", "订货表的电流或级电压和计算值相差太多时，先请你核对，不直接给型号。", "转换选择器耐压「c1」「c2」只在粗细调时填写。", "35 kV 及以下的自耦变也可以选复合式开关。"] }, { kind: "fix", items: ["用 30 个自耦变工况测试了选型程序，修复了单相自耦变读不出等 5 个问题（[查看测试记录](https://github.com/erict16/oltc-selector/issues/143)）。", "按用户原话测试了 AI 选型插件的 30 个自耦变非常规工况（单相 500 kV、美标 ±16 级、765 kV 等），全部选对（[查看测试记录](https://github.com/erict16/oltc-selector/issues/144)）。", "只写正向调压范围的铭牌（如 230+16×0.625%）现在也能读出。"] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "双桥跨接统一按最新中文样本，微调界面细节",
      groups: [
        { kind: "imp", items: ["双桥跨接无载开关按最新中文样本选 B 笼，并微调了中间位顺序与界面细节。"] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "实测 390 组工况并修正边界选型，下架独立命令行工具",
      groups: [
        { kind: "imp", items: ["下架了独立命令行工具，后续统一通过网页或 AI 选型插件选型。", "三相笼式无载开关支持目录内 3000 A 型号。"] },
        { kind: "fix", items: ["完成了 390 组工况实测与 451 个目录型号核查，集中修正了多项边界选型与型号识别问题（[查看测试记录](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)）。", "电流略超额定时不再向下凑整（如 350.01 A 不再选 350 A），理由里的电流显示也更简洁，级电压、级容量和绝缘按上限严格校验。", "笼式无载开关按实际工作档数校核，要求 18 档时不再误选只有 17 档的型号。", "AI 选型插件现在能识别目录内 WDL 型号并拦截含干变、电抗器在内的无效分接码，同时在面板里保留线端位置与不对称调压范围（如 +4/−12）。"] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "网页和插件适配不同宽度",
      groups: [{ kind: "imp", items: ["网页和插件随宽度适配布局，手机端字体和间距更统一，菜单和滚动条更平滑。"] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "前端 UI 小改动，宽屏网页滚动更跟手",
      groups: [
        {
          kind: "imp",
          items: [
            "宽屏下移动鼠标或滑动哪一列，那一列边上会浮现细滚动条，停下后自动隐去。",
            "AI 选型插件页精简了首屏排布：保留通用 MCP 与主流助手插件，手动安装支持平滑展开与收起，特殊工况也恢复了带水印的样式。",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "全系列补齐样本耐压校验，宽屏可分列滚动",
      groups: [
        {
          kind: "imp",
          items: [
            "常用值更多了，自定义总能看到；换型号时只有变了的部分平滑滚动。",
            "宽屏下左侧参数和右侧结果可以各自独立滚动，互不牵动。",
            "全部系列（复合式、干式、箱外、电抗式及无载）都按各自样本补齐了内部与对地耐压校验；无载相间耐压超过中性点时自动改用 D 分相绝缘，并按档位匹配笼径。",
          ],
        },
        {
          kind: "fix",
          items: [
            "iPhone 上点选参数不再放大页面，点空白处也能直接收起选项。",
            "用 Codex 实测 ChatGPT Astra 6.3 Medium 20 个非常规工况，修复了干式档位、对地耐压直填和报错提示问题（[查看测试记录](https://github.com/erict16/oltc-selector/issues/135)）。",
            "AI 自动填写选型面板时，非标准 ± 级数（如干变 ±2）、超大档位及非常规 Um 不再显示为空白，并同步带上对地耐压值；侧边栏面板滑到底也不再出现多余空白和双滚动条。",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "全新 AI 选型插件页上线了，复制一句话就能安装",
      groups: [
        { kind: "imp", items: ["在 AI 选型插件页选好你用的 AI 助手，复制安装指令发给它，确认后就能装好；也可以手动安装，或下载 DeepSeek Harness 离线包。", "往下滑可以看选型演示，每个例子的提问都能复制，还能看到推荐的型号和选型依据。", "「单次调节比例」（每一级分接调多少电压）可以从常用值里选，也可以自己输入。", "修改参数、滚动页面时反应更快。"] },
        { kind: "fix", items: ["「开关对地绝缘」填不常见的值时，不再显示为空白。", "AI 选型插件只给出 Um 24 kV 时，网页上的选型结果也和对话里一致。"] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "插件新增支持四家 AI agent",
      groups: [
        { kind: "new", items: ["插件新增支持四家 AI agent：Claude Code、Codex、WorkBuddy 和 Antigravity，装上后直接在对话里选型，安装方法见 DSH 插件介绍页。"] },
        { kind: "imp", items: ["用 DSH 插件实测了 20+ 特殊工况选型案例，并测试了其他语言用插件的案例。", "用 AI 选型插件给并联电抗器选型，结果更准确。", "修改了 DSH 插件介绍页：新增特殊工况的选型例子。", "修改了 DSH 插件里换型号时的显示：上一个型号淡出、新型号淡入，不再直接跳过去。"] },
        { kind: "fix", items: ["修复了 DSH 插件在 DeepSeek Harness 0.3 上不能运行的问题。"] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "上线了深色主题，同时用 DSH 插件实测了 30+ 特殊工况选型案例",
      groups: [
        { kind: "new", items: ["上线了深色模式：可以选跟随系统、浅色或深色；DSH 插件里的选型面板跟着 DeepSeek Harness 的深浅色一起变。"] },
        { kind: "imp", items: ["修改了选型程序的多处细节：用 DeepSeek Harness 插件实测了大量实际案例，包括干式变压器、并联电抗器、自耦变中压线端等特殊工况。", "修改了手机和插件里结果的排版：更紧凑，型号、负载和档位在一屏内就能看完。", "重新设计了 MCP 和 DSH 插件介绍页：新增特殊工况的选型例子和三条隐私说明。"] },
        { kind: "fix", items: ["修复了干式变压器开关（CVT）型号里工作位置数与级数对不上的问题：±2 现在给出 0905（原来是 0907），也不会再给出超过 9 个位置的型号。", "修复了无励磁开关 ±N 的工作位置数显示不对的问题（±2 应为 5 个位置）。", "修复了 AI 把并联电抗器当成变压器来选型的问题，现在会选电抗器用的 HWDK 开关。", "修复了手机上的几个问题：底部的型号有时不出现，以及 iPhone 上的一些显示问题。"] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "强化了手机端、DSH 插件和 MCP 的界面",
      groups: [
        { kind: "new", items: ["新增「选型电流」：按电流选型时，可以选择填的是额定电流还是最负分接电流。"] },
        { kind: "imp", items: ["修改了手机和 DSH 插件的布局：结果放到最上面，往下翻时底部一直显示型号，可以直接复制。", "修改了「选型方式」（按容量还是按电流选）的选法，改成下拉选择。", "修改了型号下方的说明：组合式型号的选择器等级（如 72.5B 里的 B）单独列出。", "修改了 110 kV 以上正反调、粗细调的提醒：请与工程师核对要不要加电位电阻。", "修改了 MCP 给出的型号名称：中文对话先给国内型号，英文对话先给出口型号，和网页版一样。"] },
        { kind: "fix", items: ["修复了打开分享链接时，变压器容量的数字和单位 MVA 重叠的问题。"] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "修改了容量和电流的填写方式",
      groups: [
        { kind: "imp", items: ["修改了变压器容量和电流的填写方式：可以直接输入，也可以从常用值里选。"] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "修改了一些细节",
      groups: [
        { kind: "imp", items: ["修改了结果显示的一些细节，并简化了 MCP 的安装步骤。"] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "新增按额定电流选型",
      groups: [
        { kind: "new", items: ["新增选项「选型电流」：可以按最负分接电流，也可以按额定电流来选开关。"] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "修改了 DeepSeek 插件：选型页面跟着对话变",
      groups: [
        { kind: "imp", items: ["修改了 DeepSeek 插件：和 AI 聊选型时，选型页面会自动打开，并跟着 AI 的每次选型更新。"] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "上线了 DeepSeek Harness 插件",
      groups: [
        { kind: "new", items: ["上线了 DeepSeek Harness 插件：AI 选好型号后，可以在旁边打开选型页面修改参数，再发回给 AI 重新选型。不用联网，不含价格。"] },
        { kind: "imp", items: ["修改了命令行和 MCP 的型号写法，默认给国内型号；需要出口型号时告诉 AI 即可。", "重新设计了 MCP 页面：在 Claude Code、WorkBuddy、Codex 里贴一段配置就能用。", "新增输入项「绕组绝缘水平」：填变压器调压绕组的绝缘水平，开关的绝缘就按它来确定。", "去掉了选项「选择器绝缘等级」（选择器的 B、C、D、DE 级），改为根据 Um 或绕组绝缘水平自动确定。"] },
        { kind: "fix", items: ["修改了选型提醒：程序自动选择的内容，提醒里会写明是自动选的，每条一行。"] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "提供可接入内网的 MCP 接口",
      groups: [
        { kind: "new", items: ["新增 MCP 接口：内网里的 AI 助手可以直接调用选型，不用联网，不含价格，结果和网页一致。", "新增 MCP 页面，讲清楚怎么下载、在服务器上运行、接到 AI 助手里。程序是一个文件，也有 Docker 镜像。"] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "命令行页面重新设计",
      groups: [
        { kind: "imp", items: ["命令行页面重新设计：三步指引（把一句话发给 AI 助手、发参数、拿到型号），更多选型案例；命令例子、参数和安装放在标签页里。"] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "自耦变可以选中性点调压",
      groups: [
        { kind: "new", items: ["自耦变的开关位置新增「中性点」：选出一台三相星点开关，对地绝缘按中性点等级。电流取公共绕组电流，电流和级电压按最不利档算。", "新增「调压侧」（高压或中压），只在自耦变中性点调压时出现。招标文字里写了「中性点调压」会自动识别。", "命令行：--kind auto --tap neutral，新增 --regulates hv|mv 参数。"] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "选择器绝缘等级可以填耐压值算出来",
      groups: [
        { kind: "new", items: ["选择器绝缘等级可以填 a、b、c1、c2 的雷电和工频耐压值，由页面算出 B、C、D 或 DE；也可以自己直接选等级。", "命令行新增 --b-li、--b-ac、--c1-li、--c1-ac、--c2-li、--c2-ac 和 --grade 参数。"] },
        { kind: "imp", items: ["手机上，雷电和工频两个输入框排在同一行。", "直接选了等级时，只在带等级字母的型号里选；没有合适的型号时，会提示把等级改回自动。"] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "下拉菜单、结果卡和说明页面的改进",
      groups: [
        { kind: "imp", items: ["下拉菜单在控件正下方展开，长列表可以滚动；结果卡带绿色「裕度充足」标记和蓝色负载条；命令行页面有了分步指引，更新记录页面能看到每天的提交。", "开关位置和术语在六种语言里都用标准叫法；自耦变的提示更少。"] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "命令行输出更短、更好读",
      groups: [
        { kind: "imp", items: ["命令行的结果更短了，只列出可能影响型号的假定。", "命令行出错时先给中文、再给英文。"] },
        { kind: "fix", items: ["命令行能读懂小写的联结组，比如 ynd11。", "只写了 off-circuit 的参数行，现在按无载开关选型。", "给了容量又写 --conn 时，命令行现在会报错，不再悄悄算错电流。"] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "结果卡更简洁",
      groups: [
        { kind: "imp", items: ["结果卡和表单一样高，滚到底时两边对齐。", "去掉了总在 100% 附近的对地绝缘进度条。", "命令行去掉了 --market 参数，对地绝缘请直接用 --earth-um 写。"] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "参数写错会直接告诉你",
      groups: [
        { kind: "fix", items: ["命令行的参数互相矛盾时会直接报错，比如同时写了油和真空。"] },
        { kind: "imp", items: ["页头加上了版本号、命令行和更新记录的入口。", "对地工频和雷电耐压显示在 Um 下面。"] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "更新提醒更及时，表单更简洁",
      groups: [
        { kind: "imp", items: ["命令行每次运行都会检查有没有新版本，有就在最后提醒一句。", "去掉了表单上方的粘贴框和「复制链接」。", "自耦变的提示换成了更直白的说法。"] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "页面重新设计，粘贴铭牌就能填表",
      groups: [
        { kind: "new", items: ["把铭牌或招标里的一行参数贴进表单，就能自动填好。", "「复制链接」可以把当前选型发给同事。", "命令行可以用 --version 查看版本，拼错参数时会提示正确写法。"] },
        { kind: "fix", items: ["无载开关在清单里有型号时，不再误报「超出目录」。", "样本接线图里没有的档位码，都会带上提醒。", "铭牌里的全角符号现在能正确识别。"] },
        { kind: "imp", items: ["页面重新设计：表单排成一列，结果合成一张带负载条的卡，换了新的配色和图标。", "现在打印页面时，只打印结果卡。"] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "CLI 添加自动更新提醒功能",
      groups: [
        { kind: "new", items: ["命令行每天最多检查一次新版本，有新版本时提醒你，不会自动更新。"] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "改了参数，型号马上跟着变",
      groups: [
        { kind: "imp", items: ["改了参数，型号马上更新，不用再点「选型」。", "结果卡把工况和型号的额定值并排列出，并显示用了几成。", "手机上，当前型号固定在屏幕底部，可以直接复制。"] },
        { kind: "fix", items: ["命令行里粗细调和正反调的工作位置数，不再被 ±8 覆盖。", "自耦变按电流选型时，开关默认在串联绕组中压端。"] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "页面重新设计，按变压器种类和开关位置选型",
      groups: [
        { kind: "new", items: ["可以选择变压器种类（双绕组或自耦变）和开关位置（中性点、线端、串联绕组中压端、中压出线），电流、级电压和对地绝缘按位置计算。"] },
        {
          kind: "fix",
          items: [
            "自耦变按高压系统的绝缘选型，只给组合式开关，不再出现复合式型号。",
            "中性点绝缘没给时按 Um 72.5 选，并标「待 OS 核对」；35 kV 级中性点同样提示。",
          ],
        },
        { kind: "imp", items: ["页面重新设计：表单和结果并排，结果区实时显示电流、级电压、对地绝缘和开关位置；手机端单独排版。"] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "页面重新设计，结果卡提醒哪些要工程确认",
      groups: [
        { kind: "fix", items: ["绝缘超出所有选择器等级时，不再给出 DE 型号，而是提示联系工程。", "调节比例和安全系数可以输入小数。", "去掉了「不限」连接方式，免得级电压被少算。"] },
        { kind: "imp", items: ["页面重新设计：结果放在左侧的大面板，表单在右侧。", "结果卡会标出要工程确认的情况，比如没给级电压或超出额定电流。"] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "新增双断口真空 SDZV",
      groups: [
        {
          kind: "new",
          items: [
            "新增双断口真空系列 SDZV，级电压最高 6000 V、级容量约为 SHZV 的 1.5 倍。",
          ],
        },
        {
          kind: "fix",
          items: [
            "油灭弧、真空灭弧都成为硬约束：选油后结果不再出现真空型号；箱外真空盖不住工况时直接提示「超出样本」，不再改用油浸电抗式开关。",
          ],
        },
        {
          kind: "imp",
          items: ["选型助手教程页改成「装、发、拿型号」三步引导。"],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "助手技能独立成库",
      groups: [
        {
          kind: "imp",
          items: ["选型助手技能移到单独的仓库维护，教程页直接指向它，以后更新更快。"],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "无载触头数与安全系数修正",
      groups: [
        {
          kind: "fix",
          items: [
            "无载开关指定了触头数时，不再被错算成 17 个工位。",
            "命令行的安全系数默认值改为 ×1.0，和网页版一致。",
            "选型理由里的电流数值取整显示，不再出现一长串小数。",
          ],
        },
        {
          kind: "imp",
          items: ["助手列出的假定更完整，相数等参数也会一并说明。"],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "每次运行都列出默认值",
      groups: [
        {
          kind: "new",
          items: [
            "助手和命令行会主动告诉你：哪些参数没填、这次用了哪些默认值。",
            "助手在两个技能市场上架：WorkBuddy SkillHub 和 skillhub.cn。",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "助手带上图标",
      groups: [
        {
          kind: "imp",
          items: ["助手带上图标，在 WorkBuddy 技能市场里一眼能认出来。"],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "助手说明书重写",
      groups: [
        {
          kind: "imp",
          items: ["助手说明文档改写：上半部分给人看，下半部分给 AI 看。"],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "助手能读更多参数",
      groups: [
        {
          kind: "imp",
          items: [
            "助手能听懂更多参数了：级电压、安装方式（箱内、箱外、干式）、灭弧方式（油或真空）和相数。",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "命令行和选型助手上线",
      groups: [
        {
          kind: "new",
          items: [
            "命令行工具 oltc 发布，和网页版共用同一套选型引擎。",
            "「选型助手」上线：把变压器参数发给 AI 助手，就能拿回型号。",
            "只填变压器容量也能选型，工具会自动推算最大通过电流。",
            "无载开关可按样本册选择接线方式：II 正反调、IV 线性调、V 单桥跨接、VI Y-D 转换、VII 双桥跨接、VIII 串并联。",
            "结果卡会标明开关结构：复合式、组合式、笼式或鼓式。",
          ],
        },
        {
          kind: "fix",
          items: [
            "不会再选出样本册或型号表里不存在的型号，比如三相角接的 CM2。",
            "组合式三相有载开关只用于中性点；角接或线端工况会自动改用三台单相。",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "油或真空可选，一键预设",
      groups: [
        {
          kind: "new",
          items: [
            "灭弧方式可以选择了：油或真空。",
            "新增 66、110、220 kV 三个预设，点一下即可填好典型工况。",
          ],
        },
        {
          kind: "imp",
          items: ["表单与结果左右同高，宽屏无需滚动即可点击选型。"],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "第一版上线",
      groups: [
        {
          kind: "new",
          items: ["首次发布：输入变压器参数，即可选出样本册中真实存在的开关型号。"],
        },
      ],
    },
  ],
  en: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "Types rechecked against the brochures: off-circuit units, cages, withstands; CV and SV steps",
      groups: [
        { kind: "imp", items: [
          "Badge names what is missing — With no earth withstand given for an autotransformer tap, it reads “Confirm insulation to earth” and opens the field.",
          "Short circuit — Give the AI plugin the current through the switch to check it.",
          "Always current — The AI plugin reads the latest guide; old copies are flagged.",
          "Data books that disagree — where the Chinese and English limits differ, the type stays and the note names what to confirm with the factory (CM2, CZ, SHZV, drum types).",
          "More drum types — less common ones now appear, with a note to ask the maker.",
          "Special duties — if a tender line names a furnace, rectifier, cold site or ester oil, the AI plugin says what to add; a furnace can be sized on its real maximum current.",
        ] },
        { kind: "fix", items: [
          "Lost entries — insulation, grade, factor and step voltage survive a switch.",
          "CV and SV step voltage too high — The limit is 1320 V at ±10 steps and 1200 V at ±11, not 1400 V; the same for 11 and 12 linear positions.",
          "Double-bridging cage too small — 6 to 11 positions used to get cage B, which only the 2013 book allows. They now get D or E.",
          "CMD grade D withstand too high — impulse across the tap winding was allowed up to 490 kV; it is now 460 kV, the lower of the two books.",
          "Duty exactly at the limit — a step voltage or step capacity that just fits was read as too high on the page, which gave the next larger type. It now gives the one that fits.",
          "#182 Wrong off-circuit phase count — Single-phase jobs now get single-phase units, and WLG is no longer offered in threes.",
          "#188 Wrong cage withstands — VII, VIII and some B cages now follow the brochure. Near the limit a type could fall short.",
          "HWDK — Now shown as vacuum, not oil, and no longer offered for on-tank oil.",
          "#190 Wrong reason for no type — The current limit named was too low, and an earth withstand over the limit was put down to Um. The real limit is now given.",
          "#183 WSG above its rated current — The limit is now 1000 A.",
          "#187 Special contacts as standard — You are now asked to check the diagram.",
          "#184 Drum leads swapped — It now says when no type has the leads you set.",
          "#171 Types without a cage size — The missing letters are back in the list.",
          "#193 Three-phase HWDK — the type now carries Y or D, as on the brochure.",
          "#192 CMD 1200 A — no brochure rating, so it now asks for factory confirmation.",
          "#197 Too few positions — a type check now gives the number needed and the limit.",
          "False update error — Updating with only Claude Code desktop now works.",
          "Switched type lost — the AI assistant now reads the type you switched to.",
          "DSH panel could fail during an update — it now works until you restart.",
          "Insulation sketch — Coarse/fine and single-phase OCTC redrawn per brochure.",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "Two animated themes; many selection fixes and improvements; the web page rebuilt with affectUI and smoother to use",
      groups: [
        { kind: "new", items: [
          "Shallow and deep sea themes — sharks, jellyfish and a diver made of characters swim behind the page. Pick one from the theme menu at top right.",
          "From current back to MVA — enter rated or lowest-tap current, then switch to MVA and it converts for the same duty.",
          "One unit's MVA for single-phase — no ×3 needed; pick delta for V/v.",
          "What to change when nothing fits — by how much, and one change that works.",
        ] },
        { kind: "imp", items: [
          "Same order as the nameplate — three groups: transformer, insulation, duty. Fill it from the top down; the values you set read darker than the defaults.",
          "Customer withstands, one by one — enter them beside a winding sketch; Um, selector grade and off-circuit cage size can be picked directly too.",
          "Rated current is still ×1.2 — with a caution if the lowest tap needs more.",
          "Language and theme in DeepSeek Harness — change both while selecting.",
          "Order forms: ticked values only — AI assistants ask if a tick is unclear.",
          "Clearer answers from AI assistants — the type and why it fits, then what was assumed, what would change it and which data are still missing.",
          "Tested on unusual duties — values right at the limit, rare wirings and single-phase banks: 87 runs on the page. [See the test record](https://github.com/erict16/oltc-selector/issues/179).",
        ] },
        { kind: "fix", items: [
          "SV and HWDK ratings too high — lowered to the brochure, and SHZVG, which was too low, is raised. Please recheck earlier results.",
          "#165 Wrong WSG types — the contact code for wiring IV and V, and 6×5 offered for 6 positions, are corrected; please recheck types already used.",
          "#167 CVT 200 A offered single-phase — now three-phase only, with a prompt to confirm the rating with the factory.",
          "#168 CZ 600 A offered out of range — it went up to 72.5 kV and 17 positions; now 40.5 kV and 9, with a prompt to confirm the rating.",
          "#172 Page and AI gave different types — without a step voltage, the page opened from the chat changed the type; now they agree and the page asks for it.",
          "#175 Dry types with reversing — the CVT and CZ brochures give linear regulation only, so dry now starts linear; ask the factory before using another.",
          "#178 Wrong Y-D and series-parallel count — these off-circuit types have 2 positions but were offered for 5; please recheck types already used.",
          "Wrong switch for single-phase units — AI assistants now get one switch for each transformer, with a reminder that a bank needs three.",
          "#181 No type in DeepSeek Harness — selection works again; values that cannot be read stop with a request to send them again.",
          "#158 Class too low from one withstand — LI or AC alone no longer lowers the automatic class; if the Um you picked fails a test, Auto takes over.",
          "Off-circuit cage was changed — the contact you specify is now kept, with a prompt to check the opening when the cage differs.",
          "On-load steps kept off circuit — now starts at the usual ±2 × 2.5 %.",
          "No off-circuit type at high current — a 10 kV winding with ±3 steps or more now gets a 72.5 kV cage type, with a note.",
          "#170 No type and no reason — now names voltage, steps or current.",
          "False tap-range warning — uses the steps you picked; ±6 × 4 % passes.",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "AI selection plugin tested on 150 special cases",
      groups: [
        { kind: "imp", items: [
          "AI selection plugin — 150 cases covered type selection and review, including withstands, tap location, construction and off-circuit cage size. [Selection test results](https://github.com/erict16/oltc-selector/issues/157).",
          "Mobile — Scroll more smoothly and return to the very top with one tap.",
        ] },
        { kind: "fix", items: [
          "Tap location and current — Confirm ambiguous neutral-side taps. For a neutral-end autotransformer with a loaded tertiary, ask for the maximum through-current.",
          "Adjacent taps — Check a1 for SHZVG, CVT 160 A and CZ 500 A. Flag withstands that do not apply to the winding arrangement.",
          "Insulation — Explain voltage increases, distinguish internal withstand from selector grade and stop on a system voltage conflict.",
          "Existing types — Check compound versus combined construction, off-circuit withstands and positions. Keep the specified cage diameter.",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "Regrouped selector inputs: separate capacity/current and tapping",
      groups: [
        { kind: "imp", items: [
          "Separate current and tapping — Former Duty inputs now split into Capacity / Current and Tapping, keeping the current safety factor right with capacity and current.",
          "Tapping order and phases — Step size now follows ± steps with mid-positions placed last, and Phases moves under Tap changer alongside on-load / off-circuit.",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "Cleaner insulation inputs, web data checks, and page craft",
      groups: [
        { kind: "new", items: [
          "Direct earth withstand — On the page, Insulation level now accepts earth LI / AC alongside winding withstands—no more manual Um lookup.",
          "Switch Um as a floor — On the page, Switch Um now lives in the Switch card; higher transformer withstands raise it automatically.",
          "Upfront web data checks — The selection engine's input sanity checks now run on the web page too, flagging swapped LI / AC, a1 above a, or unusual ratios right on the result card.",
          "Interactive type highlight — On the page, hovering any part of the type string or its breakdown cells lights up the matching piece together.",
          "Across-tap (a) on the card — On the page, the result card now shows across-tap LI and AC (a) and updates live as the selector grade changes.",
          "Reset to defaults with confirmation — On the page, clicking the top-left title resets inputs to defaults, asking for confirmation when edited so you never wipe a tender by mistake.",
        ] },
        { kind: "imp", items: [
          "a1 checks & verified priority — The selection engine now checks adjacent-tap (a1) withstand and always ranks series with verified catalogue data ahead of unverified ones.",
          "Smoother page interactions — On the page, the wiring diagram transitions smoothly without shifting across languages, and clicking Use scrolls back to the top.",
          "Plugin update commands — Added per-host CLI update commands to the AI plugin instructions so your assistant can give you the exact upgrade command without digging through docs.",
        ] },
        { kind: "fix", items: [
          "Engine & motion fixes — The selection engine now pauses with comparison scenarios for ambiguous two-winding 'neutral side' specs and stops repeating single-phase ×3 warnings; on the page, the type roll settles cleanly.",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "Sharper autotransformer prompts, data checks, and bug fixes",
      groups: [
        { kind: "new", items: [
          "The AI Agent Plugin flags bad input data such as swapped AC/LI or 3× MVA.",
        ] },
        { kind: "imp", items: [
          "Autotransformer Um prompts show only below HV class and clear once chosen.",
          "Added 10–22 and 275–500 kV, 25 MVA, 350 A, and 3-phase bank MVA on 1-phase.",
          "Working opens by default on wide screens and stays folded on narrow panels.",
        ] },
        { kind: "fix", items: [
          "Fixed unilateral taps, OCTC neutral BIL, and consecutive AI plugin runs.",
          "The AI Agent Plugin and panel sync positions, naming, and dark theme colors.",
          "Fixed number edits, withstand collapse, print layout, and diagram jump.",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "Rewritten multi-language copy and selection logic fixes",
      groups: [
        { kind: "imp", items: [
          "Rewrote cautions, errors, and disclaimers in English and four languages.",
          "Labeled Y and D in the type breakdown as Star-point and Phase-insulated.",
        ] },
        { kind: "fix", items: [
          "Two-winding duties now derive Um directly from stated earth withstands.",
          "Mid-winding marks Um as assumed and lists alternate Um classes in MCP.",
          "Added 1- and 2-phase capacity cautions and filled in missing translations.",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "Larger diagram, refined colors, and withstand fixes",
      groups: [
        { kind: "imp", items: [
          "The wiring diagram scales up cleanly beside the loads on medium screens.",
          "Load bars use a softer cobalt, and the changelog chart restores sky blue.",
          "Tightened top spacing, kept only Use on alternatives, centered the footer.",
        ] },
        { kind: "fix", items: [
          "Leaving coarse/fine clears c1 and c2 withstand so neither stays hidden.",
          "Two-phase units now check b and c2 withstand; single-phase clears them.",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "Fix stuck selector grade, mobile scroll stutter, and formula alignment",
      groups: [
        { kind: "fix", items: [
          "Switching to compound, on-tank, dry, or reactor clears the selector grade.",
          "Scrolling on phones skips full-page redraws, so pages glide smoothly.",
          "Fractions, equals signs, and results now share one baseline on Safari.",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "Shorter AI plugin replies and a new demo",
      groups: [
        { kind: "imp", items: [
          "AI plugin replies drop the web link; view the working on the panel or web.",
          "The new AI plugin demo uses Antigravity instead of DeepSeek Harness and shows how each result is calculated.",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "Sharper autotransformer selection and a calmer page",
      groups: [
        { kind: "new", items: [
          "An autotransformer tapped in the MV line now has “Regulated voltage”: with HV, the current is the same on every tap and the step is taken at the top tap.",
        ] },
        { kind: "imp", items: [
          "A stated earth withstand on an autotransformer now sets its Um, instead of 170 kV every time.",
          "Neutral taps of 330 kV class and above, autotransformers included, get one selector grade higher up to Um 170 kV.",
          "The page uses one grey and one blue; dark mode has new surfaces, text and accent colors.",
          "With the AI Agent Plugin, single-phase banks, HV line-end taps and US reduced capacity are entered correctly.",
          "Each type in Other options has a “Use” button that switches to it.",
        ] },
        { kind: "fix", items: [
          "The tie-in resistor note now asks for the winding layout and capacitances.",
          "Option lists now open directly on the current value without jumping.",
          "Autotransformers entered by current now open the same type on the page as in the AI Agent Plugin’s answer.",
          "A stated IEC Um such as 123 kV is compared by its class and no longer reported as too low.",
          "In Chinese chats, the AI Agent Plugin lists the missing data in Chinese.",
          "48 autotransformer duties written as real inquiries, stress-tested the selector; every current and step voltage matches the hand calculation.",
          "An autotransformer with a stated earth withstand no longer loses the tie-in resistor note above 110 kV.",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "See how each result is calculated",
      groups: [
        { kind: "new", items: ["Open “How it is calculated” to see how the currents, step voltage and step capacity are worked out and checked against the tap changer’s ratings."] },
        { kind: "imp", items: [
          "The AI Agent Plugin now installs with one command and links to the page with the full working.",
          "The address stays short, and a refresh keeps what you have filled in.",
          "For a delta regulating winding, neutral is no longer offered as a position.",
          "On phones, options open the same way as on a computer and are easier to tap.",
          "When the type changes, only the values that change move, and they move smoothly.",
          "The wiring sketch draws the regulating winding and tap leads at one weight.",
          "On the plugin page, only the link text changes color when you point at it.",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "AI Agent Plugin writes out the full working in LaTeX",
      groups: [
        { kind: "new", items: ["AI Agent Plugin answers now write out rated current, lowest-tap current, step voltage and step capacity as LaTeX formulas, then check each against the type's ratings.", "Autotransformer, switch at the series winding's MV end: choose HV or MV regulation."] },
        { kind: "imp", items: ["Each caution is shorter and fits on one line in every language, so the list looks tidier.", "Sketch labels share one font weight, so Latin and Chinese text match."] },
        { kind: "fix", items: ["The mid-winding sketch no longer shows the regulating winding shorted."] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "Selector grade back, 60 autotransformer duties tested",
      groups: [{ kind: "new", items: ["The Claude Code sidebar is in testing: after the AI selection plugin picks a type, the selector page opens beside the chat with that result.", "New tag More data needed: it shows when missing data could change the type, such as earth insulation on an autotransformer.", "The selector grade option is back: pick grade B, C, D or DE, or leave it on Auto.", "New a1 withstand (between the selected and preselected taps), checked against each series' brochure.", "Tap position now offers the middle of the winding, with line-end current and step voltage.", "When an autotransformer line gives no tap point, the AI selection plugin lists each one's current and step voltage for you to confirm."] }, { kind: "imp", items: ["With no selector grade picked, Um 170 kV now defaults to grade C (was D).", "At an autotransformer's series winding MV end with no earth insulation given, the MV class is taken, at least 170 kV.", "Every value filled in automatically gets its own caution, such as the grade taken from Um.", "When the OS current or step voltage is far off the calculation, you check it before a type is given.", "Change-over selector withstand c1 and c2 is asked only for coarse / fine regulation.", "Autotransformers of 35 kV and below can take a compound OLTC."] }, { kind: "fix", items: ["Tested the selection program on 30 autotransformer duties, and fixed 5 problems such as unread single-phase lines ([view test results](https://github.com/erict16/oltc-selector/issues/143)).", "Tested the AI selection plugin on 30 unusual autotransformer duties asked in users' own words (single-phase 500 kV, US ±16 steps, 765 kV…): all right ([view test results](https://github.com/erict16/oltc-selector/issues/144)).", "A range with plus steps only (230+16×0.625%) is now read."] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "Latest Chinese brochure for VII OCTC and UI polish",
      groups: [
        { kind: "imp", items: ["Double-bridging OCTC selection now follows the 2024 Chinese B-cage table, with middle-position order and UI refinements."] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "390-case boundary fixes and standalone CLI retirement",
      groups: [
        { kind: "imp", items: ["The standalone CLI has been retired; use the web selector or the AI Agent Plugin instead.", "Listed three-phase 3000 A cage OCTC types are now supported."] },
        { kind: "fix", items: ["Verified 390 duties and 451 catalogue keys to fix boundary selection and type lookup gaps ([view test results](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)).", "Current slightly above a rating now steps up (350.01 A no longer picks 350 A) with cleaner current formatting in reasons, alongside strict limits on step voltage, capacity and insulation.", "Cage OCTC selection now checks actual operating positions, so 18-position duties no longer pick a 17-position switch.", "The AI Agent Plugin recognises listed WDL types, rejects invalid tap codes including dry-type and reactor models, and keeps line-end and asymmetric ranges such as +4/−12 in the panel."] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "Responsive layouts for the website and plugin",
      groups: [{ kind: "imp", items: ["The website and plugin adapt to the available width, with consistent mobile form text and spacing and smoother menu and scrollbar transitions."] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "Minor UI tweaks and smoother wide-screen scrolling",
      groups: [
        {
          kind: "imp",
          items: [
            "On wide screens, hovering or scrolling either column reveals a slim scrollbar that fades away once scrolling stops.",
            "The AI plugin page is tidier: General MCP sits alongside the main agent plugins, manual install opens and closes smoothly, and special-duty examples keep their watermarked style.",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "Full-family insulation checks and independent desktop columns",
      groups: [
        {
          kind: "imp",
          items: [
            "More usual values, and Custom is always in view; only changed parts of a new type glide smoothly.",
            "On wide screens, inputs and results scroll independently without pulling each other.",
            "Internal and earth insulation checks now cover every family from its own brochure (compound, dry-type, on-tank, reactor, and off-circuit); off-circuit switches match cage diameter to positions and upgrade to D insulation when phase-to-phase stress requires it.",
          ],
        },
        {
          kind: "fix",
          items: [
            "On iPhone, tapping an option no longer zooms in, and clicking blank space beside a field closes open options cleanly.",
            "Tested 20 tricky duties with Codex on ChatGPT Astra 6.3 Medium and fixed dry-type position counts, direct earth-withstand inputs for the AI plugin, and error wording for non-grade families ([full test report](https://github.com/erict16/oltc-selector/issues/135)).",
            "AI-filled panels no longer leave dropdowns blank on unusual ± steps (such as ±2 on dry-type), large step counts, or non-GB Um classes, carry stated earth withstand values, and no longer scroll past the footer into a blank band with a second scrollbar.",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "Launched the new AI plugin page: install with one copied prompt",
      groups: [
        { kind: "imp", items: ["On the AI plugin page, choose your AI agent, copy the installation prompt into the chat and confirm to install. Manual commands and the DeepSeek Harness offline package are there too.", "Scroll down for the selection demo: copy any example prompt and see which type it selects and why.", "Step size (the voltage change per tap) can be picked from the usual values or typed in.", "The selector responds faster when you change values or scroll."] },
        { kind: "fix", items: ["Insulation to earth no longer shows blank for an unusual value.", "When the AI plugin gives only Um 24 kV, the web page shows the same result as the chat."] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "The plugin now supports four AI agents",
      groups: [
        { kind: "new", items: ["The plugin now supports four AI agents, Claude Code, Codex, WorkBuddy and Antigravity. Once installed, you can select right in the chat; the DSH plugin page shows how to install them."] },
        { kind: "imp", items: ["Tested 20+ special-duty selection cases with the DSH plugin, and tested using the plugin in other languages.", "Shunt reactors selected with the AI plugin now get more accurate results.", "Changed the DSH plugin page: added the special-case examples.", "Changed how the DSH plugin shows a new type: the old one fades out and the new one fades in, instead of switching at once."] },
        { kind: "fix", items: ["Fixed the DSH plugin not running on DeepSeek Harness 0.3."] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "Launched a dark theme, and tested 30+ special-duty selection cases with the DSH plugin",
      groups: [
        { kind: "new", items: ["Launched dark mode: follow the system, light or dark. The selector panel in the DSH plugin follows DeepSeek Harness's light or dark."] },
        { kind: "imp", items: ["Changed many details of the selection after running a large set of real cases through the DeepSeek Harness plugin, including dry-type transformers, shunt reactors and autotransformers tapped at the MV line.", "Changed the result layout on phones and in the plugin: tighter, so the type, the loads and the positions fit on one screen.", "Redesigned the MCP and DSH plugin pages, with special-case examples and three privacy points."] },
        { kind: "fix", items: ["Fixed the position count of the dry-type tap changer (CVT): ±2 is 0905 (it gave 0907), and no type above nine positions is given.", "Fixed the position count shown for an off-circuit ±N (±2 is 5 positions).", "Fixed the AI sizing a shunt reactor as if it were a transformer; it now picks the HWDK reactor tap changer.", "Fixed some phone problems: the type at the bottom sometimes did not show, and some display problems on iPhone."] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "Stronger phone, DSH plugin and MCP layout",
      groups: [
        { kind: "new", items: ["Added Size on: when sizing by current, choose whether you enter the rated or the lowest-tap current."] },
        { kind: "imp", items: ["Changed the phone and DSH plugin layout: the result comes first, and while you scroll the bottom bar keeps the type, ready to copy.", "Changed how you pick Input (by capacity or by current): it is now a dropdown.", "Changed the breakdown under the type: the selector grade of a combined type (the B in 72.5B) is listed on its own.", "Changed the note for reversing or coarse-fine regulation above 110 kV: check with an engineer whether a tie-in resistor is needed.", "Changed type names in the MCP: Chinese chats give the domestic name first, English chats the export name, as on the web page."] },
        { kind: "fix", items: ["Fixed the capacity number and its unit MVA overlapping when you open a shared link."] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "Changed how capacity and current are entered",
      groups: [
        { kind: "imp", items: ["Changed how the transformer capacity and current are entered: type the number, or pick a usual value."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Small changes",
      groups: [
        { kind: "imp", items: ["Changed a few details of the result and made the MCP easier to install."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Added sizing on the rated current",
      groups: [
        { kind: "new", items: ["Added the Size on option: size the switch on the lowest-tap current or on the rated current."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Changed the DeepSeek plugin: the selector follows the chat",
      groups: [
        { kind: "imp", items: ["Changed the DeepSeek plugin: while you talk to the AI the selector opens by itself and follows each type the AI picks."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Launched the DeepSeek Harness plugin",
      groups: [
        { kind: "new", items: ["Launched the DeepSeek Harness plugin: once the AI has picked a type, open the selector beside the chat, change the data, and send it back for the AI to pick again. Works offline, no prices."] },
        { kind: "imp", items: ["Changed the command line and the MCP to give domestic type names by default; ask the AI when you need export names.", "Redesigned the MCP page: paste one config into Claude Code, WorkBuddy or Codex and it works.", "Added Winding insulation, where you enter the insulation level of the tapped winding; the switch insulation follows it.", "Removed the hand-picked selector grade (B, C, D or DE); it now follows Um or the winding insulation."] },
        { kind: "fix", items: ["Changed the notes: anything the program chose for you says it was chosen automatically, one line each."] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "An MCP interface for your intranet",
      groups: [
        { kind: "new", items: ["New MCP interface: AI assistants on your intranet can run the selection directly. No internet, no prices, the same results as the web page.", "New MCP page: how to download it, run it on a server and connect your AI assistant. One file, or a Docker image."] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "A new look for the CLI page",
      groups: [
        { kind: "imp", items: ["The CLI page is redesigned: three steps (send one line to your AI assistant, send the data, get the type), more selection cases, and command examples, flags and install in tabs."] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "Autotransformers can be tapped at the neutral end",
      groups: [
        { kind: "new", items: ["Autotransformer tap position: new “Neutral”. It gives one three-phase star-point switch, with insulation to earth on the neutral class. The current is the common-winding current; current and step voltage are taken at the worst tap.", "New field “Regulated voltage” (HV or MV), shown only for an autotransformer tapped at the neutral. A tender line that says “OLTC at neutral end” is read on its own.", "CLI: --kind auto --tap neutral, and a new flag --regulates hv|mv."] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "Selector grade worked out from your withstand values",
      groups: [
        { kind: "new", items: ["Selector insulation grade: enter the LI and AC withstand for a, b, c1 and c2, and the page works out B, C, D or DE. You can still pick the grade yourself.", "CLI: new flags --b-li, --b-ac, --c1-li, --c1-ac, --c2-li, --c2-ac and --grade."] },
        { kind: "imp", items: ["On a phone, the LI and AC boxes sit side by side on one row.", "A picked grade keeps the selection to types that carry a grade letter; if none fits, the error says to set the grade back to Auto."] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "Better menus, result card and help pages",
      groups: [
        { kind: "imp", items: ["Menus open right under their control and long lists scroll; the result card has a green Ample margin badge and blue load bars; the CLI page has a step-by-step guide, and the release notes show the commits of each day.", "Tap-changer positions and terms use the standard names in all six languages; an autotransformer shows fewer cautions."] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "Shorter, easier CLI output",
      groups: [
        { kind: "imp", items: ["The CLI gives shorter results and lists only the assumptions that could change the type.", "On a Chinese run, CLI errors show Chinese first, then English."] },
        { kind: "fix", items: ["The CLI reads a lower-case vector group, such as ynd11.", "A line that says only off-circuit now picks an off-circuit switch.", "The CLI now stops with an error when --conn is given with a capacity, instead of quietly getting the current wrong."] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "A cleaner result card",
      groups: [
        { kind: "imp", items: ["The result card is as tall as the form, so both end level.", "The earth-insulation bar that always read near 100% is gone.", "The CLI no longer has the --market flag. Give the insulation to earth with --earth-um."] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "Wrong settings now get a clear error",
      groups: [
        { kind: "fix", items: ["The CLI stops with an error when settings contradict each other, such as oil and vacuum together."] },
        { kind: "imp", items: ["The header now shows the version and links to the CLI and the release notes.", "The earth withstand levels are shown under Um."] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "Faster update notices, a simpler form",
      groups: [
        { kind: "imp", items: ["Each CLI run checks for a new version and adds a one-line note when there is one.", "The paste box and Copy link above the form are gone.", "The autotransformer notes use plainer words."] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "Redesigned page, and paste a nameplate to fill the form",
      groups: [
        { kind: "new", items: ["Paste a nameplate or tender line into the form and it fills itself in.", "Copy link sends your current selection to a colleague.", "The CLI has --version, and it suggests the right flag when you mistype one."] },
        { kind: "fix", items: ["An off-circuit duty no longer reads out of catalogue when the list has a type for it.", "A tap code that is not in the brochure's diagrams always comes with a note.", "Full-width characters in a nameplate are now read correctly."] },
        { kind: "imp", items: ["Page redesigned: the form is one list, the result is one card with load bars, and the colours and icon are new.", "Printing gives only the result card."] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "The CLI tells you when an update is out",
      groups: [
        { kind: "new", items: ["The CLI checks for a new version at most once a day and tells you to update. It never updates itself."] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "The type follows your inputs at once",
      groups: [
        { kind: "imp", items: ["The type updates as soon as you change a value. There is no Select button any more.", "The result card shows the duty next to the type's rating, and how much of it is used.", "On phones the type stays at the bottom of the screen, ready to copy."] },
        { kind: "fix", items: ["In the CLI, a position count for coarse-fine or reversing is no longer replaced by ±8.", "An autotransformer sized from current now puts the tap changer at the series winding's MV end by default."] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "Redesigned page: pick by transformer kind and tap position",
      groups: [
        { kind: "new", items: ["Pick the transformer kind (two-winding or autotransformer) and where the tap changer sits (neutral, line end, series winding MV end, MV line); current, step voltage and insulation to earth follow from that."] },
        {
          kind: "fix",
          items: [
            "Autotransformers take the HV system's insulation and only combined tap changers; compound types no longer appear for them.",
            "An unstated neutral insulation is sized at Um 72.5 and marked Check OS; a 35 kV-class neutral is marked the same way.",
          ],
        },
        { kind: "imp", items: ["Redesigned page: form and result side by side, with current, step voltage, insulation to earth and tap position shown live; a separate phone layout."] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "Redesigned page: the result card says what engineering must check",
      groups: [
        { kind: "fix", items: ["When the insulation is above every selector grade, the page asks you to contact engineering instead of giving a DE type.", "Step percent and safety factor accept decimals.", "The Any connection is gone, so step voltage is not counted too low."] },
        { kind: "imp", items: ["Page redesigned: the result sits in a large panel on the left, the form on the right.", "The result card marks what engineering must confirm, such as a missing step voltage or a duty above the rating."] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "New: SDZV dual-break vacuum",
      groups: [
        {
          kind: "new",
          items: [
            "The dual-break vacuum family SDZV is available, with step voltage up to 6000 V and about 1.5 times the step capacity of SHZV.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Oil and vacuum switching are both hard limits now: choosing oil keeps vacuum types out of the result, and when an on-tank vacuum duty exceeds every vacuum type, the tool says out of catalogue instead of substituting an oil reactor type.",
          ],
        },
        {
          kind: "imp",
          items: ["The assistant guide is now a three-step walkthrough: install, send, get the type."],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "The assistant skill gets its own repository",
      groups: [
        {
          kind: "imp",
          items: [
            "The assistant skill moved to its own repository and the tutorial page points straight at it, so updates ship faster.",
          ],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "Fixes for contact count and safety factor",
      groups: [
        {
          kind: "fix",
          items: [
            "An off-circuit switch with a given contact count is no longer misread as 17 positions.",
            "The command-line safety factor now defaults to ×1.0, matching the web app.",
            "Duty currents in the reason strings are rounded, with no long decimals.",
          ],
        },
        {
          kind: "imp",
          items: ["The assistant relays a fuller list of assumptions, including the phase count."],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "Every run lists the defaults it used",
      groups: [
        {
          kind: "new",
          items: [
            "The assistant and the CLI tell you which inputs you left out and which defaults were used, after every run.",
            "The assistant is published on both skill marketplaces: WorkBuddy SkillHub and skillhub.cn.",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "The assistant gets its icon",
      groups: [
        {
          kind: "imp",
          items: [
            "The assistant ships with its icon, so it is easy to recognise in the WorkBuddy skill marketplace.",
          ],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "A rewritten assistant manual",
      groups: [
        {
          kind: "imp",
          items: ["The assistant manual was rewritten: the top half for people, the bottom half for the AI."],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "The assistant reads more inputs",
      groups: [
        {
          kind: "imp",
          items: [
            "The assistant understands more inputs: step voltage, mounting (in-tank, on-tank, dry), switching medium (oil or vacuum), and phase count.",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "The CLI and the AI assistant launch",
      groups: [
        {
          kind: "new",
          items: [
            "The oltc command-line tool is published, sharing the same selection engine as the web app.",
            "The Selection assistant launches: send the transformer data to an AI assistant and get the type back.",
            "You can select with just the transformer capacity — the tool derives the maximum through-current.",
            "Off-circuit switches offer the brochure wiring schemes: II reversing, IV linear, V single bridge, VI Y-D, VII double bridge, VIII series-parallel.",
            "The result card names the construction: compound, combined, cage, or drum.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Types that are not in the brochure or the type list no longer appear, for example three-phase delta CM2.",
            "Combined three-phase on-load switches are star-point only; delta or line-end duties switch to three single-phase units.",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "Oil or vacuum, and one-click presets",
      groups: [
        {
          kind: "new",
          items: [
            "The interrupter is a choice: oil or vacuum.",
            "Presets for 66, 110, and 220 kV fill a typical duty in one click.",
          ],
        },
        {
          kind: "imp",
          items: ["Form and result sit side by side at the same height, so wide screens need no scrolling to hit Select."],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "First release",
      groups: [
        {
          kind: "new",
          items: ["First release: enter the transformer data and get a type that exists in the catalogue."],
        },
      ],
    },
  ],
  vi: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "Rà lại kiểu theo tài liệu: số bộ, cỡ lồng, cách điện loại không điện; điện áp nấc CV, SV",
      groups: [
        { kind: "imp", items: [
          "Nhắc đúng số liệu còn thiếu — Khi máy biến áp tự ngẫu chưa có cách điện với đất, lời nhắc ghi “Cần xác nhận cách điện với đất” và mở ô nhập.",
          "Ngắn mạch — Cho plugin AI dòng ngắn mạch qua bộ chuyển nấc để kiểm tra.",
          "Hướng dẫn luôn mới — Plugin AI đọc bản mới nhất, bản cũ được nhắc một lần.",
          "Hai bản tài liệu khác nhau — khi giới hạn bản tiếng Trung và tiếng Anh khác nhau, mã vẫn được đưa ra kèm mục cần hỏi nhà máy (CM2, CZ, SHZV, kiểu trống).",
          "Thêm mã kiểu trống — nay có cả loại ít gặp, kèm lời nhắc hỏi nhà máy.",
          "Chế độ đặc biệt — nếu dòng mời thầu ghi lò điện, chỉnh lưu, nơi lạnh hoặc dầu ester, plugin AI nói cần bổ sung gì; máy lò điện có thể chọn theo dòng lớn nhất thực tế.",
        ] },
        { kind: "fix", items: [
          "Mất dữ liệu đã nhập — cách điện, cấp, hệ số, điện áp cấp nay được giữ.",
          "Điện áp nấc của CV và SV quá cao — Giới hạn là 1320 V với ±10 nấc, 1200 V với ±11, không phải 1400 V; tuyến tính 11, 12 vị trí cũng vậy.",
          "Lồng nối cầu kép quá nhỏ — 6 đến 11 nấc trước đây nhận lồng B, chỉ bản 2013 cho phép. Nay dùng lồng D hoặc E.",
          "Cấp D của CMD quá cao — xung sét qua cuộn điều chỉnh trước đây cho phép tới 490 kV, nay là 460 kV theo bản thấp hơn.",
          "Đúng bằng giới hạn — điện áp nấc hoặc công suất nấc vừa đủ từng bị trang web coi là vượt và chọn cỡ lớn hơn; nay đưa ra đúng mã vừa đủ.",
          "#182 Sai số pha loại không điện — Máy một pha nay nhận bộ một pha. Mỗi WLG dùng cho hai pha nên không còn đề xuất ba bộ, và cách điện giữa các pha được kiểm tra.",
          "#188 Sai cách điện của lồng — Sơ đồ VII, VIII và một số lồng B đã theo đúng tài liệu. Trước đây gần giới hạn có thể chọn kiểu không đủ.",
          "HWDK — Nay ghi đúng là chân không, không còn bị chọn nhầm khi chọn dầu.",
          "#190 Nêu sai lý do không chọn được — Giới hạn dòng từng ghi quá thấp, còn cách điện với đất vượt mức của loại không điện bị báo thành Um. Nay ghi đúng giới hạn thực.",
          "#183 WSG vượt dòng định mức — Giới hạn nay là 1000 A và nối sao được giữ nguyên. Trên 800 A chỉ đề xuất khi bạn chọn kiểu tang.",
          "#187 Tiếp điểm đặc biệt bị coi là chuẩn — Chỉ tiếp điểm có trong tài liệu mới là chuẩn; loại đặc biệt sẽ nhắc kiểm tra sơ đồ.",
          "#184 Đầu dây tang bị đổi — Không có kiểu đúng đầu dây thì nay nói rõ.",
          "#171 Kiểu thiếu cỡ lồng — Danh mục đã bổ sung các chữ còn thiếu.",
          "#193 HWDK ba pha — mã nay ghi rõ Y hoặc D như trong tài liệu.",
          "#192 CMD 1200 A — tài liệu không có định mức, nay nhắc hỏi nhà máy.",
          "#197 Thiếu số vị trí — khi kiểm tra mã, nay ghi số cần và số tối đa.",
          "Báo lỗi cập nhật sai — Chỉ cài Claude Code bản máy tính nay cập nhật được.",
          "Mất kiểu đã đổi — trợ lý AI nay đọc đúng kiểu bạn vừa đổi sang.",
          "Bảng DSH có thể lỗi khi cập nhật — nay vẫn dùng được đến khi khởi động lại.",
          "Hình cách điện — Vẽ lại thô/tinh và OCTC một pha đúng theo catalogue.",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "Hai giao diện động; nhiều sửa lỗi và cải tiến khi chọn kiểu; trang web viết lại bằng affectUI, dễ dùng hơn",
      groups: [
        { kind: "new", items: [
          "Giao diện biển nông và biển sâu — cá mập, sứa và thợ lặn bằng ký tự bơi sau trang. Chọn trong mục giao diện ở góc trên bên phải.",
          "Đổi dòng điện về MVA — nhập dòng định mức hoặc dòng ở nấc thấp nhất rồi chọn MVA để tính lại công suất.",
          "Một pha: nhập công suất một máy — không cần nhân 3; V/v chọn tam giác.",
          "Cần đổi gì khi không có kiểu — ghi mức vượt và một thay đổi phù hợp.",
        ] },
        { kind: "imp", items: [
          "Cùng thứ tự với nhãn máy — ba nhóm: máy biến áp, cách điện, điều kiện vận hành. Cứ điền từ trên xuống; giá trị bạn đặt đậm hơn mặc định.",
          "Nhập từng mức chịu đựng của khách — điền cạnh sơ đồ cuộn dây; Um, cấp bộ chọn và cỡ lồng OCTC cũng chọn được trực tiếp.",
          "Dòng định mức vẫn ×1.2 — có cảnh báo khi nấc thấp nhất cần lớn hơn.",
          "Đổi ngôn ngữ, giao diện trong DSH — thực hiện ngay khi chọn mã.",
          "Phiếu đặt hàng: chỉ lấy ô đã đánh dấu — trợ lý AI sẽ hỏi nếu không rõ.",
          "Trợ lý AI trả lời dễ hiểu hơn — nêu mã và lý do, rồi các giả định, điều gì làm đổi mã và những dữ liệu còn thiếu.",
          "Thử với điều kiện ít gặp — trị số sát giới hạn, sơ đồ hiếm và tổ máy một pha: 87 lần trên trang. [Xem kết quả thử](https://github.com/erict16/oltc-selector/issues/179).",
        ] },
        { kind: "fix", items: [
          "Định mức SV và HWDK quá cao — đã hạ theo tài liệu, còn SHZVG quá thấp đã được nâng. Hãy kiểm tra lại kết quả cũ.",
          "#165 Sai mã WSG — mã tiếp điểm của sơ đồ IV, V và 6×5 chọn cho 6 vị trí đã được sửa theo tài liệu; hãy kiểm tra lại mã đã dùng.",
          "#167 CVT 200 A bị chọn loại một pha — nay chỉ đề xuất ba pha và nhắc xác nhận định mức với nhà máy.",
          "#168 CZ 600 A vượt phạm vi — trước đây chọn tới 72,5 kV và 17 vị trí; nay chỉ đến 40,5 kV và 9 vị trí, kèm nhắc xác nhận định mức.",
          "#172 Trang web và AI ra mã khác nhau — khi thiếu điện áp nấc, trang mở từ hội thoại từng đổi mã; nay hai bên giống nhau và trang sẽ hỏi giá trị này.",
          "#175 Kiểu khô dùng đảo cực — tài liệu CVT và CZ chỉ có điều chỉnh tuyến tính nên nay mặc định như vậy; muốn dùng kiểu khác hãy hỏi nhà máy.",
          "#178 Sai số vị trí Y-D, nối tiếp-song song — loại không điện này chỉ có 2 vị trí nhưng từng được chọn cho 5; hãy kiểm tra lại mã đã dùng.",
          "Chọn nhầm bộ ba pha cho máy một pha — khi dùng trợ lý AI, nay mỗi máy một bộ điều áp và có nhắc một tổ cần ba bộ.",
          "#181 DeepSeek Harness không ra mã — nay chọn được bình thường; khi thông số không đọc được, plugin dừng và đề nghị gửi lại.",
          "#158 Cấp thấp khi chỉ nhập một mức thử — LI hoặc AC riêng lẻ không còn làm giảm cấp tự động; Um đã chọn không đạt thì hệ thống tự chọn lại.",
          "Lồng OCTC bị đổi — nay giữ tiếp điểm đã chỉ định và nhắc kiểm tra lỗ mở nếu lồng khác.",
          "OCTC dùng số nấc của OLTC — nay bắt đầu từ ±2 × 2.5 % thông dụng.",
          "OCTC dòng lớn không có kiểu — cuộn dây 10 kV từ ±3 nấc trở lên nay chọn được kiểu lồng 72.5 kV kèm ghi chú.",
          "#170 Không có kiểu, không rõ lý do — nay ghi điện áp, số nấc hay dòng.",
          "Báo sai dải điều chỉnh — tính theo số nấc đã chọn, ±6 × 4 % không báo.",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "Thử nghiệm tiện ích AI với 150 trường hợp đặc biệt",
      groups: [
        { kind: "imp", items: [
          "Tiện ích chọn kiểu bằng AI — 150 trường hợp chọn và kiểm tra kiểu, gồm điện áp chịu đựng, vị trí nấc, kết cấu và đường kính lồng không tải. [Kết quả thử nghiệm](https://github.com/erict16/oltc-selector/issues/157).",
          "Điện thoại — Cuộn mượt hơn và chạm một lần để về đầu trang.",
        ] },
        { kind: "fix", items: [
          "Vị trí và dòng điện — Xác nhận vị trí phía trung tính. Khi điều chỉnh ở trung tính máy tự ngẫu có cuộn thứ ba mang tải, cần dòng điện qua lớn nhất.",
          "Giữa các nấc — Kiểm tra a1 cho SHZVG, CVT 160 A và CZ 500 A. Báo các mức chịu điện áp không áp dụng cho sơ đồ đấu dây.",
          "Cách điện — Nêu cấp điện áp tăng, phân biệt mức chịu điện áp nội bộ và cấp bộ chọn, dừng đề xuất khi điện áp không phù hợp.",
          "Kiểu đã chọn — Phân biệt kết cấu hỗn hợp và kết hợp. Kiểm tra điện áp chịu đựng, số vị trí và đường kính lồng đã chỉ định cho bộ chuyển nấc không tải.",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "Phân nhóm lại thông số chọn: tách công suất/dòng điện và phân nấc",
      groups: [
        { kind: "imp", items: [
          "Tách dòng điện và phân nấc — Nhóm Chế độ làm việc cũ được tách thành Công suất / Dòng điện và Phân nấc, đặt hệ số an toàn ngay dưới công suất và dòng điện.",
          "Thứ tự phân nấc và số pha — Bước % nay đứng ngay sau số cấp ±, vị trí giữa xuống cuối; mục Pha chuyển vào Bộ điều áp ngay cạnh chế độ có tải / không tải.",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "Tách mức cách điện, kiểm tra dữ liệu và tinh chỉnh trang web",
      groups: [
        { kind: "new", items: [
          "Nhập thẳng cách điện đất — Trên trang, mục Mức cách điện nay nhận trực tiếp LI / AC với đất cùng cuộn dây, không cần tự đổi cấp Um.",
          "Um làm ngưỡng dưới — Trên trang, Điện áp thiết bị (Um) chuyển sang mục Bộ chuyển nấc và tự nâng khi điện áp chịu đựng cao hơn.",
          "Tự bắt lỗi dữ liệu trên web — Bộ máy chọn kiểu nay đưa kiểm tra dữ liệu lên cả trang web, báo ngay trên thẻ kết quả khi đảo LI / AC, a1 vượt a hoặc tỷ số bất thường.",
          "Nổi bật mã kiểu khi di chuột — Trên trang, di chuột vào mã kiểu hoặc ô giải thích bên dưới sẽ làm nổi bật đồng bộ phần tương ứng.",
          "Hiển thị cách điện dọc cuộn (a) — Trên trang, thẻ kết quả nay hiển thị xung sét và tần số công nghiệp (a), tự cập nhật theo cấp bộ chọn.",
          "Đặt lại mặc định có xác nhận — Trên trang, bấm tiêu đề góc trên trái để khôi phục thông số mặc định và hỏi xác nhận nếu bạn đã chỉnh sửa.",
        ] },
        { kind: "imp", items: [
          "Kiểm tra a1 và ưu tiên dữ liệu chuẩn — Bộ máy chọn kiểu nay bổ sung kiểm tra a1 và luôn ưu tiên dòng có số liệu catalogue đã xác minh.",
          "Tinh chỉnh sơ đồ và thao tác — Trên trang, sơ đồ chuyển cảnh mượt, giữ nguyên vị trí mọi ngôn ngữ và bấm Chọn sẽ tự cuộn lên đầu.",
          "Lệnh cập nhật trong plugin AI — Đã bổ sung hướng dẫn dòng lệnh cập nhật cho từng nền tảng ngay trong plugin để AI đưa ra đúng lệnh khi cần nâng cấp.",
        ] },
        { kind: "fix", items: [
          "Sửa bộ máy chọn và chuyển động — Bộ máy chọn kiểu nay dừng chờ xác nhận khi mô tả 'phía trung tính' chưa rõ và bỏ nhắc nhân 3 lặp; trên trang, mã kiểu dừng lại mượt hơn.",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "Nhắc Um tự ngẫu chính xác hơn, kiểm tra dữ liệu và sửa lỗi",
      groups: [
        { kind: "new", items: [
          "Plugin AI tự cảnh báo dữ liệu bất thường như đảo AC/LI hay lệch 3× MVA.",
        ] },
        { kind: "imp", items: [
          "Tự ngẫu chỉ nhắc Um đất khi chưa nhập và thấp hơn cao áp, tắt ngay khi chọn.",
          "Thêm 10–22, 275–500 kV, 25 MVA, 350 A và ghi rõ công suất tổ 3 pha ở 1 pha.",
          "Cách tính tự mở trên màn hình rộng và vẫn thu gọn trên màn hẹp, bảng bên.",
        ] },
        { kind: "fix", items: [
          "Sửa sai lệch ở dải một phía, BIL trung tính OCTC và chọn liên tiếp bằng AI.",
          "Plugin AI và bảng bên đồng bộ số nấc, vị trí tự ngẫu, tên mã và nền tối.",
          "Sửa nhập số, tự gập khi xóa cách điện, bố cục in và lỗi giật sơ đồ khi tải.",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "Viết lại văn bản đa ngôn ngữ và sửa logic chọn nấc",
      groups: [
        { kind: "imp", items: [
          "Viết lại cảnh báo, báo lỗi và ghi chú bằng tiếng Anh và 4 ngôn ngữ khác.",
          "Đổi nhãn Y và D trong mã thành Điểm sao và Cách ly pha cho rõ nghĩa.",
        ] },
        { kind: "fix", items: [
          "Máy hai cuộn dây tự suy ra Um từ điện áp chịu đựng với đất đã nhập.",
          "Giữa cuộn dây đánh dấu Um giả định và liệt kê các cấp Um tương ứng.",
          "Thêm cảnh báo nhập công suất cho 1 pha, 2 pha và bổ sung bản dịch thiếu.",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "Tối ưu sơ đồ, màu sắc và sửa kiểm tra điện áp chịu đựng",
      groups: [
        { kind: "imp", items: [
          "Trên màn hình vừa, sơ đồ đấu dây tự phóng to vừa vặn bên phải.",
          "Màu xanh thanh tải dịu hơn và biểu đồ lịch sử khôi phục xanh da trời.",
          "Thu gọn khoảng trống trên kiểu, giữ lại Chọn cho phương án khác, căn giữa.",
        ] },
        { kind: "fix", items: [
          "Rời chế độ thô/tinh tự xóa điện áp c1 và c2, không còn ngầm giữ lại.",
          "Bộ chuyển mạch hai pha đã kiểm tra b và c2; chuyển một pha sẽ tự xóa.",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "Sửa lỗi kẹt cấp bộ chọn, giật khi cuộn điện thoại và lệch công thức",
      groups: [
        { kind: "fix", items: [
          "Chuyển sang phức hợp, gắn ngoài, khô hay kháng tự xóa cấp bộ chọn đã chọn.",
          "Cuộn trang trên điện thoại không còn vẽ lại cả trang nên mượt hơn.",
          "Phân số, dấu bằng và kết quả trong bước tính đã thẳng hàng trên Safari.",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "Plugin AI trả lời ngắn gọn hơn và có video mới",
      groups: [
        { kind: "imp", items: [
          "Plugin AI bỏ liên kết web trong câu trả lời; xem cách tính ở bảng hoặc web.",
          "Video mới trên trang plugin AI chuyển từ DeepSeek Harness sang Antigravity và trình bày thêm các bước tính toán.",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "Chọn cho máy tự ngẫu chính xác hơn, trang gọn màu hơn",
      groups: [
        { kind: "new", items: [
          "Máy tự ngẫu đặt bộ chuyển nấc trên đường trung áp nay có “Phía điều chỉnh”: chọn cao áp thì dòng mọi nấc như nhau, điện áp nấc lấy ở nấc cao nhất.",
        ] },
        { kind: "imp", items: [
          "Máy tự ngẫu có ghi cách điện chịu đựng với đất thì Um lấy theo đó, không còn luôn là 170 kV.",
          "Điều áp ở trung tính từ cấp 330 kV trở lên, kể cả máy tự ngẫu, được nâng bộ chọn một cấp khi Um đến 170 kV.",
          "Trang chỉ dùng một màu xám và một màu xanh; chế độ tối có nền, chữ và màu nhấn mới.",
          "Với Plugin AI, bộ ba máy một pha, nấc ở đầu cao áp và giảm công suất kiểu Mỹ đều nhập đúng.",
          "Mỗi mã trong Lựa chọn khác có nút “Dùng” để đổi sang mã đó.",
        ] },
        { kind: "fix", items: [
          "Nhắc điện trở ghim thế nói rõ cần gửi gì: bố trí và điện dung cuộn dây.",
          "Menu thả xuống mở ngay ở giá trị hiện tại, không còn giật, đóng mở mượt hơn.",
          "Máy tự ngẫu nhập theo dòng điện nay mở trên trang đúng loại mà Plugin AI đã trả lời.",
          "Um theo IEC như 123 kV được so theo cấp của nó, không còn báo thấp sai.",
          "Khi trò chuyện bằng tiếng Trung, Plugin AI liệt kê dữ liệu còn thiếu bằng tiếng Trung.",
          "48 trường hợp máy tự ngẫu viết như yêu cầu thật, đã thử tải bộ chọn; mọi dòng và điện áp nấc khớp tính tay.",
          "Tự ngẫu có chịu áp đất không còn mất nhắc điện trở ghim thế trên 110 kV.",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "Xem cách tính ra kết quả",
      groups: [
        { kind: "new", items: ["Mở «Cách tính» để xem dòng điện, điện áp nấc và công suất nấc được tính thế nào và so với định mức của bộ chuyển nấc."] },
        { kind: "imp", items: [
          "Plugin AI cài bằng một lệnh và trả về liên kết đến trang có đầy đủ cách tính.",
          "Địa chỉ trang gọn hơn, tải lại trang vẫn giữ dữ liệu đã nhập.",
          "Với cuộn điều chỉnh tam giác, vị trí trung tính không còn được liệt kê.",
          "Trên điện thoại, chọn tùy chọn giống như trên máy tính và dễ chạm hơn.",
          "Khi đổi loại, chỉ các giá trị thay đổi mới chuyển sang giá trị mới một cách mượt mà.",
          "Sơ đồ đấu dây vẽ cuộn điều chỉnh và dây ra các nấc cùng độ dày.",
          "Trên trang plugin, khi rê chuột lên liên kết tải về hoặc cài thủ công, chỉ chữ đổi màu.",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "Plugin AI viết đầy đủ cách tính bằng công thức LaTeX",
      groups: [
        { kind: "new", items: ["Câu trả lời của Plugin AI giờ viết dòng định mức, dòng nấc thấp nhất, điện áp bậc và công suất bậc bằng LaTeX, rồi đối chiếu từng mục với định mức.", "MBA tự ngẫu, bộ chuyển ở đầu trung áp cuộn nối tiếp: chọn chỉnh cao hay trung áp."] },
        { kind: "imp", items: ["Mỗi lưu ý ngắn hơn và nằm gọn trên một dòng ở mọi ngôn ngữ, gọn gàng hơn.", "Chữ trong sơ đồ đấu dây dùng chung một độ đậm."] },
        { kind: "fix", items: ["Sơ đồ vị trí giữa cuộn dây không còn vẽ cuộn điều chỉnh như bị ngắn mạch."] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "Cấp bộ chọn trở lại, thử 60 trường hợp biến áp tự ngẫu",
      groups: [{ kind: "new", items: ["Thanh bên Claude Code đang thử nghiệm: sau khi plugin chọn bằng AI chọn mã, trang chọn mở bên cạnh với kết quả đó.", "Nhãn mới Cần thêm thông số xuất hiện khi giá trị còn thiếu có thể đổi mã, ví dụ cách điện với đất của biến áp tự ngẫu.", "Mục cấp bộ chọn đã trở lại: chọn cấp B, C, D hoặc DE, hoặc để tự động.", "Thêm mức chịu đựng a1 (giữa nấc đang chọn và nấc chọn trước), kiểm tra theo catalogue từng dòng.", "Vị trí bộ điều áp có thêm giữa cuộn dây, dòng và điện áp bước tính như đầu dây.", "Khi mô tả biến áp tự ngẫu không nói vị trí, plugin chọn bằng AI liệt kê dòng và điện áp bước của từng vị trí để bạn xác nhận."] }, { kind: "imp", items: ["Khi không chọn cấp bộ chọn, Um 170 kV nay mặc định cấp C (trước là D).", "Ở đầu trung áp cuộn nối tiếp của biến áp tự ngẫu, nếu chưa có cách điện với đất thì lấy cấp trung áp, tối thiểu 170 kV.", "Mỗi giá trị được điền tự động có một cảnh báo riêng, ví dụ cấp bộ chọn lấy theo Um.", "Khi dòng hoặc điện áp bước trong OS lệch xa giá trị tính, cần kiểm tra trước khi chọn mã.", "Mức chịu đựng c1 và c2 của bộ đảo cực chỉ hỏi khi điều chỉnh thô / tinh.", "Biến áp tự ngẫu từ 35 kV trở xuống chọn được OLTC phức hợp."] }, { kind: "fix", items: ["Đã thử chương trình chọn với 30 trường hợp biến áp tự ngẫu, sửa 5 lỗi như không đọc được mô tả một pha ([xem kết quả thử](https://github.com/erict16/oltc-selector/issues/143)).", "Đã thử plugin chọn bằng AI với 30 trường hợp biến áp tự ngẫu đặc biệt hỏi theo lời người dùng (một pha 500 kV, chuẩn Mỹ ±16 nấc, 765 kV…): đều đúng ([xem kết quả thử](https://github.com/erict16/oltc-selector/issues/144)).", "Dải chỉ có nấc cộng (230+16×0.625%) nay đọc được."] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "Áp dụng bản tài liệu mới nhất cho VII và tinh chỉnh giao diện",
      groups: [
        { kind: "imp", items: ["Bộ đổi nấc cầu kép VII dùng lồng B theo bản tài liệu mới nhất, đồng thời điều chỉnh thứ tự vị trí giữa và chi tiết giao diện."] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "Sửa lỗi chọn biên qua 390 trường hợp và gỡ bỏ CLI độc lập",
      groups: [
        { kind: "imp", items: ["Đã gỡ bỏ công cụ dòng lệnh độc lập; hãy dùng trang web hoặc Plugin AI để chọn bộ đổi nấc.", "Hỗ trợ các kiểu lồng ba pha 3000 A trong danh mục."] },
        { kind: "fix", items: ["Đã kiểm tra 390 trường hợp cùng 451 mã danh mục để sửa lỗi chọn biên và nhận diện kiểu ([xem kết quả kiểm thử](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)).", "Dòng điện hơi vượt định mức sẽ lên cấp cao hơn (350,01 A không còn chọn 350 A) với cách hiển thị dòng gọn hơn trong lý do chọn, đồng thời kiểm tra chặt điện áp nấc, công suất và cách điện.", "Bộ đổi nấc không tải kiểu lồng kiểm tra đúng số vị trí vận hành, không còn chọn kiểu 17 vị trí khi cần 18 vị trí.", "Plugin AI nhận diện đúng các kiểu WDL trong danh mục, loại mã nấc không hợp lệ kể cả kiểu khô và kháng điện, đồng thời giữ vị trí đầu dây và dải bất đối xứng như +4/−12."] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "Bố cục trang web và tiện ích thích ứng với chiều rộng cửa sổ",
      groups: [{ kind: "imp", items: ["Trang web và tiện ích tự điều chỉnh bố cục theo chiều rộng cửa sổ, với chữ và khoảng cách đồng nhất trên điện thoại cùng hiệu ứng chuyển tiếp mượt hơn cho trình đơn và thanh cuộn."] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "Chỉnh nhỏ giao diện và cuộn màn hình rộng mượt hơn",
      groups: [
        {
          kind: "imp",
          items: [
            "Trên màn hình rộng, khi rê chuột hoặc cuộn cột nào sẽ hiện thanh cuộn mảnh bên cạnh và tự ẩn khi dừng.",
            "Trang plugin AI gọn gàng hơn: giữ MCP chung cùng các trợ lý chính, phần cài thủ công đóng mở mượt và ví dụ chế độ đặc biệt giữ lại kiểu in chìm.",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "Kiểm tra cách điện đủ mọi dòng và cuộn hai cột độc lập",
      groups: [
        {
          kind: "imp",
          items: [
            "Thêm giá trị thường dùng, Tùy chỉnh luôn hiện; khi đổi mã chỉ phần thay đổi trượt nhẹ.",
            "Trên màn hình rộng, phần nhập thông số và phần kết quả cuộn độc lập với nhau.",
            "Kiểm tra cách điện đủ mọi dòng theo catalogue (phức hợp, khô, gắn ngoài, kháng, không tải); không tải khớp cỡ lồng và tự lên cách điện D khi cần.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Trên iPhone, chạm lựa chọn không còn phóng to trang, và bấm khoảng trống bên cạnh sẽ đóng gọn danh sách đang mở.",
            "Thử thực tế 20 chế độ khó bằng Codex với ChatGPT Astra 6.3 Medium, đã sửa lỗi đếm vị trí công tắc khô, bổ sung tham số chịu áp với đất trực tiếp cho plugin AI và chỉnh lại câu báo lỗi cho các dòng không có cấp bộ chọn ([xem báo cáo thử nghiệm](https://github.com/erict16/oltc-selector/issues/135)).",
            "Khi AI tự điền bảng chọn mã, các số cấp ± ít gặp (như ±2 trên máy khô), số nấc lớn hay cấp Um ngoài bảng chuẩn không còn bị để trống, giữ đúng mức chịu áp với đất, và khung bên không còn cuộn thừa khoảng trống hay hiện hai thanh cuộn.",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "Ra mắt trang plugin AI mới: sao chép một câu lệnh là cài xong",
      groups: [
        { kind: "imp", items: ["Trên trang plugin AI, chọn trợ lý AI, sao chép lệnh cài đặt vào cuộc trò chuyện và xác nhận để cài. Trang cũng có lệnh cài thủ công và gói ngoại tuyến DeepSeek Harness.", "Cuộn xuống để xem minh họa chọn: sao chép câu hỏi mẫu và xem mã được chọn cùng lý do.", "Bước % (mức thay đổi điện áp mỗi nấc) có thể chọn từ giá trị thường dùng hoặc tự nhập.", "Trang chọn phản hồi nhanh hơn khi thay đổi giá trị hoặc cuộn trang."] },
        { kind: "fix", items: ["Cách điện với đất không còn để trống với giá trị ít gặp.", "Khi plugin AI chỉ đưa Um 24 kV, trang web cho cùng kết quả như trong cuộc trò chuyện."] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "Plugin nay hỗ trợ bốn AI agent",
      groups: [
        { kind: "new", items: ["Plugin nay hỗ trợ bốn AI agent, Claude Code, Codex, WorkBuddy và Antigravity. Cài xong là chọn ngay trong cuộc trò chuyện; cách cài có trên trang plugin DSH."] },
        { kind: "imp", items: ["Đã thử qua plugin DSH hơn 20 trường hợp chọn cho điều kiện đặc biệt, và thử dùng plugin bằng các ngôn ngữ khác.", "Chọn cho kháng bù ngang bằng plugin AI giờ cho kết quả chính xác hơn.", "Đã thay đổi trang plugin DSH: thêm các ví dụ trường hợp đặc biệt.", "Đã thay đổi cách plugin DSH hiển thị loại mới: loại cũ mờ dần và loại mới hiện dần, thay vì chuyển ngay lập tức."] },
        { kind: "fix", items: ["Đã sửa lỗi plugin DSH không chạy trên DeepSeek Harness 0.3."] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "Ra mắt giao diện tối, đồng thời thử qua plugin DSH hơn 30 trường hợp chọn cho điều kiện đặc biệt",
      groups: [
        { kind: "new", items: ["Ra mắt chế độ tối: theo hệ thống, sáng hoặc tối. Bảng chọn trong plugin DSH đổi theo chế độ sáng hoặc tối của DeepSeek Harness."] },
        { kind: "imp", items: ["Đổi nhiều chi tiết của phần chọn sau khi chạy thử rất nhiều trường hợp thực tế qua plugin DeepSeek Harness, gồm máy biến áp khô, kháng điện song song và biến áp tự ngẫu điều chỉnh ở đầu đường dây trung áp.", "Đổi cách trình bày kết quả trên điện thoại và trong plugin: gọn hơn, mã, tải và số vị trí nằm trọn trong một màn hình.", "Thiết kế lại trang MCP và trang plugin DSH, thêm ví dụ trường hợp đặc biệt và ba điểm về quyền riêng tư."] },
        { kind: "fix", items: ["Sửa số vị trí của bộ chuyển nấc máy biến áp khô (CVT): ±2 là 0905 (trước đây ra 0907), và không còn đưa ra mã quá chín vị trí.", "Sửa số vị trí hiển thị cho bộ không tải ±N (±2 là 5 vị trí).", "Sửa lỗi AI chọn cho kháng điện song song như cho máy biến áp; giờ AI chọn bộ chuyển nấc HWDK cho kháng điện.", "Sửa vài lỗi trên điện thoại: mã ở cuối màn hình đôi khi không hiện, và một số lỗi hiển thị trên iPhone."] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "Nâng cấp giao diện trên điện thoại, plugin DSH và MCP",
      groups: [
        { kind: "new", items: ["Thêm Chọn theo: khi chọn theo dòng điện, chọn dòng bạn nhập là dòng định mức hay dòng ở nấc thấp nhất."] },
        { kind: "imp", items: ["Đổi bố cục trên điện thoại và plugin DSH: kết quả lên đầu, khi cuộn thanh dưới luôn hiện mã để sao chép.", "Đổi cách chọn Nhập theo (theo dung lượng hay dòng điện) thành danh sách chọn.", "Đổi phần giải thích dưới mã: cấp bộ chọn của kiểu tổ hợp (chữ B trong 72.5B) được ghi riêng.", "Đổi ghi chú cho điều chỉnh đảo chiều, thô-tinh trên 110 kV: hỏi kỹ sư xem có cần điện trở ghim thế không.", "Đổi tên kiểu trong MCP: trò chuyện tiếng Trung cho tên trong nước trước, tiếng Anh cho tên xuất khẩu trước, như trên web."] },
        { kind: "fix", items: ["Sửa lỗi số dung lượng và đơn vị MVA đè lên nhau khi mở liên kết chia sẻ."] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "Đổi cách nhập dung lượng và dòng điện",
      groups: [
        { kind: "imp", items: ["Đổi cách nhập dung lượng máy biến áp và dòng điện: gõ thẳng số, hoặc chọn một giá trị thường dùng."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Một số thay đổi nhỏ",
      groups: [
        { kind: "imp", items: ["Đổi vài chi tiết ở phần kết quả và làm việc cài MCP đơn giản hơn."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Thêm chọn theo dòng định mức",
      groups: [
        { kind: "new", items: ["Thêm tùy chọn Chọn theo: chọn bộ chuyển nấc theo dòng ở nấc thấp nhất hoặc theo dòng định mức."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Đổi plugin DeepSeek: trang chọn đi theo cuộc trò chuyện",
      groups: [
        { kind: "imp", items: ["Đổi plugin DeepSeek: khi trò chuyện với AI, trang chọn tự mở và cập nhật theo mỗi lần AI chọn."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Ra mắt plugin DeepSeek Harness",
      groups: [
        { kind: "new", items: ["Ra mắt plugin DeepSeek Harness: khi AI đã chọn mã, mở trang chọn bên cạnh, sửa thông số rồi gửi lại để AI chọn lại. Không cần mạng, không có giá."] },
        { kind: "imp", items: ["Đổi dòng lệnh và MCP sang mặc định dùng tên trong nước; cần tên xuất khẩu thì bảo AI.", "Thiết kế lại trang MCP: dán một đoạn cấu hình vào Claude Code, WorkBuddy hoặc Codex là dùng được.", "Thêm Cách điện cuộn dây, nơi nhập mức cách điện của cuộn điều áp; cách điện bộ chuyển nấc theo đó.", "Bỏ việc tự chọn cấp bộ chọn (B, C, D hoặc DE); giờ nó theo Um hoặc cách điện cuộn dây."] },
        { kind: "fix", items: ["Đổi các ghi chú: điều gì chương trình tự chọn sẽ ghi rõ là tự chọn, mỗi ý một dòng."] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "Giao diện MCP cho mạng nội bộ",
      groups: [
        { kind: "new", items: ["Giao diện MCP mới: trợ lý AI trong mạng nội bộ chọn trực tiếp được. Không cần Internet, không có giá, kết quả như trang web.", "Trang MCP mới: cách tải, chạy trên máy chủ và kết nối trợ lý AI. Một tệp, hoặc ảnh Docker."] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "Giao diện mới cho trang CLI",
      groups: [
        { kind: "imp", items: ["Trang CLI được thiết kế lại: ba bước (gửi một câu cho trợ lý AI, gửi thông số, nhận mã hiệu), thêm các ví dụ chọn, còn ví dụ lệnh, tham số và cách cài đặt nằm trong các thẻ."] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "Máy biến áp tự ngẫu có thể điều chỉnh ở đầu trung tính",
      groups: [
        { kind: "new", items: ["Vị trí bộ điều áp của máy tự ngẫu: thêm “Trung tính”. Kết quả là một bộ điều áp ba pha đấu sao, cách điện với đất theo cấp trung tính. Dòng điện là dòng cuộn chung; dòng điện và điện áp bước được tính ở nấc bất lợi nhất.", "Thêm ô “Phía điều chỉnh” (cao áp hoặc trung áp), chỉ hiện khi máy tự ngẫu điều chỉnh ở trung tính. Dòng thầu ghi “OLTC at neutral end” được tự nhận ra.", "CLI: --kind auto --tap neutral, thêm cờ --regulates hv|mv."] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "Cấp bộ chọn được tính từ giá trị chịu đựng bạn nhập",
      groups: [
        { kind: "new", items: ["Cấp cách điện bộ chọn: nhập giá trị chịu đựng LI và AC cho a, b, c1 và c2, trang sẽ tính ra B, C, D hoặc DE. Bạn vẫn có thể tự chọn cấp.", "CLI: thêm các cờ --b-li, --b-ac, --c1-li, --c1-ac, --c2-li, --c2-ac và --grade."] },
        { kind: "imp", items: ["Trên điện thoại, hai ô LI và AC nằm cạnh nhau trên một hàng.", "Khi tự chọn cấp, chỉ chọn trong các kiểu có chữ cấp; nếu không có kiểu phù hợp, thông báo lỗi sẽ nhắc đặt cấp về Tự động."] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "Cải thiện menu, thẻ kết quả và các trang hướng dẫn",
      groups: [
        { kind: "imp", items: ["Menu mở ngay dưới ô chọn và danh sách dài có thể cuộn; thẻ kết quả có nhãn Dư địa rộng màu xanh lá và thanh tải màu xanh dương; trang CLI có hướng dẫn từng bước, trang ghi chú phát hành hiện commit của từng ngày.", "Vị trí bộ chuyển nấc và thuật ngữ dùng tên chuẩn trong cả sáu ngôn ngữ; máy tự ngẫu hiện ít lưu ý hơn."] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "Kết quả CLI ngắn và dễ đọc hơn",
      groups: [
        { kind: "imp", items: ["CLI cho kết quả ngắn hơn, chỉ liệt kê các giả định có thể làm đổi kiểu.", "Khi chạy tiếng Trung, lỗi của CLI hiện tiếng Trung trước rồi tiếng Anh."] },
        { kind: "fix", items: ["CLI đọc được tổ đấu dây viết thường, ví dụ ynd11.", "Dòng chỉ ghi off-circuit giờ chọn bộ chuyển nấc không tải.", "CLI giờ báo lỗi khi ghi --conn cùng công suất, thay vì lặng lẽ tính sai dòng điện."] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "Thẻ kết quả gọn hơn",
      groups: [
        { kind: "imp", items: ["Thẻ kết quả cao bằng biểu mẫu, nên hai bên kết thúc ngang nhau.", "Đã bỏ thanh cách điện với đất luôn gần 100%.", "CLI bỏ tham số --market. Hãy ghi cách điện với đất bằng --earth-um."] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "Cài đặt sai sẽ báo lỗi rõ ràng",
      groups: [
        { kind: "fix", items: ["CLI báo lỗi khi các tham số mâu thuẫn nhau, ví dụ ghi cả dầu và chân không."] },
        { kind: "imp", items: ["Đầu trang hiện số phiên bản và liên kết tới CLI và nhật ký cập nhật.", "Mức chịu điện áp với đất hiện dưới Um."] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "Nhắc cập nhật kịp thời hơn, biểu mẫu gọn hơn",
      groups: [
        { kind: "imp", items: ["Mỗi lần chạy, CLI kiểm tra phiên bản mới và nhắc một dòng nếu có.", "Đã bỏ ô dán và nút Sao chép liên kết phía trên biểu mẫu.", "Ghi chú về máy biến áp tự ngẫu dùng lời dễ hiểu hơn."] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "Thiết kế lại trang, và dán nhãn máy để điền biểu mẫu",
      groups: [
        { kind: "new", items: ["Dán một dòng nhãn máy hoặc hồ sơ thầu vào biểu mẫu, biểu mẫu sẽ tự điền.", "Sao chép liên kết gửi lựa chọn hiện tại cho đồng nghiệp.", "CLI có --version và gợi ý đúng tham số khi bạn gõ sai."] },
        { kind: "fix", items: ["Chế độ không tải không còn báo ngoài catalogue khi danh sách có kiểu phù hợp.", "Mã nấc không có trong sơ đồ của catalogue luôn kèm ghi chú.", "Ký tự toàn độ trong nhãn máy giờ được đọc đúng."] },
        { kind: "imp", items: ["Thiết kế lại trang: biểu mẫu thành một danh sách, kết quả gộp vào một thẻ có thanh tải, màu và biểu tượng mới.", "Khi in chỉ in thẻ kết quả."] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "CLI có thêm nhắc cập nhật tự động",
      groups: [
        { kind: "new", items: ["CLI kiểm tra phiên bản mới tối đa một lần mỗi ngày và nhắc bạn cập nhật. Nó không bao giờ tự cập nhật."] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "Kiểu thay đổi ngay khi bạn nhập",
      groups: [
        { kind: "imp", items: ["Kiểu cập nhật ngay khi bạn đổi một giá trị. Không còn nút Chọn.", "Thẻ kết quả đặt tải bên cạnh định mức của kiểu và cho thấy đã dùng bao nhiêu.", "Trên điện thoại, kiểu luôn ở cuối màn hình và sao chép được ngay."] },
        { kind: "fix", items: ["Trong CLI, số vị trí cho thô-tinh hoặc đảo chiều không còn bị ±8 thay thế.", "Máy tự ngẫu chọn theo dòng điện giờ mặc định đặt bộ chuyển nấc ở cuộn nối tiếp, phía trung áp."] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "Thiết kế lại trang: chọn theo loại máy và vị trí bộ chuyển nấc",
      groups: [
        { kind: "new", items: ["Chọn loại máy biến áp (hai cuộn dây hoặc tự ngẫu) và vị trí bộ chuyển nấc (trung tính, đầu dây, cuộn nối tiếp phía trung áp, đường dây trung áp); dòng điện, điện áp nấc và cách điện với đất được tính theo vị trí đó."] },
        {
          kind: "fix",
          items: [
            "Máy biến áp tự ngẫu lấy cách điện của hệ thống cao áp và chỉ dùng bộ ĐAPT kiểu tổ hợp; không còn ra kiểu phức hợp.",
            "Khi chưa cho cách điện trung tính, chọn theo Um 72.5 và ghi Kiểm tra OS; trung tính cấp 35 kV cũng được ghi như vậy.",
          ],
        },
        { kind: "imp", items: ["Thiết kế lại trang: biểu mẫu và kết quả đặt cạnh nhau, hiển thị trực tiếp dòng điện, điện áp nấc, cách điện với đất và vị trí bộ chuyển nấc; bố cục riêng cho điện thoại."] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "Thiết kế lại trang: thẻ kết quả nêu những gì kỹ thuật phải kiểm tra",
      groups: [
        { kind: "fix", items: ["Khi cách điện cao hơn mọi cấp bộ chọn, trang yêu cầu liên hệ kỹ thuật thay vì đưa ra kiểu DE.", "Tỷ lệ cấp và hệ số an toàn nhận số thập phân.", "Đã bỏ lựa chọn Bất kỳ để điện áp cấp không bị tính thiếu."] },
        { kind: "imp", items: ["Thiết kế lại trang: kết quả nằm trong khung lớn bên trái, biểu mẫu bên phải.", "Thẻ kết quả đánh dấu những gì kỹ thuật phải xác nhận, ví dụ thiếu điện áp cấp hoặc tải vượt định mức."] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "Mới: SDZV chân không hai điểm cắt",
      groups: [
        {
          kind: "new",
          items: [
            "Thêm họ chân không hai tiếp điểm SDZV: điện áp cấp tới 6000 V, dung lượng cấp khoảng 1,5 lần SHZV.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Dầu và chân không đều thành giới hạn cứng: chọn dầu thì kết quả không còn kiểu chân không; khi lắp ngoài thùng mà chân không không đáp ứng được, công cụ báo ngoài catalogue thay vì đổi sang máy dầu kiểu kháng.",
          ],
        },
        {
          kind: "imp",
          items: ["Trang hướng dẫn trợ lý đổi thành ba bước: cài, gửi, nhận kiểu."],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "Kỹ năng trợ lý có kho riêng",
      groups: [
        {
          kind: "imp",
          items: [
            "Kỹ năng trợ lý chuyển sang kho riêng, trang hướng dẫn trỏ thẳng tới đó nên cập nhật nhanh hơn.",
          ],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "Sửa số tiếp điểm và hệ số an toàn",
      groups: [
        {
          kind: "fix",
          items: [
            "Khi đã cho số tiếp điểm, máy không tải không còn bị tính nhầm thành 17 vị trí.",
            "Hệ số an toàn của dòng lệnh mặc định là ×1.0, giống bản web.",
            "Dòng điện trong phần giải thích được làm tròn, không còn dãy số lẻ dài.",
          ],
        },
        {
          kind: "imp",
          items: ["Trợ lý liệt kê giả định đầy đủ hơn, kể cả số pha."],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "Mỗi lần chạy đều liệt kê giá trị mặc định",
      groups: [
        {
          kind: "new",
          items: [
            "Trợ lý và dòng lệnh chủ động cho biết bạn chưa nhập thông số nào và giá trị mặc định nào đang được dùng.",
            "Trợ lý đã lên hai chợ kỹ năng: WorkBuddy SkillHub và skillhub.cn.",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "Trợ lý có biểu tượng",
      groups: [
        {
          kind: "imp",
          items: ["Trợ lý có biểu tượng riêng, dễ nhận ra trong chợ kỹ năng WorkBuddy."],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "Viết lại hướng dẫn trợ lý",
      groups: [
        {
          kind: "imp",
          items: ["Tài liệu trợ lý được viết lại: nửa trên cho người đọc, nửa dưới cho AI."],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "Trợ lý hiểu thêm thông số",
      groups: [
        {
          kind: "imp",
          items: [
            "Trợ lý hiểu thêm nhiều thông số: điện áp cấp, kiểu lắp (trong thùng, ngoài thùng, khô), môi trường dập hồ quang (dầu hoặc chân không) và số pha.",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "Ra mắt CLI và trợ lý AI",
      groups: [
        {
          kind: "new",
          items: [
            "Công cụ dòng lệnh oltc ra mắt, dùng chung bộ máy chọn kiểu với bản web.",
            "Ra mắt Trợ lý chọn kiểu: gửi thông số máy biến áp cho trợ lý AI và nhận lại kiểu máy.",
            "Chỉ cần nhập dung lượng máy biến áp, công cụ tự tính dòng qua lớn nhất.",
            "Máy không tải chọn được sơ đồ nối dây theo catalogue: II đảo chiều, IV tuyến tính, V cầu đơn, VI Y-D, VII cầu kép, VIII nối tiếp-song song.",
            "Thẻ kết quả ghi rõ kết cấu: hỗn hợp, tổ hợp, lồng hoặc trống.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Không còn chọn kiểu không có trong catalogue hoặc bảng kiểu, ví dụ CM2 ba pha đấu tam giác.",
            "Máy có tải ba pha kiểu tổ hợp chỉ dùng cho điểm trung tính; đấu tam giác hoặc đầu dây tự chuyển sang ba máy một pha.",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "Dầu hoặc chân không, mẫu cài sẵn một chạm",
      groups: [
        {
          kind: "new",
          items: [
            "Chọn được kiểu dập hồ quang: dầu hoặc chân không.",
            "Ba cài sẵn 66, 110 và 220 kV, một cú nhấp là điền xong điều kiện điển hình.",
          ],
        },
        {
          kind: "imp",
          items: ["Biểu mẫu và kết quả đặt cạnh nhau cùng chiều cao, màn hình rộng không cần cuộn để bấm chọn."],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "Phiên bản đầu tiên",
      groups: [
        {
          kind: "new",
          items: ["Bản đầu tiên: nhập thông số máy biến áp, chọn ra kiểu có thật trong catalogue."],
        },
      ],
    },
  ],
  es: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "Tipos revisados con los folletos: unidades, jaulas y aislamiento sin tensión; escalón de CV y SV",
      groups: [
        { kind: "imp", items: [
          "Aviso con el dato que falta — Si no indica el aislamiento a tierra en un autotransformador, el aviso dice “Confirmar aislamiento a tierra” y abre el campo; esos valores pueden cambiar el Um del tipo.",
          "Cortocircuito — El complemento de IA verifica la corriente por el cambiador.",
          "Guía al día — El complemento de IA lee la última; avisa si el suyo es viejo.",
          "Catálogos que no coinciden — si los límites en chino y en inglés difieren, el modelo se mantiene y la nota dice qué confirmar con fábrica (CM2, CZ, SHZV, tambor).",
          "Más tipos de tambor — también los poco comunes, con aviso de consultar.",
          "Servicios especiales — si la línea cita horno, rectificador, frío o aceite éster, el complemento de IA dice qué añadir; un horno puede elegirse por su corriente máxima real.",
        ] },
        { kind: "fix", items: [
          "Datos perdidos al cambiar — aislamiento, clase, factor y tensión se guardan.",
          "Escalón de CV y SV demasiado alto — El límite es 1320 V con ±10 y 1200 V con ±11, no 1400 V; igual con 11 y 12 posiciones lineales.",
          "Jaula de doble puente pequeña — de 6 a 11 posiciones se daba la jaula B, que solo admite el catálogo de 2013. Ahora se da D o E.",
          "CMD clase D sobrevalorada — el impulso en el devanado de regulación se admitía hasta 490 kV; ahora 460 kV, el menor de ambos catálogos.",
          "Justo en el límite — una tensión o potencia de escalón exacta se leía como excesiva en la página y daba el modelo mayor. Ahora da el que cumple justo.",
          "#182 Fases erróneas sin tensión — Un transformador monofásico recibe ahora unidades monofásicas. Cada WLG cubre dos fases: ya no se proponen tres y se revisa el aislamiento entre fases.",
          "#188 Aislamiento de jaula erróneo — VII, VIII y algunas jaulas B siguen ahora el folleto. Cerca del límite el tipo podía no bastar.",
          "HWDK — Ahora figura como de vacío, y ya no sale al pedir aceite.",
          "#190 Motivo erróneo al no haber tipo — El límite de corriente salía bajo, y un aislamiento a tierra excesivo sin tensión se atribuía al Um. Ahora se indica el límite real.",
          "#183 WSG sobre su corriente — El límite es ahora 1000 A y la estrella se conserva. Por encima de 800 A solo se ofrece si pide tambor.",
          "#187 Contactos especiales como estándar — Solo son estándar los del folleto; los especiales de la lista piden revisar el esquema.",
          "#184 Salidas de tambor cambiadas — Avisa si ningún tipo tiene la pedida.",
          "#171 Tipos sin tamaño de jaula — La lista ya tiene las letras que faltaban y no se ofrecen tipos incompletos.",
          "#193 HWDK trifásico — el modelo ya lleva Y o D, como en el folleto.",
          "#192 CMD 1200 A — sin valores en el folleto; ahora pide confirmar con fábrica.",
          "#197 Faltan posiciones — al revisar un modelo se indican las pedidas y el máximo.",
          "Falso error al actualizar — Ya no sale con solo Claude Code de escritorio.",
          "Tipo cambiado perdido — el asistente de IA ya lee el tipo que usted eligió.",
          "El panel DSH fallaba al actualizar — ahora funciona hasta reiniciar.",
          "Croquis de aislamiento — Grueso/fino y OCTC monofásico, según catálogo.",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "Dos temas animados; muchas correcciones y mejoras en la selección; página rehecha con affectUI y más cómoda de usar",
      groups: [
        { kind: "new", items: [
          "Temas mar somero y mar profundo — tiburones, medusas y un buzo hechos de letras nadan tras la página. Se eligen arriba a la derecha.",
          "De corriente a MVA — introduzca la corriente nominal o la de la toma más baja y pase a MVA para convertirla.",
          "Monofásico: MVA de una unidad — sin multiplicar por 3; V/v, triángulo.",
          "Qué cambiar si no hay tipo — indica el exceso y un cambio que sirve.",
        ] },
        { kind: "imp", items: [
          "Mismo orden que la placa — tres grupos: transformador, aislamiento y servicio. Se rellena de arriba abajo; lo que usted indica se ve más oscuro.",
          "Tensiones del cliente, una a una — se indican junto al esquema del devanado; Um, clase del selector y tamaño de jaula también se eligen.",
          "Corriente nominal, sigue ×1.2 — avisa si la toma más baja exige más.",
          "Idioma y tema en DeepSeek Harness — se cambian durante la selección.",
          "Pedidos: solo casillas marcadas — el asistente de IA pregunta si hay duda.",
          "Respuestas de IA más claras — primero el tipo y por qué sirve; luego qué se supuso, qué lo cambiaría y qué datos faltan.",
          "Pruebas con servicios poco comunes — valores al límite, conexiones raras y bancos monofásicos: 87 en la página. [Ver las pruebas](https://github.com/erict16/oltc-selector/issues/179).",
        ] },
        { kind: "fix", items: [
          "SV y HWDK con valores muy altos — se han bajado según el catálogo; SHZVG, demasiado bajo, sube. Revise los resultados anteriores.",
          "#165 Tipos WSG erróneos — se corrigen el contacto de las conexiones IV y V y el 6×5 que se daba para 6 posiciones; revise los tipos ya usados.",
          "#167 CVT 200 A dado como monofásico — ahora solo trifásico, con aviso de confirmar el valor con fábrica.",
          "#168 CZ 600 A fuera de rango — llegaba a 72,5 kV y 17 posiciones; ahora hasta 40,5 kV y 9, con aviso de confirmar el valor con fábrica.",
          "#172 La página y la IA daban otro tipo — sin tensión de escalón, la página abierta desde el chat lo cambiaba; ahora coinciden y se pide ese dato.",
          "#175 Secos con regulación inversora — los catálogos de CVT y CZ solo dan la lineal, que ahora es la inicial; para otra, consulte a fábrica.",
          "#178 Posiciones Y-D y serie-paralelo — estos cambiadores sin tensión tienen 2 y se daban para 5; revise los tipos ya usados.",
          "Trifásico en unidades monofásicas — con asistentes de IA, ahora cada transformador lleva su cambiador y se avisa que un banco necesita tres.",
          "#181 Sin tipo en DeepSeek Harness — la selección vuelve a funcionar; si los datos no se pueden leer, se detiene y pide enviarlos de nuevo.",
          "#158 Clase baja con un solo ensayo — indicar solo LI o AC ya no reduce la clase automática; si el Um elegido no cumple, vuelve al automático.",
          "Jaula sin tensión cambiada — ahora se respeta el contacto indicado y, si la jaula difiere, se avisa para comprobar la abertura.",
          "OCTC con las tomas del OLTC — ahora parte del habitual ±2 × 2.5 %.",
          "OCTC sin tipo a alta corriente — un devanado de 10 kV con ±3 tomas o más recibe ahora una jaula de 72.5 kV, con aviso.",
          "#170 Sin tipo y sin motivo — ahora indica tensión, tomas o corriente.",
          "Falso aviso del rango — usa los pasos elegidos; ±6 × 4 % ya no avisa.",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "150 casos especiales con el complemento de selección por IA",
      groups: [
        { kind: "imp", items: [
          "Selección por IA — 150 casos de selección y revisión de modelos cubrieron la rigidez dieléctrica, la ubicación, la construcción y el diámetro de jaula sin tensión. [Resultados de las pruebas](https://github.com/erict16/oltc-selector/issues/157).",
          "Móvil — Desplázate con más fluidez y vuelve al inicio con un toque.",
        ] },
        { kind: "fix", items: [
          "Ubicación y corriente — Se aclara la posición del lado neutro. Con regulación en el neutro del autotransformador y terciario en carga, se pide la corriente pasante máxima.",
          "Tomas adyacentes — Se comprueba a1 para SHZVG, CVT de 160 A y CZ de 500 A y se indican los ensayos que no corresponden a la conexión.",
          "Aislamiento — Se explica el aumento de Um y se distingue el aislamiento interno del grado del selector. Se detiene la selección si la tensión es incompatible.",
          "Modelo existente — Se distingue entre compuesto y combinado. Sin tensión se verifican rigidez, posiciones y diámetro de jaula especificado.",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "Entradas reagrupadas: potencia/corriente y tomas por separado",
      groups: [
        { kind: "imp", items: [
          "Corriente y tomas separadas — El antiguo grupo Servicio se divide en Potencia / Corriente y Tomas, manteniendo el factor de seguridad junto a potencia y corriente.",
          "Orden de tomas y fases — Paso ahora sigue directamente a los pasos ± y las posiciones medias pasan al final; Fases se traslada a Cambiador junto a bajo carga / sin carga.",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "Aislamiento separado, validación web y mejoras en la página",
      groups: [
        { kind: "new", items: [
          "Aislamiento a tierra directo — En la página, Nivel de aislamiento ahora acepta LI / AC a tierra junto al devanado sin convertir Um a mano.",
          "Um como límite inferior — En la página, Tensión del cambiador (Um) pasa a Cambiador y sube automáticamente si el aislamiento lo exige.",
          "Validación web de datos — El motor de selección lleva ahora sus comprobaciones a la web y marca en la tarjeta LI / AC invertidos, a1 mayor que a o relaciones inusuales.",
          "Resaltado interactivo del tipo — En la página, pasar el cursor por el tipo o su desglose ilumina ambas partes a la vez.",
          "Tensión longitudinal (a) visible — En la página, la tarjeta muestra impulso y frecuencia industrial (a) actualizados según el grado del selector.",
          "Restablecer con confirmación — En la página, pulsar el título superior izquierdo devuelve los valores predeterminados y pide confirmación si hay cambios.",
        ] },
        { kind: "imp", items: [
          "Verificación a1 y prioridad verificada — El motor de selección añade la comprobación de a1 y prioriza siempre series con datos de catálogo verificados.",
          "Esquema y navegación pulidos — En la página, el esquema cambia suavemente sin desplazarse entre idiomas y pulsar Usar vuelve arriba.",
          "Comandos de actualización del plugin — Se añadieron los comandos de actualización por plataforma a las instrucciones del plugin AI para actualizar sin buscar en la documentación.",
        ] },
        { kind: "fix", items: [
          "Ajustes de motor y animación — El motor de selección pide confirmación en líneas ambiguas con 'lado neutro' y no repite el aviso ×3; en la página, el tipo se asienta sin salto.",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "Avisos precisos en autotransformadores, validación de datos y correcciones",
      groups: [
        { kind: "new", items: [
          "El complemento AI detecta datos anómalos como AC/LI invertidos o 3× MVA.",
        ] },
        { kind: "imp", items: [
          "Aviso de Um a tierra en autotrafo solo bajo clase AT; se borra al elegir.",
          "Nuevos 10–22 y 275–500 kV, 25 MVA, 350 A y potencia de banco 3~ en 1 fase.",
          "El cálculo se abre en pantallas anchas y queda plegado en vistas estrechas.",
        ] },
        { kind: "fix", items: [
          "Corregidos rango unilateral, BIL neutro OCTC y cálculos seguidos del plugin.",
          "El plugin AI y el panel sincronizan tomas, autotrafo, nombres y tema oscuro.",
          "Corregidos edición numérica, cierre al borrar aislamiento, impresión y salto.",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "Textos reescritos en cinco idiomas y mejoras de selección",
      groups: [
        { kind: "imp", items: [
          "Se reescribieron avisos, errores y notas en inglés y otros cuatro idiomas.",
          "Y y D en el desglose ahora figuran como Punto estrella y Fases aisladas.",
        ] },
        { kind: "fix", items: [
          "En dos devanados, Um ahora se deriva de las tensiones soportadas a tierra.",
          "Centro del devanado marca Um asumida y lista las clases Um alternativas.",
          "Se añadieron avisos por potencia en 1 y 2 fases y traducciones faltantes.",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "Esquema y colores mejorados, y corrección de tensiones soportadas",
      groups: [
        { kind: "imp", items: [
          "En pantallas medianas, el esquema crece para llenar bien el lado derecho.",
          "Las barras usan un azul más suave y el gráfico recupera el azul cielo.",
          "Se ajustó el espacio superior, se dejó solo Usar en opciones y se centró.",
        ] },
        { kind: "fix", items: [
          "Al salir de grueso/fino se borran c1 y c2 y dejan de aplicarse ocultos.",
          "Los equipos bifásicos ya verifican b y c2; en monofásico se borran solos.",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "Corrección de clase del selector, desplazamiento móvil y fórmulas",
      groups: [
        { kind: "fix", items: [
          "Cambiar a compuesto, externo, seco o reactor borra la clase del selector.",
          "El desplazamiento en móvil evita redibujar toda la página y va más fluido.",
          "Las fracciones, signos igual y resultados comparten línea base en Safari.",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "Respuestas más breves del plugin de IA y nuevo vídeo",
      groups: [
        { kind: "imp", items: [
          "El plugin de IA omite el enlace web; el cálculo se ve en el panel o la web.",
          "El nuevo vídeo del plugin de IA usa Antigravity en lugar de DeepSeek Harness y muestra los pasos del cálculo.",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "Selección de autotransformadores más precisa y una página más sobria",
      groups: [
        { kind: "new", items: [
          "Un autotransformador con cambiador en la línea MT tiene ahora «Tensión regulada»: con AT, la corriente es igual en cada toma y el escalón se toma en la más alta.",
        ] },
        { kind: "imp", items: [
          "En un autotransformador, el aislamiento a tierra indicado fija ahora la Um, en vez de 170 kV siempre.",
          "Las tomas en el neutro de 330 kV o más, autotransformadores incluidos, suben un grado de selector hasta Um 170 kV.",
          "La página usa un gris y un azul; el modo oscuro tiene nuevos fondos, textos y acentos.",
          "Con el complemento AI, bancos monofásicos, tomas en el extremo AT y capacidad reducida de EE. UU. se introducen bien.",
          "Cada tipo en Otras opciones tiene «Usar» para cambiar a él.",
        ] },
        { kind: "fix", items: [
          "La nota de resistencia de fijación pide la disposición y las capacitancias.",
          "Los menús se abren en el valor actual, sin saltos y con más suavidad.",
          "Los autotransformadores introducidos por corriente abren en la página el mismo tipo que da el complemento AI.",
          "Una Um IEC como 123 kV se compara por su clase y ya no se señala como baja.",
          "En chats en chino, el complemento AI enumera en chino los datos que faltan.",
          "48 casos de autotransformador escritos como consultas reales, pusieron a prueba el selector; corrientes y escalones coinciden con el cálculo a mano.",
          "Un autotransformador con aislamiento a tierra indicado ya no pierde el aviso de resistencia de fijación por encima de 110 kV.",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "Vea cómo se calcula cada resultado",
      groups: [
        { kind: "new", items: ["Abra «Cálculo» para ver cómo se obtienen las corrientes, la tensión y la potencia de escalón, comparadas con los valores nominales del cambiador."] },
        { kind: "imp", items: [
          "El complemento AI se instala con un solo comando y enlaza la página con todo el cálculo.",
          "La dirección queda corta y al recargar se conserva lo que ha rellenado.",
          "Con el devanado de regulación en triángulo ya no se ofrece la posición Neutro.",
          "En el móvil las opciones se eligen como en el ordenador y son más fáciles de pulsar.",
          "Al cambiar de tipo, solo los valores que cambian pasan suavemente al nuevo.",
          "El esquema dibuja el devanado de regulación y las tomas con el mismo grosor.",
          "En la página del complemento, al pasar el ratón por los enlaces solo cambia el texto.",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "El complemento AI escribe todo el cálculo en LaTeX",
      groups: [
        { kind: "new", items: ["El complemento AI escribe en LaTeX la corriente nominal, la de toma mínima, la tensión y la potencia de escalón, y las compara con el tipo.", "Autotransformador, cambiador en el extremo MT del devanado serie: regule AT o MT."] },
        { kind: "imp", items: ["Cada aviso es más corto y cabe en una línea en todos los idiomas, más limpio.", "Los textos del esquema usan un mismo grosor de letra."] },
        { kind: "fix", items: ["El esquema a mitad de devanado ya no muestra en corto el devanado de regulación."] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "Vuelve la clase del selector, 60 casos de autotransformador probados",
      groups: [{ kind: "new", items: ["El panel lateral de Claude Code está en pruebas: cuando el complemento de selección con IA elige un modelo, la página del selector se abre al lado con ese resultado.", "Nueva etiqueta Faltan datos: aparece cuando un dato pendiente podría cambiar el modelo, como el aislamiento a tierra de un autotransformador.", "Vuelve la opción de clase del selector: elija la clase B, C, D o DE, o déjela en automático.", "Nueva tensión soportada a1 (entre la toma seleccionada y la preseleccionada), verificada con el catálogo de cada serie.", "La posición del cambiador incluye el centro del devanado, con la corriente y la tensión por toma de línea.", "Si un autotransformador no indica la posición, el complemento de selección con IA muestra la corriente y la tensión por toma de cada una para que usted confirme."] }, { kind: "imp", items: ["Sin clase del selector elegida, Um 170 kV toma ahora la clase C (antes D).", "En el extremo MT del devanado serie de un autotransformador, sin aislamiento a tierra indicado, se toma la clase de MT, como mínimo 170 kV.", "Cada valor rellenado automáticamente lleva su propio aviso, como la clase tomada de Um.", "Si la corriente o la tensión por toma del pedido se alejan mucho del cálculo, se revisan antes de dar un modelo.", "Las tensiones soportadas c1 y c2 del preselector solo se piden con regulación gruesa / fina.", "Los autotransformadores de 35 kV o menos pueden llevar un OLTC compuesto."] }, { kind: "fix", items: ["Se probó el programa de selección con 30 casos de autotransformador, y se corrigieron 5 problemas, como descripciones monofásicas que no se leían ([ver resultados](https://github.com/erict16/oltc-selector/issues/143)).", "Se probó el complemento de selección con IA con 30 casos atípicos de autotransformador planteados con palabras del usuario (monofásico 500 kV, ±16 tomas norma EE. UU., 765 kV…): todos correctos ([ver resultados](https://github.com/erict16/oltc-selector/issues/144)).", "Ya se lee un rango solo con tomas positivas (230+16×0.625%)."] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "Catálogo actualizado para doble puente VII y ajustes de interfaz",
      groups: [
        { kind: "imp", items: ["Los conmutadores de doble puente VII siguen la tabla B del catálogo 2024, junto con ajustes de orden y detalles de interfaz."] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "Correcciones tras 390 pruebas y retirada de la CLI independiente",
      groups: [
        { kind: "imp", items: ["Se ha retirado la herramienta CLI independiente; utilice la web o el complemento AI en su lugar.", "Se admiten los modelos de jaula trifásicos de 3000 A del catálogo."] },
        { kind: "fix", items: ["Se verificaron 390 casos y 451 claves del catálogo para corregir límites de selección y reconocimiento de tipos ([ver resultados](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)).", "Una corriente ligeramente superior al calibre sube al siguiente (350,01 A ya no elige 350 A) con un formato de corriente más limpio en los motivos, aplicando límites estrictos de tensión de escalón, potencia y aislamiento.", "Los conmutadores de jaula verifican las posiciones reales de servicio y ya no eligen un modelo de 17 posiciones cuando se piden 18.", "El complemento AI reconoce los modelos WDL del catálogo, rechaza códigos de toma inválidos incluso en tipos secos y de reactor, y conserva el extremo de línea y rangos asimétricos como +4/−12."] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "Diseño adaptable de la web y el complemento",
      groups: [{ kind: "imp", items: ["La web y el complemento se adaptan al ancho disponible, con texto y espaciado uniformes en móviles y transiciones más suaves en los menús y las barras de desplazamiento."] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "Pequeños ajustes de interfaz y desplazamiento más fluido",
      groups: [
        {
          kind: "imp",
          items: [
            "En pantallas anchas, al pasar el cursor o desplazar una columna aparece una barra fina que se oculta al detenerse.",
            "La página del plugin de IA es más limpia: incluye MCP general junto a los asistentes principales, la instalación manual se despliega con suavidad y los casos especiales recuperan su marca de agua.",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "Comprobación de aislamiento en todas las familias y columnas independientes",
      groups: [
        {
          kind: "imp",
          items: [
            "Más valores habituales, y Personalizado siempre a la vista; al cambiar de modelo solo se deslizan los caracteres que cambian.",
            "En pantallas anchas, las columnas de datos y resultados se desplazan por separado sin arrastrarse entre sí.",
            "El aislamiento interno y a tierra se comprueba ahora en todas las familias según su propio catálogo (compuestos, secos, exteriores, de reactancia y sin carga); en sin carga se ajusta la jaula a las posiciones y se pasa a aislamiento D cuando hace falta.",
          ],
        },
        {
          kind: "fix",
          items: [
            "En iPhone, tocar una opción ya no amplía la página, y hacer clic en el espacio vacío junto al campo cierra las opciones abiertas.",
            "Probamos 20 casos límite con Codex en ChatGPT Astra 6.3 Medium y corregimos el conteo de posiciones en tipo seco, los parámetros directos de aislamiento a tierra en el plugin de IA y los avisos de error para familias sin grado selector ([ver informe de pruebas](https://github.com/erict16/oltc-selector/issues/135)).",
            "Al rellenar el panel con IA, los pasos ± poco habituales (como ±2 en tipo seco), rangos grandes o clases Um no estándar ya no quedan en blanco, conservan el aislamiento a tierra y el panel lateral ya no se desplaza hacia un hueco vacío ni muestra doble barra.",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "Nueva página del plugin de IA: se instala con una sola instrucción",
      groups: [
        { kind: "imp", items: ["En la página del plugin de IA, elija su asistente, copie la instrucción de instalación en el chat y confirme. También hay comandos manuales y el paquete sin conexión de DeepSeek Harness.", "Desplácese para ver la demostración: copie una pregunta de ejemplo y vea el modelo elegido y el motivo.", "Paso (el cambio de tensión por toma) se elige entre los valores habituales o se escribe.", "El selector responde más rápido al cambiar valores o desplazarse."] },
        { kind: "fix", items: ["Aislamiento a tierra ya no aparece vacío con un valor poco habitual.", "Si el plugin de IA da solo Um 24 kV, la web muestra el mismo resultado que el chat."] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "El plugin ahora es compatible con cuatro agentes de IA",
      groups: [
        { kind: "new", items: ["El plugin ahora es compatible con cuatro agentes de IA, Claude Code, Codex, WorkBuddy y Antigravity. Una vez instalado, se selecciona directamente en el chat; la página del plugin DSH explica cómo instalarlo."] },
        { kind: "imp", items: ["Se probaron con el plugin DSH más de 20 casos de selección para condiciones especiales, y el uso del plugin en otros idiomas.", "Los reactores en derivación seleccionados con el plugin de IA dan ahora resultados más precisos.", "Se cambió la página del plugin DSH: se añadieron los ejemplos de casos especiales.", "Se cambió cómo el plugin DSH muestra un nuevo tipo: el anterior se desvanece y el nuevo aparece gradualmente, en lugar de cambiar de golpe."] },
        { kind: "fix", items: ["Se corrigió que el plugin DSH no funcionaba en DeepSeek Harness 0.3."] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "Llega el tema oscuro, y se probaron con el plugin DSH más de 30 casos de selección para condiciones especiales",
      groups: [
        { kind: "new", items: ["Llega el modo oscuro: seguir el sistema, claro u oscuro. El panel de selección del plugin DSH sigue el modo claro u oscuro de DeepSeek Harness."] },
        { kind: "imp", items: ["Se cambiaron muchos detalles de la selección tras probar un gran número de casos reales con el plugin DeepSeek Harness, entre ellos transformadores secos, reactores en derivación y autotransformadores regulados en el extremo de línea de MT.", "Se cambió la presentación del resultado en el móvil y en el plugin: más compacta, el tipo, las cargas y las posiciones caben en una pantalla.", "Se rediseñaron las páginas de MCP y del plugin DSH, con ejemplos de casos especiales y tres puntos sobre privacidad."] },
        { kind: "fix", items: ["Se corrigió el número de posiciones del conmutador para transformador seco (CVT): ±2 es 0905 (daba 0907) y ya no se da un tipo de más de nueve posiciones.", "Se corrigió el número de posiciones mostrado para un conmutador sin carga ±N (±2 son 5 posiciones).", "Se corrigió que la IA dimensionara un reactor en derivación como si fuera un transformador; ahora elige el conmutador HWDK para reactores.", "Se corrigieron algunos problemas en el móvil: el tipo de abajo a veces no aparecía, y algunos problemas de visualización en iPhone."] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "Mejor diseño en el móvil, el plugin DSH y el MCP",
      groups: [
        { kind: "new", items: ["Se añadió Dimensionar con: al elegir por corriente, indique si introduce la corriente nominal o la de la toma más baja."] },
        { kind: "imp", items: ["Se cambió el diseño en el móvil y en el plugin DSH: el resultado va primero y, al desplazarse, la barra inferior mantiene el tipo para copiarlo.", "Se cambió cómo se elige Entrada (por potencia o por corriente): ahora es una lista desplegable.", "Se cambió el desglose bajo el tipo: la clase del selector de un tipo combinado (la B de 72.5B) aparece aparte.", "Se cambió la nota para regulación inversora o gruesa-fina por encima de 110 kV: consulte con un ingeniero si hace falta la resistencia de fijación de potencial.", "Se cambiaron los nombres de tipo en el MCP: en chino va primero el nombre nacional y en inglés el de exportación, como en la web."] },
        { kind: "fix", items: ["Se corrigió que el número de potencia y la unidad MVA se superpusieran al abrir un enlace compartido."] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "Cambió la forma de introducir potencia y corriente",
      groups: [
        { kind: "imp", items: ["Cambió la forma de introducir la potencia y la corriente: escriba el número o elija un valor habitual."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Cambios menores",
      groups: [
        { kind: "imp", items: ["Se cambiaron algunos detalles del resultado y la instalación del MCP es más sencilla."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Se añadió dimensionar con la corriente nominal",
      groups: [
        { kind: "new", items: ["Se añadió la opción Dimensionar con: elija el cambiador con la corriente de la toma más baja o con la nominal."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Cambió el plugin de DeepSeek: el selector sigue la conversación",
      groups: [
        { kind: "imp", items: ["Cambió el plugin de DeepSeek: mientras habla con la IA el selector se abre solo y sigue cada tipo que elige la IA."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Llega el plugin para DeepSeek Harness",
      groups: [
        { kind: "new", items: ["Llega el plugin para DeepSeek Harness: cuando la IA ha elegido un tipo, abra el selector junto al chat, cambie los datos y envíelos para que la IA elija de nuevo. Sin conexión y sin precios."] },
        { kind: "imp", items: ["La línea de comandos y el MCP dan ahora nombres nacionales por defecto; pida a la IA los de exportación cuando los necesite.", "Se rediseñó la página MCP: pegue una configuración en Claude Code, WorkBuddy o Codex y funciona.", "Se añadió Aislamiento del devanado, donde se indica el nivel de aislamiento del devanado de regulación; el del cambiador lo sigue.", "Se quitó el grado del selector elegido a mano (B, C, D o DE); ahora sigue a Um o al aislamiento del devanado."] },
        { kind: "fix", items: ["Cambiaron las notas: lo que el programa elige por usted dice que se eligió automáticamente, una línea cada una."] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "Una interfaz MCP para su intranet",
      groups: [
        { kind: "new", items: ["Nueva interfaz MCP: los asistentes de IA de su intranet eligen directamente. Sin internet, sin precios, los mismos resultados que la web.", "Nueva página del MCP: cómo descargarlo, ejecutarlo en un servidor y conectar su asistente. Un archivo o una imagen Docker."] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "Nuevo diseño de la página de la CLI",
      groups: [
        { kind: "imp", items: ["La página de la CLI tiene un nuevo diseño: tres pasos (enviar una frase al asistente de IA, enviar los datos, obtener el tipo), más casos de selección, y ejemplos de comandos, opciones e instalación en pestañas."] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "Los autotransformadores pueden regularse en el neutro",
      groups: [
        { kind: "new", items: ["Posición del cambiador en autotransformadores: nueva opción «Neutro». Da un solo cambiador trifásico en estrella, con aislamiento a tierra de la clase del neutro. La corriente es la del devanado común; la corriente y la tensión de escalón se toman en la toma más desfavorable.", "Nuevo campo «Tensión regulada» (AT o MT), visible solo con un autotransformador regulado en el neutro. Una línea de licitación que dice «OLTC at neutral end» se reconoce sola.", "CLI: --kind auto --tap neutral, y la nueva opción --regulates hv|mv."] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "La clase del selector se calcula con sus tensiones soportadas",
      groups: [
        { kind: "new", items: ["Clase del selector: introduzca la tensión soportada LI y AC para a, b, c1 y c2, y la página calcula B, C, D o DE. También puede elegir la clase directamente.", "CLI: nuevas opciones --b-li, --b-ac, --c1-li, --c1-ac, --c2-li, --c2-ac y --grade."] },
        { kind: "imp", items: ["En el móvil, las casillas LI y AC quedan una al lado de la otra en una sola fila.", "Con una clase elegida, la selección se limita a los tipos que llevan letra de clase; si ninguno sirve, el error indica volver a poner la clase en Auto."] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "Mejores menús, tarjeta de resultado y páginas de ayuda",
      groups: [
        { kind: "imp", items: ["Los menús se abren justo bajo su control y las listas largas se desplazan; la tarjeta de resultado lleva el distintivo verde Margen holgado y barras de carga azules; la página de la CLI tiene una guía paso a paso y la de novedades muestra los commits de cada día.", "Las posiciones del cambiador y los términos usan los nombres normalizados en los seis idiomas; un autotransformador muestra menos avisos."] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "Salida de la CLI más corta y clara",
      groups: [
        { kind: "imp", items: ["La CLI da resultados más cortos y solo lista las suposiciones que pueden cambiar el tipo.", "En una ejecución en chino, los errores de la CLI salen primero en chino y luego en inglés."] },
        { kind: "fix", items: ["La CLI lee un grupo de conexión en minúsculas, como ynd11.", "Una línea que solo dice off-circuit ahora elige un cambiador sin carga.", "La CLI ahora da error si se indica --conn junto a una potencia, en vez de calcular mal la corriente sin avisar."] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "Una tarjeta de resultado más limpia",
      groups: [
        { kind: "imp", items: ["La tarjeta de resultado tiene la misma altura que el formulario, así que ambos terminan al mismo nivel.", "Desaparece la barra de aislamiento a tierra, que siempre marcaba cerca del 100 %.", "La CLI ya no tiene la opción --market. Indique el aislamiento a tierra con --earth-um."] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "Los ajustes erróneos dan un error claro",
      groups: [
        { kind: "fix", items: ["La CLI da error cuando las opciones se contradicen, por ejemplo aceite y vacío a la vez."] },
        { kind: "imp", items: ["La cabecera muestra la versión y enlaza a la CLI y a las notas de versión.", "Las tensiones soportadas a tierra se muestran bajo Um."] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "Avisos de actualización más rápidos, formulario más simple",
      groups: [
        { kind: "imp", items: ["Cada ejecución de la CLI busca una versión nueva y añade un aviso de una línea si la hay.", "Se quitan la caja para pegar y Copiar enlace sobre el formulario.", "Las notas de autotransformador usan palabras más sencillas."] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "Página rediseñada, y pegue una placa para rellenar el formulario",
      groups: [
        { kind: "new", items: ["Pegue una línea de placa o de licitación en el formulario y se rellena solo.", "Copiar enlace envía su selección actual a un colega.", "La CLI tiene --version y sugiere la opción correcta si escribe mal una."] },
        { kind: "fix", items: ["Un caso sin carga ya no sale fuera de catálogo cuando la lista tiene un tipo para él.", "Un código de tomas que no está en los esquemas del catálogo siempre lleva una nota.", "Los caracteres de ancho completo de una placa ahora se leen bien."] },
        { kind: "imp", items: ["Página rediseñada: el formulario es una sola lista, el resultado una tarjeta con barras de carga, y los colores y el icono son nuevos.", "Al imprimir solo sale la tarjeta de resultado."] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "La CLI avisa cuando hay una actualización",
      groups: [
        { kind: "new", items: ["La CLI busca una versión nueva como mucho una vez al día y le avisa para actualizar. Nunca se actualiza sola."] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "El tipo sigue sus datos al instante",
      groups: [
        { kind: "imp", items: ["El tipo se actualiza en cuanto cambia un valor. Ya no hay botón Seleccionar.", "La tarjeta de resultado pone la carga junto a la capacidad del tipo y muestra cuánto se usa.", "En el móvil, el tipo queda al pie de la pantalla, listo para copiar."] },
        { kind: "fix", items: ["En la CLI, el número de posiciones para grueso-fino o inversor ya no se sustituye por ±8.", "Un autotransformador dimensionado por corriente lleva ahora por defecto el cambiador en el extremo MT del devanado serie."] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "Página rediseñada: elija por tipo de transformador y posición",
      groups: [
        { kind: "new", items: ["Elija el tipo de transformador (dos devanados o autotransformador) y dónde va el cambiador (neutro, extremo de línea, extremo MT del devanado serie, línea de MT); la corriente, la tensión de escalón y el aislamiento a tierra salen de esa posición."] },
        {
          kind: "fix",
          items: [
            "Los autotransformadores toman el aislamiento del sistema de AT y solo cambiadores combinados; ya no aparecen tipos compuestos.",
            "Si no se indica el aislamiento del neutro, se dimensiona a Um 72.5 y se marca Verificar en OS; un neutro de clase 35 kV se marca igual.",
          ],
        },
        { kind: "imp", items: ["Página rediseñada: formulario y resultado lado a lado, con corriente, tensión de escalón, aislamiento a tierra y posición en vivo; diseño propio para móvil."] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "Página rediseñada: la tarjeta dice qué debe revisar ingeniería",
      groups: [
        { kind: "fix", items: ["Cuando el aislamiento supera todos los grados del selector, la página pide contactar con ingeniería en vez de dar un tipo DE.", "El porcentaje de escalón y el factor de seguridad aceptan decimales.", "Se quita la conexión Cualquiera para no contar de menos la tensión de escalón."] },
        { kind: "imp", items: ["Página rediseñada: el resultado ocupa un panel grande a la izquierda y el formulario queda a la derecha.", "La tarjeta marca lo que ingeniería debe confirmar, como una tensión de escalón que falta o una carga por encima de la capacidad."] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "Nuevo: SDZV de vacío con doble ruptura",
      groups: [
        {
          kind: "new",
          items: [
            "Está disponible la familia de vacío de doble corte SDZV, con tensión de paso de hasta 6000 V y una capacidad de paso de aproximadamente 1,5 veces la de SHZV.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Aceite y vacío son ahora límites estrictos: al elegir aceite no aparecen tipos de vacío, y cuando un régimen en vacío sobre la cuba supera a todos los tipos de vacío, la herramienta indica fuera de catálogo en lugar de sustituir un reactor en aceite.",
          ],
        },
        {
          kind: "imp",
          items: ["La guía del asistente ahora es un recorrido de tres pasos: instalar, enviar y obtener el tipo."],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "La habilidad del asistente tiene su propio repositorio",
      groups: [
        {
          kind: "imp",
          items: [
            "La skill del asistente pasa a su propio repositorio y la página del tutorial apunta directamente a él, así las actualizaciones llegan antes.",
          ],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "Correcciones de contactos y factor de seguridad",
      groups: [
        {
          kind: "fix",
          items: [
            "Un cambiador sin carga con número de contactos indicado ya no se interpreta por error como 17 posiciones.",
            "El factor de seguridad de la línea de comandos ahora es ×1.0 por defecto, igual que en la web.",
            "Las corrientes en las explicaciones se redondean, sin decimales interminables.",
          ],
        },
        {
          kind: "imp",
          items: ["El asistente enumera supuestos más completos, incluido el número de fases."],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "Cada ejecución indica los valores por defecto",
      groups: [
        {
          kind: "new",
          items: [
            "El asistente y la CLI le dicen qué datos no indicó y qué valores por defecto se usaron, tras cada ejecución.",
            "El asistente está publicado en los dos mercados de skills: WorkBuddy SkillHub y skillhub.cn.",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "El asistente estrena icono",
      groups: [
        {
          kind: "imp",
          items: [
            "El asistente incluye su icono, fácil de reconocer en el mercado de skills de WorkBuddy.",
          ],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "Manual del asistente reescrito",
      groups: [
        {
          kind: "imp",
          items: ["El manual del asistente se reescribió: la mitad superior para personas, la inferior para la IA."],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "El asistente entiende más datos",
      groups: [
        {
          kind: "imp",
          items: [
            "El asistente entiende más parámetros: tensión de paso, montaje (dentro del tanque, sobre el tanque, en seco), medio de conmutación (aceite o vacío) y número de fases.",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "Llegan la CLI y el asistente de IA",
      groups: [
        {
          kind: "new",
          items: [
            "Se publica la herramienta de línea de comandos oltc, con el mismo motor de selección que la web.",
            "Se estrena el Asistente de selección: envíe los datos del transformador a un asistente de IA y reciba el tipo.",
            "Basta indicar la potencia del transformador: la herramienta calcula la corriente máxima.",
            "Los cambiadores sin carga ofrecen los esquemas de conexión del catálogo: II inversión, IV lineal, V puente simple, VI Y-D, VII puente doble, VIII serie-paralelo.",
            "La tarjeta de resultado indica la construcción: compuesto, combinado, jaula o tambor.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Ya no aparecen tipos que no están en el catálogo ni en la lista de tipos, por ejemplo CM2 trifásico en triángulo.",
            "Los cambiadores en carga trifásicos combinados son solo para punto neutro; en triángulo o extremo de línea se pasa a tres unidades monofásicas.",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "Aceite o vacío, y ajustes en un clic",
      groups: [
        {
          kind: "new",
          items: [
            "El tipo de extinción es elegible: aceite o vacío.",
            "Preajustes de 66, 110 y 220 kV que rellenan un régimen típico con un clic.",
          ],
        },
        {
          kind: "imp",
          items: ["Formulario y resultado lado a lado a la misma altura; en pantallas anchas no hay que desplazarse para pulsar Seleccionar."],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "Primera versión",
      groups: [
        {
          kind: "new",
          items: ["Primera versión: introduzca los datos del transformador y obtenga un tipo que existe en el catálogo."],
        },
      ],
    },
  ],
  tr: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "Tipler broşüre göre yeniden denetlendi: yüksüz adet, kafes, yalıtım; CV ve SV kademe gerilimi",
      groups: [
        { kind: "imp", items: [
          "Uyarı eksik değeri söylüyor — Ototransformatörde toprağa yalıtım girilmemişse uyarı “Toprağa yalıtımı doğrulayın” der ve alanı açar.",
          "Kısa devre — Yapay zekâ eklentisi anahtardan geçen akımı denetler.",
          "Güncel yönergeler — Eklenti hep son sürümü okur, eski kopyayı bildirir.",
          "Kataloglar farklıysa uyarı — Çince ve İngilizce sınırlar ayrıldığında model yine verilir, not fabrikaya neyin sorulacağını söyler (CM2, CZ, SHZV, tambur).",
          "Daha çok tambur tipi — az görülenler de çıkar, fabrikaya sorma notuyla.",
          "Özel çalışma koşulları — ihale satırında ocak, redresör, soğuk yer veya ester yağı geçerse YZ eklentisi neyin ekleneceğini söyler; ocak trafosu gerçek azami akımla seçilebilir.",
        ] },
        { kind: "fix", items: [
          "Kaybolan girişler — yalıtım, sınıf, katsayı ve kademe gerilimi korunur.",
          "CV ve SV kademe gerilimi yüksekti — Sınır ±10’da 1320 V, ±11’de 1200 V’tur, 1400 V değil; 11 ve 12 lineer konumda da aynı.",
          "Çift köprülü kafes küçüktü — 6–11 konum için B kafes veriliyordu, buna yalnız 2013 kataloğu izin verir. Artık D veya E verilir.",
          "CMD D sınıfı fazla yüksekti — ayar sargısı boyunca darbe 490 kV'a kadar kabul ediliyordu; artık iki katalogdan düşüğü olan 460 kV.",
          "Tam sınırdaki değerler — sınıra eşit kademe gerilimi veya gücü sayfada aşım sayılıp bir büyük model veriliyordu. Artık tam yeten model verilir.",
          "#182 Yüksüz tipte yanlış faz sayısı — Tek fazlı transformatör artık tek fazlı ünite alır. Her WLG iki faz içindir; üç adet önerilmez ve fazlar arası yalıtım denetlenir.",
          "#188 Yanlış kafes yalıtımı — VII, VIII ve bazı B kafesleri artık broşüre uyar. Sınıra yakın durumda tip yetersiz kalabiliyordu.",
          "HWDK — Artık vakumlu olarak gösterilir; yağ seçilince önerilmez.",
          "#190 Tip çıkmayınca yanlış neden — Akım sınırı düşük yazılıyor, yüksüz tipte sınırı aşan toprağa yalıtım Um sorunu gibi gösteriliyordu. Artık gerçek sınır belirtilir.",
          "#183 WSG anma akımını aşıyordu — Sınır artık 1000 A ve yıldız bağlantı korunur. 800 A üzerinde yalnızca tambur istenirse önerilir.",
          "#187 Özel kontaklar standart sayılıyordu — Yalnızca broşürdekiler standarttır; listedeki özel kontaklar için şema kontrolü istenir.",
          "#184 Tambur uçları değişiyordu — İstediğiniz uç düzeninde tip yoksa artık belirtilir.",
          "#171 Kafes boyu eksik tipler — Listeye eksik harfler eklendi; eksik tipler önerilmez.",
          "#193 Üç fazlı HWDK — tip artık broşürdeki gibi Y veya D taşıyor.",
          "#192 CMD 1200 A — broşürde değeri yok, artık fabrika onayı isteniyor.",
          "#197 Yetersiz kademe — tip denetimi artık gereken ve en fazla sayıyı yazıyor.",
          "Yanlış güncelleme hatası — Yalnız Claude Code masaüstü varken artık çıkmaz.",
          "Değiştirilen tip kayboluyordu — AI asistanı artık seçtiğiniz tipi okur.",
          "DSH paneli güncellemede bozuluyordu — artık yeniden başlatana dek çalışır.",
          "Yalıtım çizimi — Kaba/ince ve tek fazlı OCTC broşüre göre düzeltildi.",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "İki hareketli tema; tip seçiminde çok sayıda düzeltme ve iyileştirme; affectUI ile yeniden yazılan, daha rahat kullanılan sayfa",
      groups: [
        { kind: "new", items: [
          "Sığ ve derin deniz temaları — harflerden köpekbalıkları, denizanaları ve bir dalgıç sayfanın arkasında yüzer. Sağ üstten seçin.",
          "Akımdan MVA’ya dönüş — anma akımını veya en düşük kademe akımını girip MVA seçince güç aynı çalışma için hesaplanır.",
          "Tek fazda bir ünitenin gücü — 3 ile çarpmak gerekmez; V/v için üçgen.",
          "Tip yoksa ne değişmeli — aşım ve tip veren tek değişiklik yazılır.",
        ] },
        { kind: "imp", items: [
          "Etiketle aynı sıra — üç grup: transformatör, yalıtım, çalışma. Yukarıdan aşağı doldurun; girdiğiniz değerler varsayılanlardan koyu görünür.",
          "Müşteri dayanımları tek tek — sargı şemasının yanına girilir; Um, seçici sınıfı ve kafes boyutu da doğrudan seçilebilir.",
          "Anma akımı yine ×1.2 — en düşük kademeye yetmezse uyarı verilir.",
          "DeepSeek Harness’te dil ve tema — seçim yaparken değiştirilebilir.",
          "Sipariş formunda işaretli değerler — yapay zekâ emin değilse sorar.",
          "Yapay zekâ yanıtları daha anlaşılır — önce tip ve gerekçesi; sonra varsayımlar, tipi neyin değiştireceği ve eksik veriler.",
          "Sıra dışı koşullarla test — tam sınırdaki değerler, az kullanılan bağlantılar ve tek fazlı gruplar: sayfada 87 deneme. [Test kaydı](https://github.com/erict16/oltc-selector/issues/179).",
        ] },
        { kind: "fix", items: [
          "SV ve HWDK değerleri fazla yüksekti — kataloğa göre düşürüldü, düşük kalan SHZVG yükseltildi. Eski sonuçları yeniden kontrol edin.",
          "#165 WSG tipi yanlış çıkıyordu — IV ve V bağlantısının kontak kodu ile 6 kademeye verilen 6×5 düzeltildi; kullandığınız tipleri kontrol edin.",
          "#167 CVT 200 A tek fazlı öneriliyordu — artık yalnızca üç fazlı; anma değerini fabrikaya doğrulatmanız istenir.",
          "#168 CZ 600 A sınırı aşıyordu — 72,5 kV ve 17 kademeye kadar çıkıyordu; artık en çok 40,5 kV ve 9 kademe, fabrika onayı uyarısıyla.",
          "#172 Sayfa ve yapay zekâ farklı tip verdi — kademe gerilimi yokken sohbetten açılan sayfa tipi değiştiriyordu; artık aynı, eksik değer sorulur.",
          "#175 Kuru tipte ters ayar — CVT ve CZ kataloglarında yalnızca doğrusal ayar var, kuru tip artık böyle başlar; başkası için fabrikaya danışın.",
          "#178 Y-D ve seri-paralel kademe sayısı — bu boşta değiştiriciler 2 kademeli, eskiden 5 için veriliyordu; kullandığınız tipleri kontrol edin.",
          "Tek fazlı üniteye üç fazlı tip — yapay zekâ ile seçimde artık her transformatöre bir değiştirici verilir; grup için üç adet gerektiği belirtilir.",
          "#181 DeepSeek Harness’te tip çıkmıyordu — seçim yeniden çalışıyor; veriler okunamazsa durup yeniden gönderilmesini ister.",
          "#158 Tek deneyle düşük sınıf — yalnızca LI veya AC girmek otomatik sınıfı artık düşürmez; seçilen Um yetersizse otomatik seçime dönülür.",
          "OCTC kafesi değişiyordu — belirtilen kontak artık korunur; kafes farklıysa açıklığı kontrol etmeniz istenir.",
          "OCTC’de OLTC kademeleri — artık yaygın ±2 × 2.5 % ile başlar.",
          "Yüksek akımda OCTC çıkmıyordu — ±3 ve üzeri kademeli 10 kV sargıda artık notuyla 72.5 kV kafes tipi seçilir.",
          "#170 Tip yok, neden yok — artık gerilim, kademe veya akım yazılır.",
          "Yanlış aralık uyarısı — seçilen kademeye bakar; ±6 × 4 % uyarı vermez.",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "Yapay zekâ seçim eklentisi 150 özel durumda denendi",
      groups: [
        { kind: "imp", items: [
          "Yapay zekâ ile seçim — 150 örnekte tip seçimi ve kontrolü, dayanım, kademe yeri, yapı ve enerjisiz değiştirici kafes çapı sınandı. [Test sonuçları](https://github.com/erict16/oltc-selector/issues/157).",
          "Telefon — Daha akıcı kaydırın ve tek dokunuşla sayfa başına dönün.",
        ] },
        { kind: "fix", items: [
          "Konum ve akım — Nötr tarafındaki bağlantı netleştirilir. Nötrden ayarlı ototransformatörde üçüncül sargı yüklüyse en yüksek geçiş akımı istenir.",
          "Komşu kademeler — SHZVG, CVT 160 A ve CZ 500 A için a1 kontrol edilir. Bağlantıya uygulanmayan dayanım değerleri belirtilir.",
          "Yalıtım — Um artışı açıklanır ve iç yalıtım seçici sınıfından ayrılır. Gerilim uyuşmazsa öneri durdurulur.",
          "Mevcut tip — Bileşik ve birleşik yapılar ayırt edilir. Enerjisiz değiştiricide dayanım, konum sayısı ve belirtilen kafes çapı kontrol edilir.",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "Girişler yeniden gruplandı: güç/akım ve kademe ayrı bölümlerde",
      groups: [
        { kind: "imp", items: [
          "Güç/akım ve kademe ayrımı — Eski Görev grubu Güç / Akım ve Kademe olarak ayrıldı; akım güvenlik katsayısı artık güç ve akım girişlerinin hemen yanında yer alır.",
          "Kademe sırası ve faz — Adım artık ± kademe sayısının hemen ardından gelir, orta konumlar sona alınır; Faz ise Kademe değiştirici grubuna taşınır.",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "Ayrılmış yalıtım girişi, web veri kontrolü ve sayfa iyileştirmeleri",
      groups: [
        { kind: "new", items: [
          "Doğrudan toprak dayanımı — Sayfada Yalıtım seviyesi artık sargıyla birlikte toprak LI / AC girişini de kabul eder; manuel Um hesabı gerekmez.",
          "Alt sınır olarak Anahtar Um — Sayfada Anahtar Um artık Anahtar bölümünde yer alır ve daha yüksek dayanım girildiğinde otomatik yükselir.",
          "Web sayfasında veri kontrolü — Seçim motorunun veri denetimleri artık web sayfasında da çalışır; ters LI / AC, a'dan büyük a1 veya olağandışı oranlar sonuç kartında işaretlenir.",
          "Etkileşimli tip vurgulaması — Sayfada tip kodunun veya kırılım hücrelerinin üzerine gelindiğinde eşleşen parça birlikte yanar.",
          "Kartta boyuna dayanım (a) — Sayfada sonuç kartı seçici sınıfına göre güncellenen boyuna yıldırım ve şebeke dayanımını (a) gösterir.",
          "Onaylı varsayılana sıfırlama — Sayfada sol üst başlığa tıklamak değerleri varsayılana döndürür; değişiklik varsa yanlışlıkla silinmemesi için önce onay ister.",
        ] },
        { kind: "imp", items: [
          "a1 doğrulaması ve doğrulanmış öncelik — Seçim motoru artık a1 dayanımını da doğrular ve verisi doğrulanmış serileri her zaman öne alır.",
          "Akıcı şema ve sayfa etkileşimi — Sayfada şema yumuşak geçer, diller arası kaymaz ve Kullan’a tıklamak yukarı kaydırır.",
          "Eklenti güncelleme komutları — AI eklentisi kılavuzuna her platform için komut satırı güncelleme talimatları eklendi.",
        ] },
        { kind: "fix", items: [
          "Motor ve animasyon düzeltmeleri — Seçim motoru belirsiz 'nötr tarafı' satırlarında onay ister ve tek fazlı ×3 uyarısını yinelemez; sayfada tip animasyonu sarsıntısız oturur.",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "Ototrafo Um uyarısı netleştirildi, veri kontrolü ve düzeltmeler eklendi",
      groups: [
        { kind: "new", items: [
          "AI eklentisi ters AC/LI veya 3× MVA gibi hatalı müşteri verilerini bildirir.",
        ] },
        { kind: "imp", items: [
          "Ototrafo toprak Um uyarısı yalnız YG sınıfı altında çıkar, seçilince gider.",
          "10–22 ve 275–500 kV, 25 MVA, 350 A ile tek fazda 3 fazlı grup gücü eklendi.",
          "Hesap adımları geniş ekranda açık gelir; dar ekranda ve panelde kapalıdır.",
        ] },
        { kind: "fix", items: [
          "Tek yönlü kademe, OCTC nötr BIL ve ardışık AI eklenti hesapları düzeltildi.",
          "AI eklentisi ve yan panel kademe, ototrafo konumu, ad ve koyu temada eşit.",
          "Sayı düzenleme, yalıtım silmede kapanma, yazdırma ve şema sıçraması giderildi.",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "Beş dilde metinler yenilendi ve seçim mantığı düzeltildi",
      groups: [
        { kind: "imp", items: [
          "İngilizce ve dört dildeki uyarı, hata ve alt bilgi metinleri yenilendi.",
          "Model ayrımında Y ve D, Yıldız noktası ve Fazlar yalıtımlı olarak yazıldı.",
        ] },
        { kind: "fix", items: [
          "İki sargılılarda toprağa dayanım değerlerinden Um doğrudan belirlenir.",
          "Sargı ortasında Um varsayılan sayılır ve diğer Um sınıfları listelenir.",
          "1 ve 2 fazlı güç girişine uyarılar eklendi, eksik çeviriler tamamlandı.",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "Şema ve renk iyileştirmeleri, dayanım gerilimi düzeltmeleri",
      groups: [
        { kind: "imp", items: [
          "Orta genişlikte bağlantı şeması sağ alanı dengeli biçimde doldurur.",
          "Yük çubukları daha sakin mavidir, sürüm grafiği gök mavisine döndü.",
          "Üst boşluk daraltıldı, alternatiflerde yalnız Kullan kaldı, alt kısım ortalandı.",
        ] },
        { kind: "fix", items: [
          "Kaba/ince dışına çıkınca c1 ve c2 temizlenir, gizli biçimde etkide kalmaz.",
          "İki fazlı üniteler artık b ve c2 denetler; tek faza geçince temizlenir.",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "Seçici sınıfı, mobil kaydırma takılması ve formül hizası düzeltildi",
      groups: [
        { kind: "fix", items: [
          "Kompound, dıştan, kuru veya reaktör seçilince seçici sınıfı temizlenir.",
          "Telefonda kaydırırken tüm sayfa yeniden çizilmez, akış daha pürüzsüzdür.",
          "Safari'de kesirler, eşittir işaretleri ve sonuçlar aynı taban çizgisindedir.",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "Yapay zekâ eklentisinde daha kısa yanıtlar ve yeni video",
      groups: [
        { kind: "imp", items: [
          "AI eklentisi yanıtlarda web bağlantısı vermez; hesap panelde veya webde.",
          "Yeni yapay zekâ eklentisi videosunda DeepSeek Harness yerine Antigravity kullanılıyor ve hesaplama adımları da gösteriliyor.",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "Daha isabetli ototransformatör seçimi, daha sade bir sayfa",
      groups: [
        { kind: "new", items: [
          "OG hattında kademe değiştiricisi olan ototransformatörde artık «Ayarlanan taraf» var: YG seçilince akım her kademede aynı, kademe gerilimi en üst kademede alınır.",
        ] },
        { kind: "imp", items: [
          "Ototransformatörde belirtilen toprağa karşı dayanım artık Um’yi belirler, her seferinde 170 kV değil.",
          "330 kV ve üzeri nötr kademelerinde, ototransformatörler dahil, Um 170 kV’a kadar seçici sınıfı bir kademe yükselir.",
          "Sayfa tek bir gri ve tek bir mavi kullanır; koyu modun zemin, yazı ve vurgu renkleri yenilendi.",
          "AI eklentisiyle tek fazlı gruplar, YG hat ucu kademeleri ve ABD tipi azaltılmış güç doğru girilir.",
          "Diğer seçeneklerdeki her tipin yanında o tipe geçen «Kullan» var.",
        ] },
        { kind: "fix", items: [
          "Potansiyel direnci notu sargı yerleşimini ve kapasitansları istiyor.",
          "Açılır menüler geçerli değerde sıçramadan açılıyor, daha akıcı kapanıyor.",
          "Akımla girilen ototransformatörler sayfada AI eklentisinin verdiği tipi açar.",
          "123 kV gibi bir IEC Um’si sınıfına göre karşılaştırılır, artık yanlışlıkla düşük denmez.",
          "Çince sohbetlerde AI eklentisi eksik bilgileri Çince listeler.",
          "Gerçek sorgular gibi yazılmış 48 ototransformatör durumu, seçiciyi zorladı; tüm akım ve kademe gerilimleri el hesabıyla uyuşuyor.",
          "Toprağa karşı dayanımı belirtilen ototransformatör, 110 kV üstündeki potansiyel direnci notunu artık kaybetmez.",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "Her sonucun nasıl hesaplandığını görün",
      groups: [
        { kind: "new", items: ["Akımların, kademe geriliminin ve kademe gücünün nasıl hesaplandığını ve anma değerleriyle karşılaştırmasını görmek için «Hesaplama» bölümünü açın."] },
        { kind: "imp", items: [
          "AI eklentisi tek komutla kurulur ve tüm hesabın olduğu sayfanın bağlantısını verir.",
          "Adres kısa kalır, sayfa yenilendiğinde girdiğiniz değerler korunur.",
          "Ayar sargısı üçgen olduğunda Nötr artık konum olarak sunulmuyor.",
          "Telefonda seçenekler bilgisayardaki gibi açılır ve dokunması daha kolaydır.",
          "Tip değişince yalnızca değişen değerler yumuşakça yenisine geçer.",
          "Bağlantı şemasında ayar sargısı ve kademe uçları aynı kalınlıkta çizilir.",
          "Eklenti sayfasında fareyle bağlantıların üzerine gelince yalnızca yazının rengi değişir.",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "AI eklentisi tüm hesabı LaTeX formülleriyle yazıyor",
      groups: [
        { kind: "new", items: ["AI eklentisi anma akımını, en düşük kademe akımını, kademe gerilimini ve gücünü LaTeX ile yazar, sonra tipin değerleriyle karşılaştırır.", "Ototrafoda değiştirici seri sargının OG ucundaysa YG veya OG ayarı seçilebilir."] },
        { kind: "imp", items: ["Her uyarı kısaldı ve her dilde tek satıra sığar, liste daha düzenli görünür.", "Şemadaki yazılar artık aynı kalınlıkta."] },
        { kind: "fix", items: ["Sargı ortası şemasında ayar sargısı artık kısa devre gibi çizilmiyor."] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "Seçici sınıfı geri geldi, 60 ototransformatör durumu test edildi",
      groups: [{ kind: "new", items: ["Claude Code yan paneli testte: AI seçim eklentisi model seçince seçici sayfası yanında o sonuçla açılır.", "Yeni Ek veri gerekli etiketi, eksik bir değer modeli değiştirebilecekse görünür; örneğin ototransformatörün toprağa yalıtımı.", "Seçici sınıfı seçeneği geri geldi: B, C, D veya DE sınıfını seçin ya da otomatik bırakın.", "Yeni a1 dayanımı (seçili ve ön seçili kademe arası), her serinin kataloğuna göre kontrol edilir.", "Kademe değiştirici konumuna sargı ortası eklendi; akım ve kademe gerilimi hat ucu gibi hesaplanır.", "Ototransformatör tanımında konum yoksa AI seçim eklentisi onaylamanız için her konumun akım ve kademe gerilimini listeler."] }, { kind: "imp", items: ["Seçici sınıfı seçilmezse Um 170 kV artık C sınıfı alır (önce D).", "Ototransformatörde seri sargının OG ucunda toprağa yalıtım verilmemişse OG sınıfı alınır, en az 170 kV.", "Otomatik doldurulan her değerin kendi uyarısı vardır, örneğin Um'den alınan sınıf.", "Siparişteki akım veya kademe gerilimi hesaptan çok farklıysa, model verilmeden önce kontrol edilir.", "Ön seçici c1 ve c2 dayanımı yalnızca kaba / ince ayarda sorulur.", "35 kV ve altındaki ototransformatörler kompound OLTC alabilir."] }, { kind: "fix", items: ["Seçim programı 30 ototransformatör durumuyla test edildi; okunamayan tek fazlı tanımlar gibi 5 sorun düzeltildi ([test sonuçları](https://github.com/erict16/oltc-selector/issues/143)).", "AI seçim eklentisi, kullanıcının kendi sözleriyle sorulan 30 olağan dışı ototransformatör durumuyla test edildi (tek fazlı 500 kV, ABD ±16 kademe, 765 kV…): hepsi doğru ([test sonuçları](https://github.com/erict16/oltc-selector/issues/144)).", "Yalnızca artı kademeli aralık (230+16×0.625%) artık okunuyor."] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "Çift köprü VII için güncel katalog ve arayüz dokunuşları",
      groups: [
        { kind: "imp", items: ["Çift köprü VII yüksüz değiştiriciler 2024 katalog B kafesini kullanır; orta konum sırası ve arayüz ayrıntıları iyileştirildi."] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "390 durum testiyle sınır düzeltmeleri ve bağımsız CLI'nin kaldırılması",
      groups: [
        { kind: "imp", items: ["Bağımsız CLI aracı kaldırıldı; bunun yerine web sayfasını veya AI eklentisini kullanın.", "Katalogdaki üç fazlı 3000 A kafes tipi yüksüz kademe değiştiriciler desteklenir."] },
        { kind: "fix", items: ["390 işletme durumu ve 451 katalog kaydı doğrulanarak sınır seçimi ve tip tanıma hataları düzeltildi ([test sonuçlarını gör](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)).", "Anma akımını az da olsa aşan değerler bir üst kademeye çıkar (350,01 A artık 350 A seçmez), gerekçelerdeki akım gösterimi sadeleşti ve kademe gerilimi, gücü ile yalıtım üst sınırları sıkı denetlenir.", "Kafes tipi yüksüz değiştiriciler gerçek işletme konumlarına göre seçilir; 18 konum istendiğinde artık 17 konumlu model önerilmez.", "AI eklentisi katalogdaki WDL tiplerini tanır, kuru tip ve reaktör modelleri dahil geçersiz kademe kodlarını reddeder ve panelde hat ucu ile +4/−12 gibi asimetrik aralıkları korur."] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "Web sitesi ve eklenti için esnek düzen",
      groups: [{ kind: "imp", items: ["Web sitesi ve eklenti pencere genişliğine uyum sağlıyor, telefonda form yazıları ve aralıkları tutarlı hale geliyor, menü ve kaydırma çubuğu geçişleri yumuşuyor."] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "Küçük arayüz dokunuşları ve daha akıcı geniş ekran kaydırma",
      groups: [
        {
          kind: "imp",
          items: [
            "Geniş ekranda hangi sütunun üzerine gelinir veya kaydırılırsa kenarında ince bir kaydırma çubuğu belirir ve durunca gizlenir.",
            "Yapay zekâ eklenti sayfası sadeleştirildi: Genel MCP ana asistan eklentilerinin yanında yer alır, el ile kurulum yumuşakça açılıp kapanır ve özel koşul örnekleri filigranlı görünümüne döndü.",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "Tüm ailelerde yalıtım denetimi ve bağımsız iki sütun kaydırma",
      groups: [
        {
          kind: "imp",
          items: [
            "Daha çok sık kullanılan değer, Özel her zaman görünür; yeni tipte yalnızca değişen kısım yumuşakça kayar.",
            "Geniş ekranda giriş ve sonuç sütunları birbirini çekmeden ayrı ayrı kaydırılır.",
            "İç ve toprak yalıtım denetimleri tüm aileleri kapsar (kompound, kuru, dış, reaktör, yüksüz); yüksüzde kafes çapı ve D yalıtımı otomatik seçilir.",
          ],
        },
        {
          kind: "fix",
          items: [
            "iPhone'da seçeneğe dokunmak artık yakınlaştırmıyor ve alan yanındaki boşluğa tıklamak açık seçenekleri kapatıyor.",
            "Codex ile ChatGPT Astra 6.3 Medium üzerinde 20 zorlu koşul test edildi; kuru tip kademe sayısı, yapay zekâ eklentisinde doğrudan toprağa dayanım girişi ve seçici sınıfı olmayan ailelerin hata metni düzeltildi ([test raporunu gör](https://github.com/erict16/oltc-selector/issues/135)).",
            "Yapay zekâ paneli doldururken alışılmadık ± kademeleri (kuru tipte ±2 gibi), büyük aralıklar veya standart dışı Um sınıfları artık boş görünmüyor, toprağa dayanım değerlerini koruyor ve yan panel altbilginin altına boşluk veya çift kaydırma çubuğu açmıyor.",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "Yeni yapay zekâ eklentisi sayfası: tek komutu kopyalayın, kurulum tamam",
      groups: [
        { kind: "imp", items: ["Yapay zekâ eklentisi sayfasında asistanınızı seçin, kurulum komutunu sohbete kopyalayın ve onaylayın. Elle kurulum komutları ve DeepSeek Harness çevrimdışı paketi de orada.", "Seçim demosu için aşağı kaydırın: örnek soruyu kopyalayın, seçilen tipi ve gerekçesini görün.", "Adım (kademe başına gerilim değişimi) sık kullanılan değerlerden seçilebilir ya da elle yazılabilir.", "Seçici, değer değiştirirken ve kaydırırken daha hızlı tepki veriyor."] },
        { kind: "fix", items: ["Toprağa yalıtım, alışılmadık bir değerde artık boş görünmüyor.", "Yapay zekâ eklentisi yalnızca Um 24 kV verdiğinde web sayfası sohbetteki sonucun aynısını gösteriyor."] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "Eklenti artık dört AI agent'ı destekliyor",
      groups: [
        { kind: "new", items: ["Eklenti artık dört AI agent'ı destekliyor, Claude Code, Codex, WorkBuddy ve Antigravity. Kurulduktan sonra seçim doğrudan sohbette yapılır; kurulum DSH eklenti sayfasında."] },
        { kind: "imp", items: ["DSH eklentisiyle 20'den fazla özel koşul seçimi denendi ve eklentinin başka dillerde kullanımı test edildi.", "AI eklentisiyle şönt reaktör seçimi artık daha doğru sonuç veriyor.", "DSH eklenti sayfası değiştirildi: özel durum örnekleri eklendi.", "DSH eklentisinin yeni tipi gösterme şekli değiştirildi: eski tip yavaşça kaybolur, yenisi yavaşça belirir; artık birden değişmez."] },
        { kind: "fix", items: ["DSH eklentisinin DeepSeek Harness 0.3'te çalışmaması düzeltildi."] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "Koyu tema geldi; DSH eklentisiyle 30'dan fazla özel koşul seçimi denendi",
      groups: [
        { kind: "new", items: ["Koyu tema geldi: sisteme uy, açık veya koyu. DSH eklentisindeki seçim paneli DeepSeek Harness'in açık veya koyu temasını izliyor."] },
        { kind: "imp", items: ["DeepSeek Harness eklentisiyle kuru tip trafolar, şönt reaktörler ve OG hat ucundan ayarlı oto trafolar dahil çok sayıda gerçek durum denendi ve seçimin birçok ayrıntısı değiştirildi.", "Telefonda ve eklentide sonucun düzeni değiştirildi: daha sıkı; tip, yükler ve kademeler tek ekrana sığıyor.", "MCP ve DSH eklentisi sayfaları yeniden tasarlandı; özel durum örnekleri ve üç gizlilik maddesi eklendi."] },
        { kind: "fix", items: ["Kuru tip kademe değiştiricinin (CVT) kademe sayısı düzeltildi: ±2, 0905'tir (0907 veriyordu) ve dokuz kademeden fazlası verilmiyor.", "Yüksüz ±N için gösterilen kademe sayısı düzeltildi (±2, 5 kademedir).", "Yapay zekânın şönt reaktörü trafo gibi seçmesi düzeltildi; artık reaktör için HWDK kademe değiştiricisini seçiyor.", "Telefondaki bazı sorunlar düzeltildi: alttaki tip bazen görünmüyordu ve iPhone'da bazı görüntü sorunları vardı."] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "Telefon, DSH eklentisi ve MCP arayüzü güçlendirildi",
      groups: [
        { kind: "new", items: ["Seçim akımı eklendi: akıma göre seçerken girdiğiniz akımın anma akımı mı en düşük kademe akımı mı olduğunu seçin."] },
        { kind: "imp", items: ["Telefon ve DSH eklentisi düzeni değiştirildi: sonuç en üstte; kaydırırken alttaki çubuk tipi gösterir, kopyalayabilirsiniz.", "Giriş (güce veya akıma göre) seçimi değiştirildi: artık açılır liste.", "Tipin altındaki açıklama değiştirildi: birleşik tipteki seçici sınıfı (72.5B'deki B) ayrı gösterilir.", "110 kV üzeri ters veya kaba-ince ayar notu değiştirildi: potansiyel bağlama direnci gerekip gerekmediğini bir mühendise sorun.", "MCP'deki tip adları değiştirildi: web sayfasındaki gibi Çince sohbette önce yerli ad, İngilizce sohbette önce ihracat adı verilir."] },
        { kind: "fix", items: ["Paylaşılan bir bağlantı açıldığında güç sayısı ile MVA biriminin üst üste binmesi düzeltildi."] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "Güç ve akım girişi değiştirildi",
      groups: [
        { kind: "imp", items: ["Trafo gücü ve akım girişi değiştirildi: sayıyı yazın ya da sık kullanılan bir değeri seçin."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Küçük değişiklikler",
      groups: [
        { kind: "imp", items: ["Sonuçta birkaç ayrıntı değiştirildi ve MCP kurulumu kolaylaştırıldı."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Anma akımına göre seçim eklendi",
      groups: [
        { kind: "new", items: ["Seçim akımı seçeneği eklendi: değiştiriciyi en düşük kademe akımına veya anma akımına göre seçin."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "DeepSeek eklentisi değiştirildi: seçici sohbeti takip eder",
      groups: [
        { kind: "imp", items: ["DeepSeek eklentisi değiştirildi: yapay zekâyla konuşurken seçici kendiliğinden açılır ve yapay zekânın her seçimini izler."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "DeepSeek Harness eklentisi yayında",
      groups: [
        { kind: "new", items: ["DeepSeek Harness eklentisi yayında: yapay zekâ tipi seçince seçiciyi sohbetin yanında açın, verileri değiştirin ve yeniden seçmesi için geri gönderin. İnternet gerekmez, fiyat yok."] },
        { kind: "imp", items: ["Komut satırı ve MCP artık varsayılan olarak yurt içi adları veriyor; ihracat adları gerektiğinde yapay zekâya söyleyin.", "MCP sayfası yeniden tasarlandı: Claude Code, WorkBuddy veya Codex'e tek bir yapılandırma yapıştırın, çalışır.", "Ayar sargısının yalıtım seviyesinin girildiği Sargı yalıtımı eklendi; değiştiricinin yalıtımı ona göre belirlenir.", "Elle seçilen seçici sınıfı (B, C, D veya DE) kaldırıldı; artık Um'ye veya sargı yalıtımına göre belirlenir."] },
        { kind: "fix", items: ["Notlar değiştirildi: programın sizin yerinize seçtiği her şey otomatik seçildiğini söyler, her biri tek satır."] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "Kurum içi ağ için MCP arayüzü",
      groups: [
        { kind: "new", items: ["Yeni MCP arayüzü: kurum içi ağdaki yapay zekâ asistanları seçimi doğrudan yapar. İnternet gerekmez, fiyat yok, sonuçlar web sayfasıyla aynı.", "Yeni MCP sayfası: indirme, sunucuda çalıştırma ve asistanı bağlama adımları. Tek dosya ya da Docker imajı."] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "CLI sayfası için yeni görünüm",
      groups: [
        { kind: "imp", items: ["CLI sayfası yeniden tasarlandı: üç adım (yapay zekâ asistanına tek bir cümle gönderin, verileri gönderin, tipi alın), daha fazla seçim örneği; komut örnekleri, seçenekler ve kurulum sekmelerde."] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "Ototransformatörler nötr ucundan ayarlanabilir",
      groups: [
        { kind: "new", items: ["Ototransformatörde kademe değiştirici konumu: yeni “Nötr” seçeneği. Tek bir üç fazlı yıldız noktası kademe değiştirici verir; toprağa yalıtım nötr sınıfına göredir. Akım ortak sargı akımıdır; akım ve kademe gerilimi en elverişsiz kademede alınır.", "Yeni “Ayarlanan taraf” alanı (YG veya OG), yalnızca nötrden ayarlanan ototransformatörde görünür. “OLTC at neutral end” yazan şartname satırı kendiliğinden tanınır.", "CLI: --kind auto --tap neutral ve yeni --regulates hv|mv seçeneği."] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "Seçici sınıfı, girdiğiniz dayanım değerlerinden hesaplanır",
      groups: [
        { kind: "new", items: ["Seçici yalıtım sınıfı: a, b, c1 ve c2 için LI ve AC dayanım değerlerini girin, sayfa B, C, D veya DE sınıfını hesaplar. Sınıfı yine kendiniz de seçebilirsiniz.", "CLI: yeni --b-li, --b-ac, --c1-li, --c1-ac, --c2-li, --c2-ac ve --grade seçenekleri."] },
        { kind: "imp", items: ["Telefonda LI ve AC kutuları tek satırda yan yana durur.", "Sınıf elle seçildiğinde yalnızca sınıf harfi taşıyan tipler arasından seçim yapılır; uygun tip yoksa hata, sınıfı Otomatik'e geri almanızı söyler."] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "Daha iyi menüler, sonuç kartı ve yardım sayfaları",
      groups: [
        { kind: "imp", items: ["Menüler kendi kontrolünün hemen altında açılır ve uzun listeler kayar; sonuç kartında yeşil Geniş pay rozeti ve mavi yük çubukları var; CLI sayfasında adım adım bir rehber, sürüm notlarında her günün commit'leri var.", "Kademe değiştirici konumları ve terimler altı dilde de standart adları kullanır; ototransformatör daha az uyarı gösterir."] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "Daha kısa ve okunur CLI çıktısı",
      groups: [
        { kind: "imp", items: ["CLI daha kısa sonuç verir ve yalnızca tipi değiştirebilecek varsayımları listeler.", "Çince çalıştırmada CLI hataları önce Çince, sonra İngilizce gelir."] },
        { kind: "fix", items: ["CLI küçük harfli bağlantı grubunu okur, örneğin ynd11.", "Yalnızca off-circuit yazan satır artık yüksüz bir kademe değiştirici seçer.", "CLI artık güçle birlikte --conn verilince hata verir, akımı sessizce yanlış hesaplamaz."] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "Daha sade bir sonuç kartı",
      groups: [
        { kind: "imp", items: ["Sonuç kartı formla aynı yükseklikte, böylece ikisi aynı hizada biter.", "Hep %100 civarında duran toprağa yalıtım çubuğu kaldırıldı.", "CLI'da artık --market parametresi yok. Toprağa yalıtımı --earth-um ile verin."] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "Yanlış ayarlar artık açık bir hata verir",
      groups: [
        { kind: "fix", items: ["Parametreler birbiriyle çelişince CLI hata verir, örneğin yağ ve vakum birlikte."] },
        { kind: "imp", items: ["Başlık artık sürümü gösterir ve CLI ile sürüm notlarına bağlantı verir.", "Toprağa dayanım değerleri Um'nin altında gösterilir."] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "Daha hızlı güncelleme uyarısı, daha sade form",
      groups: [
        { kind: "imp", items: ["CLI her çalıştırmada yeni sürüm olup olmadığına bakar ve varsa tek satırlık bir not ekler.", "Formun üstündeki yapıştırma kutusu ve Bağlantıyı kopyala kaldırıldı.", "Ototransformatör notları daha sade bir dille yazıldı."] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "Yeniden tasarlanan sayfa ve formu dolduran etiket yapıştırma",
      groups: [
        { kind: "new", items: ["Forma bir etiket ya da ihale satırı yapıştırın, form kendini doldurur.", "Bağlantıyı kopyala, mevcut seçiminizi bir meslektaşa gönderir.", "CLI'da --version var ve yanlış yazılan parametre için doğrusunu önerir."] },
        { kind: "fix", items: ["Listede uygun tip varken yüksüz bir durum artık katalog dışı görünmez.", "Katalog şemalarında olmayan bir kademe kodu her zaman bir notla gelir.", "Etiketteki tam genişlikli karakterler artık doğru okunur."] },
        { kind: "imp", items: ["Sayfa yeniden tasarlandı: form tek bir liste, sonuç yük çubuklu tek bir kart; renkler ve simge yeni.", "Yazdırınca yalnızca sonuç kartı çıkar."] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "CLI güncelleme olduğunda haber verir",
      groups: [
        { kind: "new", items: ["CLI yeni sürümü günde en fazla bir kez kontrol eder ve güncellemenizi hatırlatır. Kendini asla güncellemez."] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "Tip, girdilerinizi anında izler",
      groups: [
        { kind: "imp", items: ["Bir değeri değiştirdiğiniz anda tip güncellenir. Seç düğmesi artık yok.", "Sonuç kartı yükü tipin değerlerinin yanına koyar ve ne kadarının kullanıldığını gösterir.", "Telefonda tip ekranın altında durur ve hemen kopyalanabilir."] },
        { kind: "fix", items: ["CLI'da kaba-ince veya ters çevirmeli için konum sayısı artık ±8 ile değiştirilmez.", "Akıma göre seçilen ototransformatör artık varsayılan olarak kademe değiştiriciyi seri sargının OG ucuna koyar."] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "Yeniden tasarlanan sayfa: trafo tipine ve kademe konumuna göre seçim",
      groups: [
        { kind: "new", items: ["Transformatör tipini (iki sargılı veya ototransformatör) ve kademe değiştiricinin yerini (nötr, hat ucu, seri sargının OG ucu, OG hattı) seçin; akım, kademe gerilimi ve toprağa yalıtım bu konumdan hesaplanır."] },
        {
          kind: "fix",
          items: [
            "Ototransformatörler YG sisteminin yalıtımını alır ve yalnızca kombine kademe değiştirici kullanır; kompakt tipler artık çıkmaz.",
            "Nötr yalıtımı verilmediğinde Um 72.5 ile seçilir ve OS ile teyit olarak işaretlenir; 35 kV sınıfı nötr de aynı şekilde işaretlenir.",
          ],
        },
        { kind: "imp", items: ["Sayfa yeniden tasarlandı: form ve sonuç yan yana, akım, kademe gerilimi, toprağa yalıtım ve konum canlı gösterilir; telefon için ayrı düzen."] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "Yeniden tasarlanan sayfa: sonuç kartı mühendisliğin neyi kontrol edeceğini söyler",
      groups: [
        { kind: "fix", items: ["Yalıtım tüm seçici kademelerini aşınca sayfa DE tipi vermek yerine mühendislikle iletişime geçmenizi ister.", "Kademe yüzdesi ve emniyet katsayısı ondalık kabul eder.", "Herhangi bağlantısı kaldırıldı, böylece kademe gerilimi eksik sayılmaz."] },
        { kind: "imp", items: ["Sayfa yeniden tasarlandı: sonuç solda büyük bir panelde, form sağda.", "Sonuç kartı mühendisliğin onaylaması gerekenleri işaretler, örneğin eksik kademe gerilimi ya da değerin üstünde yük."] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "Yeni: çift kesmeli vakum SDZV",
      groups: [
        {
          kind: "new",
          items: [
            "Çift kesmeli vakum ailesi SDZV eklendi: kademe gerilimi 6000 V’e kadar, kademe kapasitesi SHZV’nin yaklaşık 1,5 katı.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Yağ ve vakum kesme artık kesin sınır: yağ seçildiğinde sonuçta vakum tipleri çıkmaz; tank üstü vakum işletmesi hiçbir vakum tipine sığmazsa araç, yağlı reaktör tipine dönmek yerine katalog dışı olduğunu söyler.",
          ],
        },
        {
          kind: "imp",
          items: ["Asistan kılavuzu üç adımlı bir akışa dönüştü: kur, gönder, tipi al."],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "Asistan becerisi kendi deposunda",
      groups: [
        {
          kind: "imp",
          items: [
            "Asistan becerisi kendi deposuna taşındı ve eğitim sayfası doğrudan oraya bağlanıyor; güncellemeler artık daha hızlı.",
          ],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "Kontak sayısı ve emniyet katsayısı düzeltmeleri",
      groups: [
        {
          kind: "fix",
          items: [
            "Kontak sayısı verilen bir yüksüz kademe değiştirici artık yanlışlıkla 17 kademe sayılmıyor.",
            "Komut satırında güvenlik katsayısı artık varsayılan ×1.0, web ile aynı.",
            "Açıklamalardaki akım değerleri yuvarlanıyor, uzun ondalıklar yok.",
          ],
        },
        {
          kind: "imp",
          items: ["Asistan artık faz sayısı dahil daha eksiksiz varsayımlar listeliyor."],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "Her çalıştırma varsayılanları listeler",
      groups: [
        {
          kind: "new",
          items: [
            "Asistan ve CLI, hangi girdileri vermediğinizi ve hangi varsayılanların kullanıldığını her çalıştırmadan sonra bildirir.",
            "Asistan iki beceri marketinde yayında: WorkBuddy SkillHub ve skillhub.cn.",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "Asistanın simgesi eklendi",
      groups: [
        {
          kind: "imp",
          items: ["Asistan kendi simgesiyle geliyor; WorkBuddy beceri marketinde kolayca tanınır."],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "Asistan kılavuzu yeniden yazıldı",
      groups: [
        {
          kind: "imp",
          items: ["Asistan kılavuzu yeniden yazıldı: üst yarı insanlar için, alt yarı yapay zekâ için."],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "Asistan daha fazla girdi anlar",
      groups: [
        {
          kind: "imp",
          items: [
            "Asistan daha fazla girdiyi anlıyor: kademe gerilimi, montaj (tank içi, tank üstü, kuru), kesme ortamı (yağ veya vakum) ve faz sayısı.",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "CLI ve AI asistan yayında",
      groups: [
        {
          kind: "new",
          items: [
            "oltc komut satırı aracı yayınlandı; web ile aynı seçim motorunu paylaşıyor.",
            "Seçim asistanı yayında: transformatör verilerini bir yapay zekâ asistanına gönderin, tipi geri alın.",
            "Yalnızca transformatör gücünü girmeniz yeterli; araç en yüksek geçiş akımını kendisi hesaplar.",
            "Yüksüz kademe değiştiriciler katalogdaki bağlantı şemalarını sunar: II ters çevirme, IV doğrusal, V tek köprü, VI Y-D, VII çift köprü, VIII seri-paralel.",
            "Sonuç kartı yapıyı belirtir: bileşik, kombine, kafes veya tambur.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Katalogda veya tip listesinde olmayan tipler artık çıkmaz, örneğin üç faz üçgen CM2.",
            "Kombine üç faz yük-altı kademe değiştiriciler yalnızca yıldız noktası içindir; üçgen veya hat ucu işletmelerde üç tek fazlı üniteye geçilir.",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "Yağ veya vakum, tek tıkla hazır ayarlar",
      groups: [
        {
          kind: "new",
          items: [
            "Söndürme tipi seçilebilir: yağ veya vakum.",
            "66, 110 ve 220 kV ön ayarları tek tıkla tipik işletmeyi doldurur.",
          ],
        },
        {
          kind: "imp",
          items: ["Form ve sonuç yan yana, aynı yükseklikte; geniş ekranda Seç düğmesi için kaydırmaya gerek yok."],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "İlk sürüm",
      groups: [
        {
          kind: "new",
          items: ["İlk sürüm: transformatör verilerini girin, katalogda var olan tipi alın."],
        },
      ],
    },
  ],
  id: [
    {
      version: "3.6.4",
      date: "2026-12",
      title: "Tipe diperiksa ulang dengan brosur: unit, sangkar, isolasi tanpa beban; tegangan tingkat CV, SV",
      groups: [
        { kind: "imp", items: [
          "Peringatan menyebut data yang kurang — Jika isolasi ke tanah autotransformator belum diisi, tertulis “Konfirmasi isolasi ke tanah” dan kolomnya terbuka; nilainya dapat mengubah Um pada tipe.",
          "Hubung singkat — Plugin AI memeriksa arus yang melewati sakelar.",
          "Panduan selalu baru — Plugin AI membaca versi terakhir, salinan lama ditandai.",
          "Katalog yang berbeda — bila batas edisi Mandarin dan Inggris berbeda, tipe tetap diberikan dan catatan menyebut apa yang perlu ditanyakan ke pabrik (CM2, CZ, SHZV, drum).",
          "Lebih banyak tipe drum — yang jarang pun muncul, dengan saran tanya pabrik.",
          "Kondisi khusus — bila baris tender menyebut tungku, penyearah, lokasi dingin, atau minyak ester, plugin AI menyebut data yang perlu ditambah; tungku dapat dipilih dari arus maksimumnya.",
        ] },
        { kind: "fix", items: [
          "Isian hilang saat beralih — isolasi, kelas, faktor dan tegangan tetap ada.",
          "Tegangan tingkat CV, SV terlalu tinggi — Batasnya 1320 V pada ±10 dan 1200 V pada ±11, bukan 1400 V; juga untuk 11 dan 12 posisi linear.",
          "Sangkar jembatan ganda kekecilan — 6–11 posisi dulu mendapat sangkar B, yang hanya diizinkan katalog 2013. Kini D atau E.",
          "CMD kelas D terlalu tinggi — impuls melintasi belitan regulasi dulu diizinkan hingga 490 kV, kini 460 kV, nilai terendah dari dua katalog.",
          "Tepat di batas — tegangan atau kapasitas tap yang pas dulu dianggap berlebih di halaman sehingga diberi tipe lebih besar. Kini diberikan tipe yang pas.",
          "#182 Jumlah fasa tanpa beban salah — Trafo satu fasa kini mendapat unit satu fasa. Tiap WLG untuk dua fasa, jadi tiga unit tidak lagi ditawarkan dan isolasi antarfasa diperiksa.",
          "#188 Isolasi sangkar salah — VII, VIII, dan sebagian sangkar B kini mengikuti brosur. Dulu, dekat batas, tipe bisa kurang memadai.",
          "HWDK — Kini tertulis vakum, bukan minyak, dan tak muncul untuk minyak.",
          "#190 Alasan keliru saat tipe tidak ada — Batas arus tertulis terlalu rendah, dan isolasi ke tanah yang melebihi batas disebut masalah Um. Kini batasnya benar.",
          "#183 WSG melebihi arus pengenal — Batasnya kini 1000 A dan sambungan bintang tetap. Di atas 800 A hanya ditawarkan bila Anda meminta drum.",
          "#187 Kontak khusus dianggap standar — Hanya kontak di brosur yang standar; kontak khusus dalam daftar meminta pemeriksaan diagram.",
          "#184 Susunan kabel drum berubah — Kini disebutkan bila tipenya tidak ada.",
          "#171 Tipe tanpa ukuran sangkar — Huruf yang hilang sudah ditambahkan dan tipe tidak lengkap tidak ditawarkan.",
          "#193 HWDK tiga fasa — tipe kini memuat Y atau D seperti di brosur.",
          "#192 CMD 1200 A — brosur tidak memberi rating, kini diminta konfirmasi pabrik.",
          "#197 Posisi kurang — pemeriksaan tipe kini menyebut kebutuhan dan batasnya.",
          "Galat pembaruan keliru — Hilang bila hanya ada Claude Code desktop.",
          "Tipe pengganti hilang — asisten AI kini membaca tipe yang Anda pilih.",
          "Panel DSH bisa gagal saat pembaruan — kini tetap jalan hingga dimulai ulang.",
          "Sketsa isolasi — Kasar/halus dan OCTC satu fasa digambar ulang sesuai brosur.",
        ] },
      ],
    },
    {
      version: "3.6.3",
      date: "2026-12",
      title: "Dua tema bergerak; banyak perbaikan pemilihan tipe; halaman web ditulis ulang dengan affectUI dan lebih nyaman dipakai",
      groups: [
        { kind: "new", items: [
          "Tema laut dangkal dan laut dalam — hiu, ubur-ubur, dan penyelam dari huruf berenang di balik halaman. Pilih di kanan atas.",
          "Dari arus kembali ke MVA — masukkan arus pengenal atau arus tap terendah, lalu pilih MVA untuk menghitung kapasitas.",
          "Satu fasa cukup isi satu unit — tidak perlu dikali 3; V/v pilih delta.",
          "Yang diubah bila tanpa tipe — selisihnya dan satu perubahan yang cocok.",
        ] },
        { kind: "imp", items: [
          "Urutan sama dengan pelat nama — tiga grup: transformator, isolasi, kondisi kerja. Isi dari atas ke bawah; nilai yang Anda isi tampak lebih gelap.",
          "Ketahanan dari pelanggan satu per satu — isi di samping skema belitan; Um, kelas selektor, dan ukuran sangkar juga bisa dipilih langsung.",
          "Arus pengenal tetap ×1.2 — ada peringatan bila tap terendah perlu lebih.",
          "Bahasa dan tema di DeepSeek Harness — bisa diganti saat memilih tipe.",
          "Formulir pesanan: hanya yang dicentang — asisten AI bertanya bila ragu.",
          "Jawaban AI lebih mudah dipahami — tipe dan alasannya, lalu apa yang diasumsikan, apa yang mengubahnya, dan data yang masih kurang.",
          "Diuji pada kondisi tak lazim — nilai tepat di batas, sambungan langka, dan bank satu fasa: 87 kali di halaman. [Lihat catatan uji](https://github.com/erict16/oltc-selector/issues/179).",
        ] },
        { kind: "fix", items: [
          "Nilai SV dan HWDK terlalu tinggi — diturunkan sesuai brosur, sedangkan SHZVG yang terlalu rendah dinaikkan. Periksa kembali hasil lama.",
          "#165 Tipe WSG salah — kode kontak sambungan IV dan V serta 6×5 yang diberikan untuk 6 posisi sudah dikoreksi; periksa kembali tipe yang dipakai.",
          "#167 CVT 200 A ditawarkan satu fasa — kini hanya tiga fasa, dengan anjuran konfirmasi rating ke pabrik.",
          "#168 CZ 600 A melebihi batas — dulu sampai 72,5 kV dan 17 posisi; kini sampai 40,5 kV dan 9, dengan anjuran konfirmasi rating ke pabrik.",
          "#172 Tipe di halaman dan AI berbeda — tanpa tegangan langkah, halaman dari percakapan mengganti tipe; kini sama dan halaman meminta nilainya.",
          "#175 Tipe kering memakai pembalik — brosur CVT dan CZ hanya memuat regulasi linear, jadi kini mulai linear; untuk yang lain, tanyakan ke pabrik.",
          "#178 Posisi Y-D dan seri-paralel salah — tipe tanpa beban ini hanya punya 2, dulu ditawarkan untuk 5; periksa kembali tipe yang dipakai.",
          "Tipe tiga fasa untuk unit satu fasa — lewat asisten AI, kini tiap transformator mendapat satu pengubah sadapan; satu bank perlu tiga.",
          "#181 Tanpa tipe di DeepSeek Harness — pemilihan berjalan lagi; bila data tidak terbaca, plugin berhenti dan meminta dikirim ulang.",
          "#158 Kelas terlalu rendah dari satu uji — LI atau AC saja tidak lagi menurunkan kelas otomatis; jika Um pilihan tidak memenuhi, kembali otomatis.",
          "Sangkar tanpa beban berubah — kontak yang Anda tentukan kini dipertahankan, dengan pengingat memeriksa bukaan bila sangkar berbeda.",
          "OCTC memakai tap OLTC — kini mulai dari ±2 × 2.5 % yang lazim.",
          "OCTC arus besar tanpa tipe — belitan 10 kV dengan ±3 tap atau lebih kini mendapat tipe sangkar 72.5 kV beserta catatan.",
          "#170 Tanpa tipe, tanpa alasan — kini disebut tegangan, tap, atau arus.",
          "Peringatan rentang keliru — memakai tap yang dipilih; ±6 × 4 % lolos.",
        ] },
      ],
    },
    {
      version: "3.6.2",
      date: "2026-12",
      title: "Plugin pemilihan AI diuji pada 150 kondisi khusus",
      groups: [
        { kind: "imp", items: [
          "Plugin pemilihan AI — 150 kasus pemilihan dan pemeriksaan tipe mencakup ketahanan isolasi, posisi sadapan, konstruksi dan diameter sangkar tanpa tegangan. [Hasil pengujian](https://github.com/erict16/oltc-selector/issues/157).",
          "Ponsel — Gulir lebih lancar dan kembali ke atas dengan satu ketukan.",
        ] },
        { kind: "fix", items: [
          "Posisi dan arus — Konfirmasikan posisi sisi netral. Untuk pengaturan di netral autotrafo dengan belitan tersier berbeban, minta arus lewat maksimum.",
          "Sadapan berdekatan — Periksa a1 SHZVG, CVT 160 A dan CZ 500 A. Tandai ketahanan yang tidak berlaku untuk sambungan tersebut.",
          "Isolasi — Jelaskan kenaikan Um dan bedakan isolasi internal dari kelas selektor. Hentikan rekomendasi bila tegangan tidak sesuai.",
          "Tipe yang ada — Bedakan konstruksi kompaun dan gabungan. Untuk tipe tanpa tegangan, periksa ketahanan, posisi dan diameter sangkar yang ditentukan.",
        ] },
      ],
    },
    {
      version: "3.6.1",
      date: "2026-12",
      title: "Pengelompokan ulang input: kapasitas/arus dan pengaturan tap terpisah",
      groups: [
        { kind: "imp", items: [
          "Arus dan tap dipisah — Grup Kondisi kerja lama dipecah menjadi Kapasitas / Arus dan Pengaturan tap, dengan faktor keamanan arus tepat di bawah kapasitas dan arus.",
          "Urutan tap dan fasa — Persen per tap kini langsung mengikuti jumlah tap ± dengan posisi tengah di akhir; Fasa dipindah ke Pengubah tap bersama pilihan berbeban / tanpa beban.",
        ] },
      ],
    },
    {
      version: "3.6.0",
      date: "2026-12",
      title: "Input isolasi terpisah, cek data web, dan penyempurnaan halaman",
      groups: [
        { kind: "new", items: [
          "Isi langsung tahanan tanah — Di halaman, Tingkat isolasi kini menerima LI / AC tanah bersama belitan tanpa perlu konversi Um manual.",
          "Um sakelar sebagai batas bawah — Di halaman, Tegangan sakelar (Um) dipindah ke kartu Sakelar dan naik otomatis bila tahanan lebih tinggi.",
          "Cek data langsung di web — Mesin pemilihan kini menjalankan validasi data di halaman web, menandai LI / AC tertukar, a1 melebihi a, atau rasio tak wajar di kartu hasil.",
          "Sorotan interaktif kode tipe — Di halaman, mengarahkan kursor ke kode tipe atau rincian menyalakan bagian yang sesuai secara serempak.",
          "Tahanan belitan (a) di kartu — Di halaman, kartu hasil kini menampilkan impuls petir dan frekuensi daya belitan (a) sesuai kelas selektor.",
          "Reset bawaan dengan konfirmasi — Di halaman, mengklik judul kiri atas mengembalikan parameter bawaan dan meminta konfirmasi bila ada perubahan.",
        ] },
        { kind: "imp", items: [
          "Cek a1 dan prioritas terverifikasi — Mesin pemilihan kini memeriksa tahanan a1 dan selalu mengutamakan seri dengan data katalog terverifikasi.",
          "Skema dan navigasi lebih mulus — Di halaman, skema beralih lembut tanpa bergeser antar bahasa dan klik Pakai menggulir ke atas.",
          "Perintah pembaruan plugin — Panduan plugin AI kini memuat perintah baris perintah pembaruan untuk tiap platform agar asisten bisa langsung memberikannya saat pembaruan.",
        ] },
        { kind: "fix", items: [
          "Perbaikan mesin dan animasi — Mesin pemilihan kini meminta konfirmasi untuk baris 'sisi netral' yang ambigu dan tidak mengulang peringatan ×3; di halaman, animasi tipe berhenti mulus.",
        ] },
      ],
    },
    {
      version: "3.5.9",
      date: "2026-12",
      title: "Pengingat Um autotransformator lebih tepat, cek data, dan perbaikan",
      groups: [
        { kind: "new", items: [
          "Plugin AI mendeteksi data janggal seperti AC/LI tertukar atau 3× MVA.",
        ] },
        { kind: "imp", items: [
          "Info Um tanah autotrafo hanya tampil di bawah TT dan hilang saat dipilih.",
          "Ditambah 10–22, 275–500 kV, 25 MVA, 350 A; 1 fasa kini memakai bank 3 fasa.",
          "Perhitungan terbuka otomatis di layar lebar, tetap terlipat di layar sempit.",
        ] },
        { kind: "fix", items: [
          "Memperbaiki rentang satu sisi, BIL netral OCTC, dan hitung beruntun Plugin AI.",
          "Plugin AI dan panel samping sinkron di posisi, autotrafo, nama, dan tema.",
          "Memperbaiki edit angka, lipat saat hapus isolasi, cetak, dan lompat diagram.",
        ] },
      ],
    },
    {
      version: "3.5.8",
      date: "2026-12",
      title: "Teks lima bahasa ditulis ulang dan perbaikan logika",
      groups: [
        { kind: "imp", items: [
          "Peringatan, galat, dan catatan kaki ditulis ulang dalam lima bahasa.",
          "Label Y/D pada rincian tipe diubah ke Titik bintang dan Fasa terisolasi.",
        ] },
        { kind: "fix", items: [
          "Trafo dua belitan kini menurunkan Um langsung dari uji ketahanan tanah.",
          "Tengah belitan menandai Um asumsi dan menampilkan pilihan kelas Um lain.",
          "Ditambahkan peringatan kapasitas 1/2 fasa serta terjemahan yang kurang.",
        ] },
      ],
    },
    {
      version: "3.5.7",
      date: "2026-12",
      title: "Perbaikan skema, warna, dan pemeriksaan tegangan ketahanan",
      groups: [
        { kind: "imp", items: [
          "Di layar sedang, skema belitan membesar rapi mengisi sisi kanan.",
          "Warna batang beban lebih lembut dan grafik riwayat kembali biru langit.",
          "Jarak atas dirapikan, opsi lain hanya sisakan Pakai, bagian bawah rata tengah.",
        ] },
        { kind: "fix", items: [
          "Keluar dari kasar/halus menghapus c1 dan c2 agar tidak aktif tersembunyi.",
          "Unit dua fase kini memeriksa b dan c2; beralih ke satu fase menghapusnya.",
        ] },
      ],
    },
    {
      version: "3.5.6",
      date: "2026-12",
      title: "Perbaikan kelas selector, gulir ponsel patah-patah, dan perataan rumus",
      groups: [
        { kind: "fix", items: [
          "Memilih majemuk, luar tangki, kering, atau reaktor menghapus kelas selector.",
          "Menggulir di ponsel tidak lagi merender ulang seluruh halaman.",
          "Pecahan, tanda sama dengan, dan hasil kini sejajar pada garis dasar Safari.",
        ] },
      ],
    },
    {
      version: "3.5.5",
      date: "2026-12",
      title: "Jawaban plugin AI lebih ringkas dan video demo baru",
      groups: [
        { kind: "imp", items: [
          "Plugin AI tidak lagi menyertakan tautan web; lihat hitungan di panel / web.",
          "Video baru di halaman plugin AI beralih dari DeepSeek Harness ke Antigravity dan kini menampilkan langkah perhitungan.",
        ] },
      ],
    },
    {
      version: "3.5.4",
      date: "2026-12",
      title: "Pemilihan autotrafo lebih tepat, halaman lebih bersih",
      groups: [
        { kind: "new", items: [
          "Autotrafo dengan OLTC di saluran TM kini punya «Sisi yang diatur»: bila TT, arus sama di setiap tap dan tegangan per tap diambil di tap tertinggi.",
        ] },
        { kind: "imp", items: [
          "Ketahanan isolasi ke tanah yang disebut kini menentukan Um autotrafo, bukan selalu 170 kV.",
          "Tap netral kelas 330 kV ke atas, termasuk autotrafo, naik satu tingkat selektor hingga Um 170 kV.",
          "Halaman hanya memakai satu abu-abu dan satu biru; mode gelap punya latar, teks, dan aksen baru.",
          "Dengan Plugin AI, bank satu fasa, tap di ujung TT, dan kapasitas berkurang ala AS diisi dengan benar.",
          "Tiap tipe di Opsi lain punya tombol “Pakai” untuk beralih ke tipe itu.",
        ] },
        { kind: "fix", items: [
          "Catatan resistor pengikat kini meminta susunan dan kapasitansi belitan.",
          "Menu tarik-turun terbuka di nilai saat ini tanpa lompatan, lebih halus.",
          "Autotrafo yang diisi menurut arus kini membuka tipe yang sama di halaman dengan jawaban Plugin AI.",
          "Um IEC seperti 123 kV dibandingkan menurut kelasnya dan tak lagi disebut terlalu rendah.",
          "Dalam obrolan berbahasa Mandarin, Plugin AI menuliskan data yang kurang dalam bahasa Mandarin.",
          "48 kasus autotrafo yang ditulis seperti permintaan nyata, menguji pemilih; semua arus dan tegangan per tap cocok dengan hitungan tangan.",
          "Autotrafo dengan ketahanan isolasi ke tanah yang disebut tak lagi kehilangan catatan resistor pengikat di atas 110 kV.",
        ] },
      ],
    },
    {
      version: "3.5.3",
      date: "2026-12",
      title: "Lihat cara setiap hasil dihitung",
      groups: [
        { kind: "new", items: ["Buka «Perhitungan» untuk melihat cara arus, tegangan per tap dan kapasitas per tap dihitung lalu dibandingkan dengan nilai pengenal."] },
        { kind: "imp", items: [
          "Plugin AI kini terpasang dengan satu perintah dan memberi tautan ke halaman perhitungan lengkap.",
          "Alamat tetap pendek dan isian Anda tetap ada saat halaman dimuat ulang.",
          "Jika belitan pengatur delta, posisi Netral tidak lagi ditawarkan.",
          "Di ponsel, pilihan dibuka seperti di komputer dan lebih mudah disentuh.",
          "Saat tipe berganti, hanya nilai yang berubah yang berganti dengan halus.",
          "Diagram sambungan menggambar belitan pengatur dan sadapan dengan ketebalan sama.",
          "Di halaman plugin, saat kursor di atas tautan hanya warna teksnya yang berubah.",
        ] },
      ],
    },
    {
      version: "3.5.1",
      date: "2026-12",
      title: "Plugin AI menulis seluruh perhitungan dengan rumus LaTeX",
      groups: [
        { kind: "new", items: ["Plugin AI kini menulis arus pengenal, arus tap terendah, tegangan dan kapasitas step dengan LaTeX, lalu mencocokkannya dengan rating tipe.", "Autotrafo dengan OLTC di ujung MV belitan seri: pilih pengaturan sisi HV atau MV."] },
        { kind: "imp", items: ["Tiap peringatan lebih pendek dan muat satu baris di semua bahasa, tampak lebih rapi.", "Teks pada skema sambungan kini satu ketebalan huruf."] },
        { kind: "fix", items: ["Skema tengah belitan tidak lagi menampilkan belitan regulasi terhubung singkat."] },
      ],
    },
    {
      version: "3.5.0",
      date: "2026-12",
      title: "Kelas selector kembali, 60 kasus autotransformator diuji",
      groups: [{ kind: "new", items: ["Sidebar Claude Code sedang diuji: setelah plugin pemilihan AI memilih tipe, halaman selector terbuka di samping dengan hasil itu.", "Label baru Perlu data tambahan muncul jika data yang kurang bisa mengubah tipe, misalnya isolasi ke tanah pada autotransformator.", "Pilihan kelas selector kembali: pilih kelas B, C, D atau DE, atau biarkan otomatis.", "Ketahanan a1 baru (antara tap terpilih dan tap pra-pilih), diperiksa terhadap katalog tiap seri.", "Posisi tap changer kini mencakup tengah belitan, dengan arus dan tegangan langkah seperti ujung saluran.", "Jika deskripsi autotransformator tidak menyebut posisi, plugin pemilihan AI menampilkan arus dan tegangan langkah tiap posisi untuk Anda konfirmasi."] }, { kind: "imp", items: ["Jika kelas selector tidak dipilih, Um 170 kV kini memakai kelas C (sebelumnya D).", "Di ujung TM belitan seri autotransformator tanpa isolasi ke tanah yang disebut, dipakai kelas TM, minimal 170 kV.", "Setiap nilai yang diisi otomatis punya peringatan sendiri, misalnya kelas yang diambil dari Um.", "Jika arus atau tegangan langkah di OS jauh dari hitungan, periksa dulu sebelum tipe diberikan.", "Ketahanan c1 dan c2 pra-selektor hanya ditanyakan pada pengaturan kasar / halus.", "Autotransformator 35 kV ke bawah bisa memakai OLTC majemuk."] }, { kind: "fix", items: ["Program pemilihan diuji dengan 30 kasus autotransformator, dan 5 masalah diperbaiki, seperti deskripsi satu fase yang tidak terbaca ([lihat hasil uji](https://github.com/erict16/oltc-selector/issues/143)).", "Plugin pemilihan AI diuji dengan 30 kasus autotransformator tidak biasa yang ditanyakan dengan kata-kata pengguna (satu fase 500 kV, ±16 langkah standar AS, 765 kV…): semua benar ([lihat hasil uji](https://github.com/erict16/oltc-selector/issues/144)).", "Rentang dengan tap plus saja (230+16×0.625%) kini terbaca."] }],
    },
    {
      version: "3.4.1",
      date: "2026-12",
      title: "Brosur terbaru untuk jembatan ganda VII dan penyempurnaan UI",
      groups: [
        { kind: "imp", items: ["OCTC jembatan ganda VII kini memakai sangkar B sesuai brosur 2024, disertai penyesuaian urutan posisi tengah dan detail UI."] },
      ],
    },
    {
      version: "3.4.0",
      date: "2026-12",
      title: "Perbaikan batas dari 390 kasus uji dan penghentian CLI mandiri",
      groups: [
        { kind: "imp", items: ["Alat CLI mandiri telah dihentikan; gunakan halaman web atau Plugin AI untuk pemilihan.", "Tipe sangkar tiga fase 3000 A dalam katalog kini didukung."] },
        { kind: "fix", items: ["Memverifikasi 390 kondisi dan 451 entri katalog untuk memperbaiki pemilihan batas dan pengenalan tipe ([lihat hasil uji](https://github.com/erict16/oltc-selector/issues/137#issuecomment-7757230500)).", "Arus sedikit di atas nilai nominal kini naik ke tingkat berikutnya (350,01 A tidak lagi memilih 350 A) dengan tampilan arus yang lebih ringkas pada alasan, serta batas ketat untuk tegangan langkah, daya, dan isolasi.", "Pemilihan OCTC tipe sangkar memeriksa jumlah posisi operasi aktual, sehingga kebutuhan 18 posisi tidak lagi memilih model 17 posisi.", "Plugin AI mengenali tipe WDL dalam katalog, menolak kode sadapan tidak valid termasuk tipe kering dan reaktor, serta mempertahankan posisi ujung saluran dan rentang asimetris seperti +4/−12 di panel."] },
      ],
    },
    {
      version: "3.3.3",
      date: "2026-12",
      title: "Tata letak situs dan plugin yang responsif",
      groups: [{ kind: "imp", items: ["Situs dan plugin menyesuaikan tata letak dengan lebar jendela, dengan teks dan jarak formulir yang seragam di ponsel serta transisi menu dan bilah gulir yang lebih halus."] }],
    },
    {
      version: "3.3.2",
      date: "2026-12",
      title: "Sentuhan kecil antarmuka dan gulir layar lebar lebih mulus",
      groups: [
        {
          kind: "imp",
          items: [
            "Di layar lebar, mengarahkan kursor atau menggulir kolom memunculkan bilah gulir tipis yang otomatis menghilang saat berhenti.",
            "Halaman plugin AI lebih rapi: MCP umum berdampingan dengan plugin asisten utama, pemasangan manual terbuka dan tertutup mulus, serta contoh kondisi khusus kembali bergaya tanda air.",
          ],
        },
      ],
    },
    {
      version: "3.3.1",
      date: "2026-12",
      title: "Pemeriksaan isolasi semua seri dan gulir dua kolom terpisah",
      groups: [
        {
          kind: "imp",
          items: [
            "Lebih banyak nilai umum, Kustom selalu terlihat; saat tipe berganti hanya bagian yang berubah bergeser halus.",
            "Di layar lebar, kolom input dan hasil dapat digulir sendiri-sendiri tanpa saling menarik.",
            "Cek isolasi internal dan tanah mencakup semua seri (majemuk, kering, luar tangki, reaktor, OCTC); OCTC menyesuaikan sangkar dan naik ke isolasi D.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Di iPhone, mengetuk pilihan tidak lagi memperbesar halaman, dan mengklik ruang kosong di samping isian menutup pilihan yang terbuka.",
            "Menguji 20 kondisi tak biasa dengan Codex di ChatGPT Astra 6.3 Medium, lalu memperbaiki hitungan posisi tipe kering, input langsung tahanan ke tanah di plugin AI, dan pesan galat untuk seri tanpa kelas selektor ([lihat laporan uji](https://github.com/erict16/oltc-selector/issues/135)).",
            "Saat AI mengisi panel otomatis, langkah ± tak umum (seperti ±2 pada tipe kering), jumlah tahap besar, atau kelas Um di luar daftar standar tidak lagi tampil kosong, tetap membawa tahanan ke tanah, dan panel samping tidak lagi bergulir ke area kosong atau menampilkan dua bilah gulir.",
          ],
        },
      ],
    },
    {
      version: "3.3.0",
      date: "2026-12",
      title: "Halaman plugin AI baru: salin satu perintah, pemasangan selesai",
      groups: [
        { kind: "imp", items: ["Di halaman plugin AI, pilih asisten AI, salin perintah pemasangan ke percakapan, lalu konfirmasikan. Perintah manual dan paket offline DeepSeek Harness juga tersedia.", "Gulir ke bawah untuk menonton demo pemilihan: salin contoh pertanyaan dan lihat tipe yang dipilih beserta alasannya.", "Persen per tap (perubahan tegangan tiap tap) bisa dipilih dari nilai umum atau diketik sendiri.", "Pemilih merespons lebih cepat saat nilai diubah atau halaman digulir."] },
        { kind: "fix", items: ["Isolasi ke tanah tidak lagi kosong untuk nilai yang tidak umum.", "Jika plugin AI hanya memberi Um 24 kV, halaman web menampilkan hasil yang sama dengan percakapan."] },
      ],
    },
    {
      version: "3.2.1",
      date: "2026-12",
      title: "Plugin kini mendukung empat AI agent",
      groups: [
        { kind: "new", items: ["Plugin kini mendukung empat AI agent, Claude Code, Codex, WorkBuddy, dan Antigravity. Setelah dipasang, pemilihan langsung dilakukan di percakapan; cara memasangnya ada di halaman plugin DSH."] },
        { kind: "imp", items: ["Menguji 20+ kasus pemilihan untuk kondisi khusus lewat plugin DSH, dan menguji pemakaian plugin dalam bahasa lain.", "Pemilihan untuk reaktor shunt dengan plugin AI kini memberi hasil yang lebih tepat.", "Mengubah halaman plugin DSH: menambahkan contoh kasus khusus.", "Mengubah cara plugin DSH menampilkan tipe baru: tipe lama memudar dan tipe baru muncul perlahan, tidak lagi berganti seketika."] },
        { kind: "fix", items: ["Memperbaiki plugin DSH yang tidak berjalan di DeepSeek Harness 0.3."] },
      ],
    },
    {
      version: "3.2.0",
      date: "2026-12",
      title: "Tema gelap diluncurkan, dan 30+ kasus pemilihan untuk kondisi khusus diuji lewat plugin DSH",
      groups: [
        { kind: "new", items: ["Mode gelap hadir: ikuti sistem, terang, atau gelap. Panel pemilihan di plugin DSH mengikuti mode terang atau gelap DeepSeek Harness."] },
        { kind: "imp", items: ["Banyak detail pemilihan diubah setelah menguji banyak kasus nyata lewat plugin DeepSeek Harness, termasuk trafo kering, reaktor shunt, dan autotrafo yang diatur di ujung saluran TM.", "Tata letak hasil di ponsel dan di plugin diubah: lebih ringkas, tipe, beban, dan posisi muat dalam satu layar.", "Halaman MCP dan plugin DSH dirancang ulang, dengan contoh kasus khusus dan tiga poin privasi."] },
        { kind: "fix", items: ["Jumlah posisi pengubah sadapan trafo kering (CVT) diperbaiki: ±2 adalah 0905 (sebelumnya 0907), dan tidak ada lagi tipe di atas sembilan posisi.", "Jumlah posisi yang ditampilkan untuk pengubah sadapan tanpa beban ±N diperbaiki (±2 berarti 5 posisi).", "AI yang memilih untuk reaktor shunt seolah-olah trafo diperbaiki; kini AI memilih pengubah sadapan HWDK untuk reaktor.", "Beberapa masalah di ponsel diperbaiki: tipe di bagian bawah kadang tidak muncul, dan beberapa masalah tampilan di iPhone."] },
      ],
    },
    {
      version: "3.1.0",
      date: "2026-12",
      title: "Tampilan ponsel, plugin DSH, dan MCP diperkuat",
      groups: [
        { kind: "new", items: ["Ditambahkan Pilih berdasarkan: saat memilih dari arus, tentukan apakah yang diisi arus pengenal atau arus tap terendah."] },
        { kind: "imp", items: ["Tata letak ponsel dan plugin DSH diubah: hasil di paling atas, dan saat menggulir bilah bawah tetap menampilkan tipe untuk disalin.", "Cara memilih Masukan (berdasarkan kapasitas atau arus) diubah menjadi daftar pilihan.", "Rincian di bawah tipe diubah: kelas selektor tipe gabungan (huruf B di 72.5B) dicantumkan tersendiri.", "Catatan pengaturan pembalik atau kasar-halus di atas 110 kV diubah: tanyakan ke insinyur apakah perlu resistor pengikat potensial.", "Nama tipe di MCP diubah: percakapan bahasa Tionghoa memberi nama domestik lebih dulu, bahasa Inggris nama ekspor, seperti di web."] },
        { kind: "fix", items: ["Diperbaiki: angka kapasitas dan satuan MVA bertumpuk saat membuka tautan yang dibagikan."] },
      ],
    },
    {
      version: "3.0.4",
      date: "2026-12",
      title: "Cara mengisi kapasitas dan arus diubah",
      groups: [
        { kind: "imp", items: ["Cara mengisi kapasitas trafo dan arus diubah: ketik angkanya, atau pilih nilai yang umum."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Perubahan kecil",
      groups: [
        { kind: "imp", items: ["Beberapa rincian hasil diubah dan pemasangan MCP dibuat lebih mudah."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Ditambahkan pemilihan berdasarkan arus pengenal",
      groups: [
        { kind: "new", items: ["Ditambahkan opsi Pilih berdasarkan: pilih pengubah tap dari arus tap terendah atau arus pengenal."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Plugin DeepSeek diubah: pemilih mengikuti obrolan",
      groups: [
        { kind: "imp", items: ["Plugin DeepSeek diubah: saat mengobrol dengan AI, pemilih terbuka sendiri dan mengikuti setiap pilihan AI."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Plugin DeepSeek Harness hadir",
      groups: [
        { kind: "new", items: ["Plugin DeepSeek Harness hadir: setelah AI memilih tipe, buka pemilih di samping obrolan, ubah datanya, lalu kirim balik agar AI memilih ulang. Tanpa internet, tanpa harga."] },
        { kind: "imp", items: ["Baris perintah dan MCP kini memberi nama domestik secara bawaan; minta AI jika perlu nama ekspor.", "Halaman MCP didesain ulang: tempel satu konfigurasi di Claude Code, WorkBuddy, atau Codex dan langsung bisa dipakai.", "Ditambahkan Isolasi belitan, tempat mengisi tingkat isolasi belitan tap; isolasi pengubah tap mengikutinya.", "Kelas selektor yang dipilih manual (B, C, D, atau DE) dihapus; kini mengikuti Um atau isolasi belitan."] },
        { kind: "fix", items: ["Catatan diubah: apa pun yang dipilih program untuk Anda disebut dipilih otomatis, satu baris masing-masing."] },
      ],
    },
    {
      version: "2.8.0",
      date: "2026-12",
      title: "Antarmuka MCP untuk intranet",
      groups: [
        { kind: "new", items: ["Antarmuka MCP baru: asisten AI di intranet bisa langsung memilih. Tanpa internet, tanpa harga, hasilnya sama dengan halaman web.", "Halaman MCP baru: cara mengunduh, menjalankan di server, dan menghubungkan asisten AI. Satu file atau image Docker."] },
      ],
    },
    {
      version: "2.7.1",
      date: "2026-11",
      title: "Tampilan baru halaman CLI",
      groups: [
        { kind: "imp", items: ["Halaman CLI didesain ulang: tiga langkah (kirim satu kalimat ke asisten AI, kirim datanya, dapatkan tipenya), lebih banyak contoh pemilihan, serta contoh perintah, opsi, dan instalasi dalam tab."] },
      ],
    },
    {
      version: "2.7.0",
      date: "2026-11",
      title: "Autotransformator dapat diatur di ujung netral",
      groups: [
        { kind: "new", items: ["Posisi tap changer pada autotransformator: pilihan baru “Netral”. Hasilnya satu tap changer tiga fase titik bintang, dengan isolasi ke tanah menurut kelas netral. Arusnya adalah arus belitan bersama; arus dan tegangan langkah diambil pada tap yang paling berat.", "Kolom baru “Sisi yang diatur” (TT atau TM), hanya muncul untuk autotransformator yang diatur di netral. Baris tender yang menulis “OLTC at neutral end” dikenali sendiri.", "CLI: --kind auto --tap neutral, dan flag baru --regulates hv|mv."] },
      ],
    },
    {
      version: "2.6.0",
      date: "2026-11",
      title: "Kelas selector dihitung dari nilai ketahanan yang Anda isi",
      groups: [
        { kind: "new", items: ["Kelas isolasi selector: isi nilai ketahanan LI dan AC untuk a, b, c1, dan c2, lalu halaman menghitung B, C, D, atau DE. Anda tetap bisa memilih kelasnya sendiri.", "CLI: flag baru --b-li, --b-ac, --c1-li, --c1-ac, --c2-li, --c2-ac, dan --grade."] },
        { kind: "imp", items: ["Di ponsel, kotak LI dan AC berdampingan dalam satu baris.", "Jika kelas dipilih sendiri, pemilihan hanya di antara tipe yang memiliki huruf kelas; jika tidak ada yang cocok, pesan galat meminta kelas dikembalikan ke Otomatis."] },
      ],
    },
    {
      version: "2.5.0",
      date: "2026-11",
      title: "Menu, kartu hasil, dan halaman bantuan yang lebih baik",
      groups: [
        { kind: "imp", items: ["Menu terbuka tepat di bawah kontrolnya dan daftar panjang bisa digulir; kartu hasil punya lencana hijau Margin longgar dan bilah beban biru; halaman CLI punya panduan langkah demi langkah, dan catatan rilis menampilkan commit tiap hari.", "Letak OLTC dan istilahnya memakai nama standar di keenam bahasa; autotrafo menampilkan lebih sedikit peringatan."] },
      ],
    },
    {
      version: "2.4.1",
      date: "2026-11",
      title: "Output CLI lebih singkat dan mudah dibaca",
      groups: [
        { kind: "imp", items: ["CLI memberi hasil lebih singkat dan hanya mencantumkan asumsi yang bisa mengubah tipe.", "Pada run berbahasa Tionghoa, error CLI tampil dalam bahasa Tionghoa lalu Inggris."] },
        { kind: "fix", items: ["CLI membaca vector group huruf kecil, misalnya ynd11.", "Baris yang hanya menulis off-circuit kini memilih tap changer tanpa beban.", "CLI kini memberi error bila --conn ditulis bersama kapasitas, alih-alih diam-diam salah menghitung arus."] },
      ],
    },
    {
      version: "2.4.0",
      date: "2026-11",
      title: "Kartu hasil yang lebih rapi",
      groups: [
        { kind: "imp", items: ["Kartu hasil setinggi formulir, jadi keduanya berakhir sejajar.", "Bilah isolasi ke tanah yang selalu dekat 100% dihapus.", "CLI tidak lagi punya parameter --market. Tulis isolasi ke tanah dengan --earth-um."] },
      ],
    },
    {
      version: "2.3.2",
      date: "2026-11",
      title: "Pengaturan yang salah kini memberi error yang jelas",
      groups: [
        { kind: "fix", items: ["CLI memberi error bila parameter saling bertentangan, misalnya minyak dan vakum sekaligus."] },
        { kind: "imp", items: ["Header kini menampilkan versi serta tautan ke CLI dan catatan rilis.", "Nilai ketahanan ke tanah ditampilkan di bawah Um."] },
      ],
    },
    {
      version: "2.3.1",
      date: "2026-11",
      title: "Pengingat pembaruan lebih cepat, formulir lebih ringkas",
      groups: [
        { kind: "imp", items: ["Setiap run, CLI memeriksa versi baru dan menambahkan catatan satu baris bila ada.", "Kotak tempel dan Salin tautan di atas formulir dihapus.", "Catatan autotrafo memakai kata yang lebih sederhana."] },
      ],
    },
    {
      version: "2.3.0",
      date: "2026-11",
      title: "Halaman didesain ulang, dan tempel pelat nama untuk mengisi formulir",
      groups: [
        { kind: "new", items: ["Tempel satu baris pelat nama atau tender ke formulir, dan formulir terisi sendiri.", "Salin tautan mengirim pilihan Anda saat ini ke rekan.", "CLI punya --version dan menyarankan parameter yang benar bila Anda salah ketik."] },
        { kind: "fix", items: ["Kasus tanpa beban tidak lagi tampil di luar katalog bila daftar punya tipe yang cocok.", "Kode tap yang tidak ada di diagram katalog selalu disertai catatan.", "Karakter lebar penuh di pelat nama kini terbaca benar."] },
        { kind: "imp", items: ["Halaman didesain ulang: formulir menjadi satu daftar, hasil menjadi satu kartu dengan bilah beban, serta warna dan ikon baru.", "Saat dicetak, hanya kartu hasil yang keluar."] },
      ],
    },
    {
      version: "2.2.0",
      date: "2026-10",
      title: "CLI kini mengingatkan saat ada pembaruan",
      groups: [
        { kind: "new", items: ["CLI memeriksa versi baru paling banyak sekali sehari dan mengingatkan Anda untuk memperbarui. CLI tidak pernah memperbarui dirinya sendiri."] },
      ],
    },
    {
      version: "2.1.0",
      date: "2026-10",
      title: "Tipe langsung mengikuti input Anda",
      groups: [
        { kind: "imp", items: ["Tipe diperbarui begitu Anda mengubah nilai. Tombol Pilih sudah tidak ada.", "Kartu hasil menaruh beban di samping rating tipe dan menunjukkan berapa yang terpakai.", "Di ponsel, tipe tetap di bagian bawah layar dan siap disalin."] },
        { kind: "fix", items: ["Di CLI, jumlah posisi untuk kasar-halus atau pembalik tidak lagi diganti ±8.", "Autotrafo yang dipilih dari arus kini bawaannya menaruh OLTC di ujung TM belitan seri."] },
      ],
    },
    {
      version: "2.0.0",
      date: "2026-10",
      title: "Halaman didesain ulang: pilih menurut jenis trafo dan letak tap",
      groups: [
        { kind: "new", items: ["Pilih jenis transformator (dua belitan atau autotransformator) dan letak OLTC (netral, ujung saluran, ujung TM belitan seri, saluran TM); arus, tegangan tap dan isolasi ke tanah dihitung dari letak itu."] },
        {
          kind: "fix",
          items: [
            "Autotransformator memakai isolasi sistem TT dan hanya OLTC kombinasi; tipe kompon tidak lagi muncul.",
            "Bila isolasi netral tidak diberikan, dipilih pada Um 72.5 dan ditandai Cek OS; netral kelas 35 kV ditandai sama.",
          ],
        },
        { kind: "imp", items: ["Halaman didesain ulang: formulir dan hasil berdampingan, arus, tegangan tap, isolasi ke tanah dan letak OLTC tampil langsung; tata letak khusus ponsel."] },
      ],
    },
    {
      version: "1.3.0",
      date: "2026-10",
      title: "Halaman didesain ulang: kartu hasil menyebut yang harus dicek engineering",
      groups: [
        { kind: "fix", items: ["Bila isolasi melebihi semua tingkat selektor, halaman meminta Anda menghubungi engineering alih-alih memberi tipe DE.", "Persentase tahap dan faktor keamanan menerima desimal.", "Pilihan Bebas dihapus agar tegangan tahap tidak terhitung terlalu rendah."] },
        { kind: "imp", items: ["Halaman didesain ulang: hasil ada di panel besar sebelah kiri, formulir di sebelah kanan.", "Kartu hasil menandai yang harus dikonfirmasi engineering, misalnya tegangan tahap yang belum diisi atau beban di atas rating."] },
      ],
    },
    {
      version: "1.2.9",
      date: "2026-09",
      title: "Baru: SDZV vakum dua titik putus",
      groups: [
        {
          kind: "new",
          items: [
            "Keluarga vakum pemutusan ganda SDZV tersedia, dengan tegangan per tap hingga 6000 V dan kapasitas per tap sekitar 1,5 kali SHZV.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Pemutusan minyak dan vakum kini sama-sama batas mutlak: memilih minyak mengeluarkan tipe vakum dari hasil, dan bila kondisi kerja vakum di atas tangki melebihi semua tipe vakum, alat ini menyatakan di luar katalog alih-alih mengganti dengan tipe reaktor minyak.",
          ],
        },
        {
          kind: "imp",
          items: ["Panduan asisten kini berupa tiga langkah: pasang, kirim, dapatkan tipenya."],
        },
      ],
    },
    {
      version: "1.2.6",
      date: "2026-09",
      title: "Skill asisten punya repositori sendiri",
      groups: [
        {
          kind: "imp",
          items: [
            "Skill asisten pindah ke repositori sendiri dan halaman tutorial langsung menautkannya, sehingga pembaruan lebih cepat sampai.",
          ],
        },
      ],
    },
    {
      version: "1.2.5",
      date: "2026-09",
      title: "Perbaikan jumlah kontak dan faktor keamanan",
      groups: [
        {
          kind: "fix",
          items: [
            "OLTC tanpa beban dengan jumlah kontak tertentu tidak lagi terbaca sebagai 17 posisi.",
            "Faktor keamanan di command line kini bawaannya ×1.0, sama dengan aplikasi web.",
            "Arus kondisi kerja dalam teks alasan dibulatkan, tanpa desimal panjang.",
          ],
        },
        {
          kind: "imp",
          items: ["Asisten menyampaikan daftar asumsi yang lebih lengkap, termasuk jumlah fasa."],
        },
      ],
    },
    {
      version: "1.2.4",
      date: "2026-09",
      title: "Setiap run mencantumkan nilai default",
      groups: [
        {
          kind: "new",
          items: [
            "Asisten dan CLI memberi tahu input mana yang tidak diisi dan nilai bawaan mana yang dipakai, setiap kali dijalankan.",
            "Asisten diterbitkan di dua marketplace skill: WorkBuddy SkillHub dan skillhub.cn.",
          ],
        },
      ],
    },
    {
      version: "1.2.3",
      date: "2026-09",
      title: "Asisten kini punya ikon",
      groups: [
        {
          kind: "imp",
          items: [
            "Asisten kini dilengkapi ikon, sehingga mudah dikenali di marketplace skill WorkBuddy.",
          ],
        },
      ],
    },
    {
      version: "1.2.2",
      date: "2026-09",
      title: "Panduan asisten ditulis ulang",
      groups: [
        {
          kind: "imp",
          items: ["Manual asisten ditulis ulang: bagian atas untuk manusia, bagian bawah untuk AI."],
        },
      ],
    },
    {
      version: "1.2.1",
      date: "2026-09",
      title: "Asisten memahami lebih banyak input",
      groups: [
        {
          kind: "imp",
          items: [
            "Asisten memahami lebih banyak input: tegangan per tap, pemasangan (di dalam tangki, di atas tangki, kering), media pemutus (minyak atau vakum), dan jumlah fasa.",
          ],
        },
      ],
    },
    {
      version: "1.2.0",
      date: "2026-09",
      title: "CLI dan asisten AI diluncurkan",
      groups: [
        {
          kind: "new",
          items: [
            "Alat command line oltc diterbitkan, memakai mesin pemilihan yang sama dengan aplikasi web.",
            "Asisten pemilihan diluncurkan: kirim data trafo ke asisten AI dan dapatkan tipenya.",
            "Pemilihan bisa dilakukan hanya dengan kapasitas trafo; alat ini menurunkan arus lewat maksimum.",
            "OLTC tanpa beban menawarkan skema sambungan sesuai brosur: II pembalik, IV linear, V jembatan tunggal, VI Y-D, VII jembatan ganda, VIII seri-paralel.",
            "Kartu hasil menyebutkan konstruksinya: majemuk, kombinasi, sangkar, atau drum.",
          ],
        },
        {
          kind: "fix",
          items: [
            "Tipe yang tidak ada di brosur atau daftar tipe tidak lagi muncul, misalnya CM2 tiga fasa delta.",
            "OLTC berbeban kombinasi tiga fasa hanya untuk titik netral; kondisi kerja delta atau ujung saluran beralih ke tiga unit satu fasa.",
          ],
        },
      ],
    },
    {
      version: "1.1.0",
      date: "2026-08",
      title: "Minyak atau vakum, preset sekali klik",
      groups: [
        {
          kind: "new",
          items: [
            "Pemutus busur bisa dipilih: minyak atau vakum.",
            "Preset 66, 110, dan 220 kV mengisi kondisi kerja umum dengan satu klik.",
          ],
        },
        {
          kind: "imp",
          items: ["Formulir dan hasil berdampingan dengan tinggi yang sama, sehingga di layar lebar tidak perlu menggulir untuk menekan Pilih."],
        },
      ],
    },
    {
      version: "1.0.0",
      date: "2026-08",
      title: "Rilis pertama",
      groups: [
        {
          kind: "new",
          items: ["Rilis pertama: masukkan data trafo dan dapatkan tipe yang ada di katalog."],
        },
      ],
    },
  ],
};
