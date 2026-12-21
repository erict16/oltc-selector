<div align="center">

[English](README.md) · **简体中文**

<br>

# 有载开关选型 · OLTC Selector

### 输入变压器铭牌，直接算出分接开关型号。

有载（OLTC）与无载（OCTC）分接开关选型，严格对照技术样本与目录表。<br>
网页和 AI 助手共用同一套选型引擎。六种语言，不含任何价格。

<br>

[![打开网页版](https://img.shields.io/badge/打开网页版-oltc--selector.vercel.app-2864a8?style=for-the-badge)](https://oltc-selector.vercel.app/)
[![AI 选型插件](https://img.shields.io/badge/AI_选型插件-安装指南-18181b?style=for-the-badge)](https://oltc-selector.vercel.app/plugin/)

[![npm](https://img.shields.io/npm/v/oltc-selector?style=flat-square&color=2864a8&label=npm)](https://www.npmjs.com/package/oltc-selector)
[![build](https://img.shields.io/github/actions/workflow/status/erict16/oltc-selector/deploy-pages.yml?style=flat-square&label=build)](https://github.com/erict16/oltc-selector/actions/workflows/deploy-pages.yml)
[![languages](https://img.shields.io/badge/支持语言-6_种-52525b?style=flat-square)](https://oltc-selector.vercel.app/)
[![license](https://img.shields.io/badge/license-MIT-52525b?style=flat-square)](LICENSE)

<br>

<a href="https://oltc-selector.vercel.app/">
  <img src="docs/assets/desktop-zh.webp" alt="有载开关选型界面：左侧填写变压器与工况参数，右侧实时显示型号、负载条与绕组示意图" width="100%">
</a>

</div>

---

## 为什么用它

把铭牌或招标技术要求填进去——容量、电压、调压范围、开关位置。它自动算出通过电流、级电压、级容量和绝缘水平，从样本册里挑出**能满足工况的最小真实型号**，并把计算过程和注意事项摆出来。

<table>
<tr>
<td width="50%" valign="top">

**只给真实存在的型号**<br>
每一个型号都对照技术样本和目录表核对过，绝不凭空拼凑造不出来的型号。

</td>
<td width="50%" valign="top">

**计算过程全部摆出来**<br>
各项负载与额定值对比条、绕组接线示意图、完整计算公式，以及需要工程确认的提示，全部展开可见。

</td>
</tr>
<tr>
<td width="50%" valign="top">

**网页和 AI，一套引擎**<br>
浏览器和各款 AI 助手跑的是同一份选型代码；也能直接反查、核验已有型号是否满足变压器工况。

</td>
<td width="50%" valign="top">

**本地运行，不含价格**<br>
选型计算全部在本地完成，不用注册，不涉价格，支持浅色 / 深色模式，插件装好后离线可用。

</td>
</tr>
</table>

> [!NOTE]
> 这是个人开发的工程辅助工具，不是厂家官方网站。给出的型号仅作选型起点，正式订货前请经工程确认。

---

## 网页版与手机端

直接打开 **[oltc-selector.vercel.app](https://oltc-selector.vercel.app/)**（[GitHub Pages 镜像](https://erict16.github.io/oltc-selector/)）。

- **边改边算** —— 调任何一个参数，型号、负载余量和绕组示意图实时跟着变。
- **工况覆盖全** —— 双绕组 / 三绕组变压器、自耦变压器（中性点 / 串联绕组中压端 / 中压线端）、干式变压器、并联电抗器，以及笼式 / 鼓式无载开关。
- **支持指定耐压** —— 招标书给了具体雷电冲击或工频耐压值（`a`、`a1`、`b`、`c1`、`c2`）时，可以直接填进去校验。
- **六种语言** —— 中文 · English · Tiếng Việt · Español · Türkçe · Bahasa Indonesia。

<p align="center">
  <img src="docs/assets/phones-zh.webp" alt="手机端界面：结果优先展示，向下改参数时型号栏固定在底部" width="640">
</p>

---

## 在 AI 助手里直接用

一条命令从 npm 安装——不需要 git，也不用连 GitHub，装完支持离线运行。

| AI 助手 | 安装命令 | 体验 |
|---------|----------|------|
| **Claude Code** | `npx -y oltc-selector@latest setup claude` | 对话选型 + 侧边栏实时联动 |
| **Codex** | `npx -y oltc-selector@latest setup codex` | 对话选型 + 开关选型技能 |
| **Antigravity** | `npx -y oltc-selector@latest setup antigravity` | 对话选型 + 右侧离线交互面板 |
| **WorkBuddy** | `npx -y oltc-selector@latest setup workbuddy` | 对话选型 + 开关选型技能 |
| **DeepSeek Harness** | `npx -y oltc-selector@latest setup dsh` | 对话选型 + 右侧离线面板，改完一键「发回对话」 |
| **其他 MCP 客户端** | 粘贴下方 JSON 配置 | 标准 stdio 或内网 HTTP MCP 服务 |

装好之后，直接说人话提问：

> 「帮我选个有载开关：240MVA 220±8×1.25%/15.75kV YNd11，高压侧中性点调压。」
>
> 「帮我核对一下 VCV-GIII-350Y/72.5-10193W 能不能用在 40MVA 110±8×1.25%/10.5kV YNd11 上？」

<details>
<summary><b>手动 MCP 配置（ChatGPT、Cursor、Kimi Code 或公司离线内网）</b></summary>

<br>

把下面这段配置贴进客户端的 MCP 设置里即可：

```json
{
  "mcpServers": {
    "oltc-selector": {
      "command": "npx",
      "args": ["-y", "-p", "oltc-selector@latest", "oltc-mcp"]
    }
  }
}
```

图文步骤和离线包下载： **[oltc-selector.vercel.app/plugin](https://oltc-selector.vercel.app/plugin/)** · 公司内网 HTTP 部署见 [docs/mcp.md](docs/mcp.md)。

</details>

---

## 型号怎么看

型号里的每一段都对应明确的物理和电气参数：

```text
VCV-G   III   -   350   Y   /   72.5   -   10193W
│       │         │     │       │          └─ 档位码：触头节距 10，19 个工作位置，3 个中间位，正反调 (W)
│       │         │     │       └──────────── 设备最高电压 Um (kV)
│       │         │     └──────────────────── 接法：Y = 星形中性点，D = 角形 / 线端
│       │         └────────────────────────── 额定通过电流 Iu (A)
│       └──────────────────────────────────── 相数：III = 三相一台（3x…I 为三台单相）
└──────────────────────────────────────────── 系列：真空、复合式、箱内（出口型号 CV2）
```

中文界面自动使用国内型号：`VCV-G`（出口 `CV2`）、`VCM`（出口 `CM2`）、`CHVT`（出口 `SHZVG`）；切到英文自动切回出口型号。

<details>
<summary><b>支持的全部 18 个开关系列</b></summary>

<br>

| 系列（出口 / 国内） | 灭弧与结构 | 安装方式 |
|--------------------|-----------|---------|
| `CV2`（`VCV-G`） | 真空 · 复合式 | 箱内 |
| `CM2`（`VCM`）· `SHZV` · `SDZV` · `SHZVG`（`CHVT`） | 真空 · 组合式 | 箱内 |
| `HWV` | 真空 · 组合式 | 箱顶 |
| `CV` · `SV` | 油浸 · 复合式 | 箱内 |
| `CM` · `CMD` | 油浸 · 组合式 | 箱内 |
| `CVT` · `CZ` | 真空 · 干式变压器用 | 干式 |
| `HWDK` | 油浸 · 并联电抗器用 | 电抗器 |
| `WSL` · `WDL` | 无载 · 笼式 | 箱内 |
| `WDG` · `WLG` · `WSG` | 无载 · 鼓式 | 箱内 |

</details>

---

## 选型逻辑

```mermaid
flowchart LR
  A["变压器参数<br/>容量 · 电压 · 开关位置"] --> B["工况计算<br/>电流 · 级电压 · Um · 耐压"]
  B --> C["满足工况的候选型号<br/>从小到大排序"]
  C --> D{"样本册或目录表<br/>里真实存在？"}
  D -- 是 --> E["型号 · 计算过程 · 提示"]
  D -- 否 --> F["试下一个型号"]
  F --> D
```

电流、级电压和设备最高电压 Um 都由开关安装位置决定。全部十一条详细工程规则见[英文版 Engineering rules in detail](README.md#how-it-picks-a-type)。

---

## 本地开发

<details>
<summary><b>运行、测试与打包</b></summary>

<br>

开发环境需要 **Node.js 22.12+**（打包后的 MCP 服务在 **Node.js 20+** 即可运行）。

```bash
npm install
npm run dev              # 启动本地网页 http://127.0.0.1:3000
npm test                 # 运行单元测试与目录回归测试
npm run lint             # 代码检查
npm run build            # 构建静态网站到 out/
npm run mcp -- --http    # 从源码启动 HTTP 模式 MCP 服务
npm run pack:mcp         # 打包 npm 发布包到 pack/
npm run pack:dsh         # 打包 DeepSeek Harness 离线插件到 pack-dsh/
```

目录结构与 CI 说明见[英文版 Development](README.md#development)。

</details>

---

<div align="center">

[更新记录](https://oltc-selector.vercel.app/changelog/) · [AI 选型插件](https://oltc-selector.vercel.app/plugin/) · [使用条款](https://oltc-selector.vercel.app/terms/) · [隐私说明](https://oltc-selector.vercel.app/privacy/) · [MIT 协议](LICENSE)

<sub>仅供工程参考，正式订货前请向厂家确认最终分接开关型号。</sub>

</div>
