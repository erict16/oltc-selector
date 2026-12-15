<div align="center">

[English](README.md) · **简体中文**

# 有载开关选型

**填变压器参数，直接给出分接开关型号。**

有载和无载开关，按 2025 样本册选。六种语言，不含价格。

[![npm](https://img.shields.io/npm/v/oltc-selector?color=2f6bff&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![license](https://img.shields.io/badge/license-MIT-0f172a)](LICENSE)

### [打开网页 →](https://oltc-selector.vercel.app/)

<a href="https://oltc-selector.vercel.app/"><img src="docs/assets/desktop-zh.webp" alt="选型页面：左边填变压器和工况，右边是型号、负载和绕组示意图" width="100%"></a>

</div>

<br>

## 能做什么

把铭牌或招标文件里的参数填进去：容量、电压、调压范围、开关装在哪里。它算出电流、级电压和绝缘水平，再从样本册里挑出**能满足要求的最小型号**，并说明理由。

- **只给真实存在的型号。** 每个型号都在样本册或 2025 清单里，不会编造。
- **算了什么都摆出来。** 每项负载和开关额定值对比，配绕组示意图；需要核实的地方单独提示。
- **哪里用结果都一样。** 网页、AI 助手和命令行用的是同一套选型程序。
- **数据不出本机。** 不用注册，没有价格，不往外发任何数据。

> [!NOTE]
> 这是个人做的辅助工具，不是厂家网站。型号只是起点，订货前请经工程确认。

<br>

## 四种用法

### 1 · 网页，手机也能用

打开 **[oltc-selector.vercel.app](https://oltc-selector.vercel.app/)**（[镜像](https://erict16.github.io/oltc-selector/)）。边填边出型号。手机上先显示结果，往下改参数时，型号一直留在底部。

<p align="center"><img src="docs/assets/phones-zh.webp" alt="手机上：先看结果；往下改参数时，型号留在底部" width="640"></p>

把网址发给同事，对方打开就是同一个选型。

### 2 · 在 AI 助手里问

Claude Code、Codex、WorkBuddy、ChatGPT 等支持 MCP 的助手都能用。把这段配置贴进它的 MCP 设置：

```json
{ "mcpServers": { "oltc-selector": { "command": "npx", "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"] } } }
```

然后直接用中文问：

> 帮我选个有载开关：25MVA 110±8×1.25%/10.5kV YNd11，高压侧中性点调压。

详细步骤见 [MCP 页](https://oltc-selector.vercel.app/plugin/)。公司内网不能上网的情况见 [docs/mcp.md](docs/mcp.md)（英文）。

### 3 · 在 DeepSeek Harness 里，边聊边改

插件会在对话旁边打开选型页面。AI 把参数填好，你在页面上改，再点「发回对话」。不用联网。在插件里搜 `oltc-selector-dsh` 添加（[插件页](https://oltc-selector.vercel.app/plugin/)）。

### 4 · 命令行

```bash
npx oltc-selector --line "25MVA 110±8x1.25%/10.5kV YNd11" --tap neutral
```

```text
VCV-GIII-350Y/72.5-10193W
出口型号：CV2III-350Y/72.5-10193W
最低满足路径：VCV-G 箱内真空复合式有载开关（选择开关），Ium 350 A ≥ 需求 146 A，Um 72.5 kV。
```

全部参数见 [CLI 页](https://oltc-selector.vercel.app/agents/)，或运行 `npx oltc-selector --help`。

<br>

## 读懂型号

| 部分 | 在 `VCV-GIII-350Y/72.5-10193W` 里 | 含义 |
|------|:----:|------|
| 系列 | `VCV-G` | 真空、复合式、箱内（出口型号 `CV2`） |
| 相数 | `III` | 三相一台（`3x…I` 是三台单相） |
| 电流 | `350` | 额定通过电流，A |
| 接法 | `Y` | 星形中性点（`D` 是角形） |
| Um | `72.5` | 设备最高电压，kV |
| 档位码 | `10193W` | 触头节距 10，19 个工作位置，3 个中间位，正反调 |

中文页面用国内型号：`CV2` 写作 `VCV-G`，`CM2` 写作 `VCM`，`SHZVG` 写作 `CHVT`。英文页面和出口型号用左边的写法。

<details>
<summary><b>能选的全部系列</b></summary>

<br>

| 系列（出口写法） | 类别 | 安装 |
|------|------|------|
| `CV2` | 真空，复合式 | 箱内 |
| `CM2` · `SHZV` · `SDZV` · `SHZVG` | 真空，组合式 | 箱内 |
| `HWV` | 真空，组合式 | 箱顶 |
| `CV` · `SV` | 油浸，复合式 | 箱内 |
| `CM` · `CMD` | 油浸，组合式 | 箱内 |
| `CVT` · `CZ` | 真空，干式变压器用 | 干式 |
| `HWDK` | 油浸，并联电抗器用 | 电抗器 |
| `WSL` | 无载，笼式 | 箱内 |
| `WDG` · `WLG` · `WSG` | 无载，鼓式 | 箱内 |

</details>

<br>

## 怎么选的

```mermaid
flowchart LR
  A["变压器<br/>容量 · 电压 · 开关位置"] --> B["工况<br/>电流 · 级电压 · Um"]
  B --> C["能满足的型号<br/>从小到大"]
  C --> D{"样本册或 2025 清单里有吗？"}
  D -- 有 --> E["型号 · 理由 · 提示"]
  D -- 没有 --> F["下一个型号"]
  F --> D
```

电流、级电压和 Um 由开关装在哪里决定。十一条详细规则见[英文版的 How it picks](README.md#how-it-picks)。

<br>

## 开发

<details>
<summary><b>运行、测试、构建</b></summary>

<br>

仓库需要 Node.js 22.12 或更高版本（发布的命令行在 20 上就能跑）。

```bash
npm install
npm run dev              # http://127.0.0.1:3000
npm test
npm run lint
npm run build            # 静态网站，输出到 out/
npm run oltc -- --help   # 从源码跑命令行
npm run pack:cli         # 打 npm 包，在 pack/
```

目录说明和 CI 见[英文版的 Develop](README.md#develop)。

</details>

---

<div align="center">

[更新记录](https://oltc-selector.vercel.app/changelog/) · [条款](https://oltc-selector.vercel.app/terms/) · [隐私](https://oltc-selector.vercel.app/privacy/) · MIT · 仅供参考

</div>
