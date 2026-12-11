<div align="center">

[English](README.md) · **简体中文**

<img src="docs/assets/hero.svg" alt="OLTC Selector：型号 CV2III-350Y/72.5-10193W，每一段都标了含义" width="100%">

# 有载开关选型

**填变压器工况，得到 2025 样本册里能覆盖它的最小分接开关型号。**

有载和无载 · 2025 样本册 · 六种语言 · 不含价格

[![npm](https://img.shields.io/npm/v/oltc-selector?color=2f6bff&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![license](https://img.shields.io/badge/license-MIT-0f172a)](LICENSE)

### [打开网页版](https://oltc-selector.vercel.app/) · [镜像](https://erict16.github.io/oltc-selector/) · [CLI 页](https://oltc-selector.vercel.app/agents/) · [DeepSeek Harness 插件](https://oltc-selector.vercel.app/dsh/) · [npm](https://www.npmjs.com/package/oltc-selector) · [更新记录](CHANGELOG.md)

</div>

> [!NOTE]
> 这是个人做的辅助工具，不是厂家网站，也不含价格。型号只是起点，订货前需要工程确认。

**本页：** [读懂型号](#读懂型号) · [网页](#网页) · [AI 助手](#ai-助手) · [命令行](#命令行) · [怎么选的](#怎么选的) · [开发](#开发)

<br>

## 读懂型号

| 部分 | 在 `CV2III-350Y/72.5-10193W` 里 | 含义 |
|------|:----:|------|
| 系列 | `CV2` | 真空、复合式（选择开关）、箱内 |
| 相数 | `III` | 三相一台。`3x…I` 是三台单相 |
| 电流 | `350` | 额定通过电流，A |
| 接法 | `Y` | 星形中性点。`D` 是三角形 |
| Um | `72.5` | 设备最高电压，kV |
| 档位码 | `10193W` | 触头节距 10，19 个工作位置，3 个中间位，正反调（`W`） |

中文网页按国内叫法显示三个系列：`CV2` 显示为 `VCV-G`，`CM2` 显示为 `VCM`，`SHZVG` 显示为 `CHVT`。命令行和其他语言用上表的写法。

<details>
<summary><b>选型覆盖的全部系列</b></summary>

<br>

| 系列 | 类别 | 安装 |
|------|------|------|
| `CV2` | 真空，复合式 | 箱内 |
| `CM2` · `SHZV` · `SDZV` · `SHZVG` | 真空，组合式 | 箱内 |
| `HWV` | 真空，组合式 | 箱顶 |
| `CV` · `SV` | 油浸，复合式 | 箱内 |
| `CM` · `CMD` | 油浸，组合式 | 箱内 |
| `CVT` · `CZ` | 真空，干式变压器用 | 干式 |
| `HWDK` | 油浸，电抗器用 | 电抗器 |
| `WSL` | 无载，笼式 | 箱内 |
| `WDG` · `WLG` · `WSG` | 无载，鼓式 | 箱内 |

</details>

## 网页

<p align="center">
<img src="docs/assets/phone-form-zh.png" alt="手机上的表单：变压器和工况两张卡，型号固定在底部" width="280">
&nbsp;&nbsp;&nbsp;
<img src="docs/assets/phone-result-zh.png" alt="手机上的结果：型号、各段含义、负载条和绕组示意图" width="280">
</p>

| 卡片 | 填什么 |
|------|------|
| **变压器** | 类型、开关位置、调压绕组接法、额定电压、开关对地绝缘 |
| **工况** | 容量或通过电流、调压方式、± 级数、单次调节比例、中间位、相数 |
| **开关** | 有载或无载、灭弧方式、开关结构、安装方式、选择器绝缘等级（选字母，或填耐压值）、最大通过电流安全系数 |

结果卡上有：型号和复制按钮、型号每一段的含义、负载条（电流、级电压、级容量）、开关数据（开关结构、对地耐压、安装方式、变压器档位）、绕组示意图、须处理的提示、其他可选型号。点其他可选里的型号，它就换到卡上。

<details>
<summary><b>还有几点</b></summary>

<br>

- 下拉框里选“自定义”，可以自己输入数值。
- 表单内容保存在网址里（`#` 后面）。把网址发给别人，打开就是同一个选型。
- 点绕组示意图上的点，可以把开关换到那个位置。
- 手机上型号固定在底部，点箭头跳到完整结果。
- 打印时只出结果卡。
- 语言：中文、English、Tiếng Việt、Español、Türkçe、Bahasa Indonesia。第一次打开跟随浏览器语言。

</details>

## AI 助手

能运行命令的助手都可以（Claude、ChatGPT、Codex）。把这句话发给它：

```text
请用 npm 上的 oltc-selector 帮我选分接开关型号。先运行 npx -y oltc-selector@latest --help 看用法，缺的参数来问我。
```

然后像聊天一样发参数：

> 帮我给这个一拖二的变压器选个型：110 kV，有载 ±8×1.25%，无载 5 档，350 A，高压侧中性点调压。

它会按有载、无载各跑一次，回两个型号，各带理由和提示。[CLI 页](https://oltc-selector.vercel.app/agents/)有这句话和更多例子，六种语言。

## 命令行

命令行工具在 npm 上：**[oltc-selector](https://www.npmjs.com/package/oltc-selector)**。安装、例子和全部参数都在那一页（英文）。

```bash
npm i -g oltc-selector
```

网页、AI 助手、命令行和 MCP 用的是同一个选型程序（`selectOltc`），结果一样。

## MCP

ChatGPT、Claude Code、WorkBuddy 或内网自建模型上的 agent，凡是支持 MCP 的都能用。npm 包里多一个命令 `oltc-mcp`：一个文件，Node.js 20 就能跑，不联网。

```bash
oltc-mcp --http --host 0.0.0.0 --port 8787   # 地址 /mcp
```

两个只读工具：`select_tap_changer`（参数就是命令行的参数，返回命令行的 JSON）和 `explain_type`（逐段解读型号，并检查目录里有没有）。Docker、stdio 和口令见 [docs/mcp.md](docs/mcp.md)（英文）。

## 怎么选的

```mermaid
flowchart LR
  A["变压器<br/>容量 · 电压 · 开关位置"] --> B["工况<br/>最大电流 · 级电压 · Um"]
  B --> C["能覆盖工况的型号排序<br/>CV2 → CM2 → SHZV → SDZV → SHZVG"]
  C --> D{"样本册或 2025 清单里有吗？"}
  D -- 有 --> E["型号 · 理由 · 提示"]
  D -- 没有 --> F["排序里的下一个"]
  F --> D
```

电流、级电压和 Um 由开关所在的位置决定，不由手填的 Y 或 D 决定。十一条选型规则见[英文版的 How it picks](README.md#how-it-picks)。

## 开发

仓库需要 Node.js 22.12 或更高版本（发布的命令行在 20 上就能跑）。

```bash
npm install
npm run dev        # http://127.0.0.1:3000
npm test
npm run lint
npm run build      # 静态导出到 out/
npm run oltc -- --help   # 从源码跑命令行
npm run pack:cli   # 打 npm 包，在 pack/
```

目录、CI 和 OS 回归数据见[英文版的 Develop](README.md#develop)。

---

<div align="center">

[条款](https://oltc-selector.vercel.app/terms/) · [隐私](https://oltc-selector.vercel.app/privacy/) · MIT · 仅供参考

</div>
