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
 *  in that release, for the big redesigns only (not small steps). Screenshots are
 *  real runs of that tag, in public/changelog/. */
export const RELEASE_META: Record<string, { day?: string; image?: string }> = {
  "3.0.4": { day: "2026-12-12", image: "/changelog/v3.0.4.webp" },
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
 * translated. Keep sentences complete, concrete, and public-facing.
 */
export const RELEASES: Record<Lang, Release[]> = {
  zh: [
    {
      version: "3.0.4",
      date: "2026-12",
      title: "工况分页签，其他可选做成按钮",
      groups: [
        { kind: "imp", items: ["「工况」右上角加了「按容量 / 按电流」两个页签。容量和电流都可以直接在框里输入，单位在框内，右边的箭头可以展开常用值；原来单位后面的列表按钮去掉了。", "「其他可选」每一行做成按钮，一眼能看出可以点；「裕度充足」改成和上方一样的绿色标签，复制图标也更清楚。"] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "界面细节打磨",
      groups: [
        { kind: "imp", items: ["型号栏的 Um 下面不再重复耐压值，下方参数里已经有了。「开关对地绝缘」选自动时只写「自动」。", "「其他可选」直接展开，不用再点；鼠标移上去整行高亮。", "MCP 页第一步改成：把配置发给 AI 助手，让它帮你装上。"] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "选型电流可选按额定",
      groups: [
        { kind: "new", items: ["「开关」里新增「选型电流」：默认按最负分接电流选型，跟以前一样；也可以改成按额定电流选型。选额定时，安全系数自动变成 ×1.2，可以再改。右侧电流一栏会写明「额定电流 ×1.2」。"] },
        { kind: "imp", items: ["安全系数改名为「电流安全系数」，两种选法共用。按最负分接选、系数不是 ×1 时，电流一栏也写明系数，例如「最负分接通过电流 ×1.2」。", "命令行加 --basis rated，MCP 和 DSH 插件加 basis，用法同网页。"] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "DeepSeek Harness 插件：面板跟着对话变",
      groups: [
        { kind: "imp", items: ["在 DeepSeek Harness 里和 AI 聊选型时，右侧面板会自己打开；AI 每选一次，面板就换成新的参数和型号，不用再点「在面板打开」。面板跟着对话的语言走，用中文聊就是中文。插件页的截图换成了真实操作的视频。"] },
        { kind: "fix", items: ["在面板里改了参数再点「发回对话」，改动现在都会带回给 AI，之前可能丢失。", "型号两个名字都给：国内型号在前，出口型号放括号里，不再问是国内还是出口项目。命令行也多一行出口型号。"] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "新增 DeepSeek Harness 插件，选型结果可在面板里修改",
      groups: [
        { kind: "new", items: ["新增 DeepSeek Harness 插件：AI 选好型号后，点「在面板打开」，右侧会显示网页版的参数和接线图。改完点「发回对话」，AI 会给出新型号。不用联网，不含价格。在插件页输入 oltc-selector-dsh 就能安装，以后也在插件页更新。"] },
        { kind: "imp", items: ["命令行和 MCP 默认给国内型号（VCM、VCV-G、CHVT），并会提醒；要出口型号，告诉 AI 或加 --naming export。", "MCP 页面重做：在 Claude Code、WorkBuddy、Codex 里贴一段配置就能用，始终是最新版本。内网服务器的部署方法放在页面下方。", "变压器部分新增「绕组绝缘水平」；安全系数改叫「最负分接电流安全系数」，电流一栏改叫「最负分接通过电流」；类型改为「双绕组 / 三绕组」。", "去掉「选择器绝缘等级」，改由 Um 或绕组绝缘水平自动决定。顶部导航不再有 CLI，命令行页面从 MCP 页进入。"] },
        { kind: "fix", items: ["选型提醒改得更清楚：自动选的会写明，每条一行。命令行手动指定的选择器等级低于常规等级时，也会提醒。结果卡里的接线图放大了，并居中显示。"] },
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
            "不会再选出样本册或 2025 型号表里不存在的型号，比如三相角接的 CM2。",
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
      version: "3.0.4",
      date: "2026-12",
      title: "Duty tabs; other options as buttons",
      groups: [
        { kind: "imp", items: ["The duty card has two tabs, Capacity and Current. Type the value straight into the box with its unit inside; the arrow opens the usual values. The list button after the unit is gone.", "Each row under Other options is a button, so it is clear you can click it; All-round is the same green tag as above, and the copy icon is easier to see."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Interface polish",
      groups: [
        { kind: "imp", items: ["The Um cell no longer repeats the withstand levels; they are in the details below. Switch insulation to earth reads just Auto.", "Other options are always open, and the whole row highlights on hover.", "MCP page, step one: send the config to your assistant and let it install it."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Size on the rated current if you choose",
      groups: [
        { kind: "new", items: ["New \"Size on\" field in the tap changer card: the lowest-tap current by default, as before, or the rated current. On rated the safety factor starts at ×1.2 and can be changed. The current bar then reads \"Rated current ×1.2\"."] },
        { kind: "imp", items: ["The safety factor is now \"Current safety factor\", shared by both. On the lowest tap with a factor above ×1, the current bar shows it too, e.g. \"Current at lowest tap ×1.2\".", "CLI --basis rated; basis in the MCP and the DeepSeek Harness plugin, the same as the web page."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "DeepSeek Harness plugin: the panel follows the chat",
      groups: [
        { kind: "imp", items: ["In DeepSeek Harness the panel opens by itself when the AI picks a type, and changes to the new parameters and type each time it picks again. No need to click Open in panel. The panel speaks the chat's language. The plugin page shows a video of a real run."] },
        { kind: "fix", items: ["Send to chat now carries every change made in the panel back to the AI; some could be lost before.", "Types come with both names: the domestic one first and the export one in brackets, and the AI no longer asks whether the job is for export. The CLI prints the export name on the next line."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "A DeepSeek Harness plugin: check and change the type beside the chat",
      groups: [
        { kind: "new", items: ["New DeepSeek Harness plugin: when the agent has picked the type, Open in panel shows the web page beside the chat with every parameter and the wiring sketch. Change it, press Send to chat, and the agent reads the panel and gives the new type. Works offline, no prices. Add it by name in Plugins (oltc-selector-dsh); updates come through the same page."] },
        { kind: "imp", items: ["The CLI and the MCP give domestic type names by default (VCM, VCV-G, CHVT) and say so under the assumptions; --naming export gives export names.", "New MCP page: paste one config into Claude Code, WorkBuddy or Codex and ask, always on the newest version; the intranet server setup is folded away below.", "The transformer card has the winding insulation; the safety factor now says it is on the lowest-tap current, and the current bar is named current at lowest tap; the type reads two-winding / three-winding.", "The hand-picked selector grade is gone: the grade comes from Um or the winding insulation. The header has no CLI tab; the CLI page is linked from the MCP page."] },
        { kind: "fix", items: ["A selector grade given to the CLI below the Um default now gets a caution. The wiring sketch on the result card is bigger and centred."] },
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
            "Types that are not in the brochure or the 2025 list no longer appear, for example three-phase delta CM2.",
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
      version: "3.0.4",
      date: "2026-12",
      title: "Thẻ chế độ và nút Lựa chọn khác",
      groups: [
        { kind: "imp", items: ["Thẻ chế độ có hai thẻ: Dung lượng và Dòng điện. Gõ giá trị thẳng vào ô, đơn vị nằm trong ô; mũi tên mở các giá trị thường dùng. Nút danh sách sau đơn vị đã bỏ.", "Mỗi hàng trong Lựa chọn khác là một nút, nhìn là biết bấm được; nhãn dư địa dùng thẻ xanh như phía trên, biểu tượng sao chép rõ hơn."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Tinh chỉnh giao diện",
      groups: [
        { kind: "imp", items: ["Ô Um không còn lặp lại mức chịu điện áp; chúng có ở phần chi tiết bên dưới. Cách điện với đất chỉ ghi Tự động.", "Lựa chọn khác luôn mở sẵn, cả hàng sáng lên khi rê chuột.", "Trang MCP, bước một: gửi cấu hình cho trợ lý AI để nó tự cài."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Có thể chọn theo dòng định mức",
      groups: [
        { kind: "new", items: ["Ô mới \"Chọn theo\" trong thẻ bộ chuyển nấc: mặc định là dòng nấc thấp nhất như trước, hoặc dòng định mức. Khi chọn định mức, hệ số an toàn bắt đầu ở ×1.2 và có thể sửa. Thanh dòng điện ghi \"Dòng định mức ×1.2\"."] },
        { kind: "imp", items: ["Hệ số an toàn nay là \"Hệ số an toàn dòng điện\", dùng chung cho cả hai. Khi chọn theo nấc thấp nhất với hệ số trên ×1, thanh dòng điện cũng ghi hệ số, ví dụ \"Dòng ở nấc thấp nhất ×1.2\".", "Dòng lệnh --basis rated; basis trong MCP và plugin DeepSeek Harness, giống trang web."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Plugin DeepSeek Harness: bảng thay đổi theo cuộc trò chuyện",
      groups: [
        { kind: "imp", items: ["Trong DeepSeek Harness, bảng tự mở khi AI chọn kiểu, và chuyển sang thông số và kiểu mới mỗi lần AI chọn lại. Không cần bấm Mở trong bảng."] },
        { kind: "fix", items: ["Gửi vào chat giờ mang mọi thay đổi trong bảng về cho AI; trước đây có thể bị mất.", "Kiểu có cả hai tên: tên trong nước trước, tên xuất khẩu trong ngoặc; AI không còn hỏi dự án có xuất khẩu không. CLI in tên xuất khẩu ở dòng tiếp theo."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Plugin DeepSeek Harness: xem và sửa kiểu ngay bên cạnh chat",
      groups: [
        { kind: "new", items: ["Plugin DeepSeek Harness mới: khi agent đã chọn kiểu, Open in panel mở trang web bên cạnh chat với đủ thông số và sơ đồ đấu nối. Sửa xong bấm Send to chat, agent đọc bảng và cho kiểu mới. Không cần mạng, không có giá. Thêm theo tên trong Plugins (oltc-selector-dsh); bản mới cũng cập nhật tại đó."] },
        { kind: "imp", items: ["CLI và MCP mặc định dùng tên kiểu trong nước (VCM, VCV-G, CHVT) và ghi rõ trong phần giả định; --naming export cho tên xuất khẩu.", "Trang MCP mới: dán một đoạn cấu hình vào Claude Code, WorkBuddy hay Codex rồi hỏi, luôn dùng bản mới nhất; phần máy chủ nội bộ thu gọn bên dưới.", "Phần máy biến áp có thêm cách điện cuộn dây; hệ số an toàn ghi rõ là trên dòng nấc thấp nhất, thanh dòng điện đổi tên thành dòng ở nấc thấp nhất; kiểu ghi là hai cuộn / ba cuộn dây.", "Bỏ ô chọn tay cấp bộ chọn: cấp lấy theo Um hoặc cách điện cuộn dây. Đầu trang bỏ mục CLI; trang CLI mở từ trang MCP."] },
        { kind: "fix", items: ["Cấp bộ chọn nhập cho CLI thấp hơn mặc định theo Um giờ có cảnh báo. Sơ đồ đấu dây trên thẻ kết quả to hơn và nằm giữa."] },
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
            "Không còn chọn kiểu không có trong catalogue hoặc bảng 2025, ví dụ CM2 ba pha đấu tam giác.",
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
      version: "3.0.4",
      date: "2026-12",
      title: "Pestañas de régimen y opciones como botones",
      groups: [
        { kind: "imp", items: ["La tarjeta de régimen tiene dos pestañas, Potencia y Corriente. Escriba el valor en la casilla, con la unidad dentro; la flecha abre los valores habituales. Se quitó el botón de lista tras la unidad.", "Cada fila de Otras opciones es un botón, para que se vea que se puede pulsar; el margen amplio usa la misma etiqueta verde de arriba y el icono de copiar se ve mejor."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Pulido de la interfaz",
      groups: [
        { kind: "imp", items: ["La celda Um ya no repite los niveles de aislamiento; están en los detalles de abajo. El aislamiento a tierra dice solo Automático.", "Otras opciones siempre abiertas; toda la fila se resalta al pasar el ratón.", "Página MCP, paso uno: envíe la configuración al asistente y que él la instale."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Dimensionar con la corriente nominal si lo elige",
      groups: [
        { kind: "new", items: ["Nuevo campo \"Dimensionar con\" en la tarjeta del cambiador: por defecto la corriente en la toma más baja, como antes, o la corriente nominal. Con la nominal el factor de seguridad empieza en ×1.2 y se puede cambiar. La barra de corriente dice \"Corriente nominal ×1.2\"."] },
        { kind: "imp", items: ["El factor de seguridad ahora es \"Factor de seguridad de corriente\", común a ambos. En la toma más baja con un factor mayor que ×1, la barra de corriente también lo muestra, p. ej. \"Corriente en toma más baja ×1.2\".", "CLI --basis rated; basis en el MCP y en el plugin de DeepSeek Harness, igual que la web."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Plugin para DeepSeek Harness: el panel sigue el chat",
      groups: [
        { kind: "imp", items: ["En DeepSeek Harness el panel se abre solo cuando la IA elige un tipo, y cambia a los nuevos parámetros y tipo cada vez que vuelve a elegir. Ya no hace falta pulsar Abrir en el panel."] },
        { kind: "fix", items: ["Enviar al chat ahora lleva a la IA todos los cambios hechos en el panel; antes algunos podían perderse.", "El tipo trae ambos nombres: primero el nacional y entre paréntesis el de exportación; la IA ya no pregunta si el proyecto es de exportación. La CLI muestra el nombre de exportación en la línea siguiente."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Plugin para DeepSeek Harness: revise y cambie el tipo junto al chat",
      groups: [
        { kind: "new", items: ["Nuevo plugin para DeepSeek Harness: cuando el agente ha elegido el tipo, Abrir en el panel muestra la página web junto al chat, con todos los parámetros y el esquema. Cámbielo, pulse Enviar al chat y el agente lee el panel y da el tipo nuevo. Sin red, sin precios. Se añade por su nombre en Plugins (oltc-selector-dsh) y se actualiza desde ahí."] },
        { kind: "imp", items: ["La CLI y el MCP dan por defecto nombres nacionales (VCM, VCV-G, CHVT) y lo indican en los supuestos; --naming export da los de exportación.", "Nueva página del MCP: pegue una configuración en Claude Code, WorkBuddy o Codex y pregunte, siempre con la última versión; el servidor de intranet queda plegado abajo.", "El transformador tiene el aislamiento del devanado; el factor de seguridad indica que va sobre la corriente de la toma más baja, y la barra de corriente se llama corriente en toma más baja; el tipo dice dos devanados / tres devanados.", "Ya no se elige a mano el grado del selector: sale de Um o del aislamiento del devanado. La cabecera ya no tiene CLI; la página de la CLI se enlaza desde la del MCP."] },
        { kind: "fix", items: ["Un grado del selector dado a la CLI por debajo del de Um ahora lleva un aviso. El esquema de conexión de la tarjeta de resultado es más grande y está centrado."] },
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
            "Ya no aparecen tipos que no están en el catálogo ni en la lista 2025, por ejemplo CM2 trifásico en triángulo.",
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
      version: "3.0.4",
      date: "2026-12",
      title: "Görev sekmeleri, düğme olarak diğer seçenekler",
      groups: [
        { kind: "imp", items: ["Görev kartında Güç ve Akım sekmeleri var. Değeri doğrudan kutuya yazın, birim kutunun içinde; ok, sık kullanılan değerleri açar. Birimden sonraki liste düğmesi kaldırıldı.", "Diğer seçeneklerdeki her satır bir düğme, tıklanabildiği belli; geniş pay etiketi yukarıdaki yeşil etiketle aynı, kopyalama simgesi daha belirgin."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Arayüz iyileştirmeleri",
      groups: [
        { kind: "imp", items: ["Um hücresi dayanım değerlerini artık tekrarlamıyor; aşağıdaki ayrıntılarda var. Toprağa yalıtım yalnızca Otomatik yazıyor.", "Diğer seçenekler hep açık; fareyle üzerine gelince tüm satır vurgulanıyor.", "MCP sayfası, ilk adım: yapılandırmayı asistana gönderin, o kursun."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "İsterseniz anma akımına göre seçim",
      groups: [
        { kind: "new", items: ["Kademe değiştirici kartında yeni \"Seçim akımı\" alanı: varsayılan, eskisi gibi en düşük kademe akımı; ya da anma akımı. Anma akımında güvenlik katsayısı ×1.2 ile başlar ve değiştirilebilir. Akım çubuğu \"Anma akımı ×1.2\" yazar."] },
        { kind: "imp", items: ["Güvenlik katsayısının adı artık \"Akım güvenlik katsayısı\"; ikisi için ortak. En düşük kademede katsayı ×1'den büyükse akım çubuğu da gösterir, örn. \"En düşük kademe akımı ×1.2\".", "Komut satırında --basis rated; MCP ve DeepSeek Harness eklentisinde basis, web sayfasıyla aynı."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "DeepSeek Harness eklentisi: panel sohbeti izler",
      groups: [
        { kind: "imp", items: ["DeepSeek Harness'ta yapay zekâ bir tip seçtiğinde panel kendiliğinden açılır ve her yeni seçimde yeni parametrelere ve tipe geçer. Panelde aç'a tıklamak gerekmez."] },
        { kind: "fix", items: ["Sohbete gönder artık panelde yapılan her değişikliği yapay zekâya taşır; önceden bazıları kaybolabiliyordu.", "Tipler iki adla gelir: önce yurt içi adı, parantez içinde ihracat adı; yapay zekâ artık projenin ihracat olup olmadığını sormaz. CLI ihracat adını bir sonraki satırda yazar."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "DeepSeek Harness eklentisi: tipi sohbetin yanında görün ve değiştirin",
      groups: [
        { kind: "new", items: ["Yeni DeepSeek Harness eklentisi: agent tipi seçince Open in panel web sayfasını sohbetin yanında tüm parametreler ve bağlantı şemasıyla açar. Değiştirip Send to chat deyin; agent paneli okur ve yeni tipi verir. Ağsız çalışır, fiyat yok. Plugins sayfasında adıyla eklenir (oltc-selector-dsh) ve oradan güncellenir."] },
        { kind: "imp", items: ["CLI ve MCP varsayılan olarak yerli tip adlarını verir (VCM, VCV-G, CHVT) ve bunu varsayımlarda belirtir; --naming export ihracat adlarını verir.", "Yeni MCP sayfası: Claude Code, WorkBuddy ya da Codex'e bir yapılandırma yapıştırıp sorun, hep en yeni sürümle; iç ağ sunucusu kurulumu aşağıda katlı.", "Transformatör kartında sargı yalıtımı var; güvenlik katsayısı en düşük kademe akımına uygulandığını yazar, akım çubuğunun adı en düşük kademe akımı oldu; tip iki sargılı / üç sargılı olarak geçer.", "Seçici sınıfı artık elle seçilmiyor: Um veya sargı yalıtımından gelir. Başlıkta CLI sekmesi yok; CLI sayfasına MCP sayfasından gidilir."] },
        { kind: "fix", items: ["CLI'ye Um varsayılanının altında verilen seçici sınıfı artık uyarı verir. Sonuç kartındaki bağlantı şeması daha büyük ve ortalı."] },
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
            "Katalogda veya 2025 listesinde olmayan tipler artık çıkmaz, örneğin üç faz üçgen CM2.",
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
      version: "3.0.4",
      date: "2026-12",
      title: "Tab kondisi kerja, opsi lain jadi tombol",
      groups: [
        { kind: "imp", items: ["Kartu kondisi kerja punya dua tab, Kapasitas dan Arus. Ketik nilai langsung di kotak, satuannya di dalam kotak; panah membuka nilai yang umum. Tombol daftar setelah satuan dihapus.", "Setiap baris di Opsi lain berupa tombol, jelas bisa diklik; label margin lega memakai tag hijau yang sama seperti di atas, dan ikon salin lebih jelas."] },
      ],
    },
    {
      version: "3.0.3",
      date: "2026-12",
      title: "Penyempurnaan tampilan",
      groups: [
        { kind: "imp", items: ["Sel Um tidak lagi mengulang nilai ketahanan; nilainya ada di rincian di bawah. Isolasi ke tanah cukup tertulis Otomatis.", "Opsi lain selalu terbuka, dan seluruh baris menyala saat disorot.", "Halaman MCP, langkah pertama: kirim konfigurasi ke asisten dan biarkan ia memasangnya."] },
      ],
    },
    {
      version: "3.0.2",
      date: "2026-12",
      title: "Bisa memilih berdasarkan arus pengenal",
      groups: [
        { kind: "new", items: ["Kolom baru \"Pilih berdasarkan\" di kartu tap changer: bawaannya arus tap terendah seperti sebelumnya, atau arus pengenal. Dengan arus pengenal, faktor keamanan mulai dari ×1.2 dan bisa diubah. Bar arus menulis \"Arus pengenal ×1.2\"."] },
        { kind: "imp", items: ["Faktor keamanan sekarang bernama \"Faktor keamanan arus\", dipakai keduanya. Pada tap terendah dengan faktor di atas ×1, bar arus juga menuliskannya, mis. \"Arus di tap terendah ×1.2\".", "CLI --basis rated; basis di MCP dan plugin DeepSeek Harness, sama dengan halaman web."] },
      ],
    },
    {
      version: "3.0.1",
      date: "2026-12",
      title: "Plugin DeepSeek Harness: panel mengikuti chat",
      groups: [
        { kind: "imp", items: ["Di DeepSeek Harness panel terbuka sendiri saat AI memilih tipe, dan berganti ke parameter dan tipe baru setiap kali AI memilih lagi. Tidak perlu klik Buka di panel."] },
        { kind: "fix", items: ["Kirim ke chat kini membawa semua perubahan di panel kembali ke AI; sebelumnya sebagian bisa hilang.", "Tipe diberi dua nama: nama domestik dulu, nama ekspor di dalam kurung; AI tidak lagi bertanya apakah proyeknya ekspor. CLI menulis nama ekspor di baris berikutnya."] },
      ],
    },
    {
      version: "3.0.0",
      date: "2026-12",
      title: "Plugin DeepSeek Harness: periksa dan ubah tipe di samping chat",
      groups: [
        { kind: "new", items: ["Plugin DeepSeek Harness baru: setelah agent memilih tipe, Open in panel membuka halaman web di samping chat dengan semua parameter dan skema sambungan. Ubah, tekan Send to chat, lalu agent membaca panel dan memberi tipe baru. Tanpa jaringan, tanpa harga. Ditambahkan lewat nama di Plugins (oltc-selector-dsh) dan diperbarui dari sana."] },
        { kind: "imp", items: ["CLI dan MCP memakai nama tipe domestik secara default (VCM, VCV-G, CHVT) dan menyebutkannya di asumsi; --naming export memberi nama ekspor.", "Halaman MCP baru: tempel satu konfigurasi di Claude Code, WorkBuddy atau Codex lalu bertanya, selalu versi terbaru; penyiapan server intranet dilipat di bawah.", "Kartu trafo kini punya isolasi belitan; faktor keamanan menyebut bahwa ia berlaku pada arus tap terendah, dan bilah arus kini bernama arus di tap terendah; tipe tertulis dua belitan / tiga belitan.", "Kelas selektor tidak lagi dipilih manual: kelas diambil dari Um atau isolasi belitan. Header tidak lagi memuat CLI; halaman CLI ditautkan dari halaman MCP."] },
        { kind: "fix", items: ["Kelas selektor yang diberikan ke CLI di bawah default Um kini diberi peringatan. Skema sambungan di kartu hasil lebih besar dan berada di tengah."] },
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
            "Tipe yang tidak ada di brosur atau daftar 2025 tidak lagi muncul, misalnya CM2 tiga fasa delta.",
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
