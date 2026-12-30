<div align="center">

<br>

<a href="https://oltc-selector.vercel.app/">
  <img src="plugins/oltc-selector/assets/icon.svg" width="56" height="56" alt="OLTC Selector">
</a>

# 有载开关选型 · OLTC Selector

**输入变压器铭牌，直接算出真实可用的分接开关型号。**

有载（OLTC）与无载（OCTC）选型严格对照技术样本与目录表。<br>
浏览器与 AI 助手共用同一套确定性引擎 · 支持六种语言 · 不含任何价格。

<br>

**[打开网页版](https://oltc-selector.vercel.app/)** &nbsp;·&nbsp; **[AI 选型插件](https://oltc-selector.vercel.app/plugin/)** &nbsp;·&nbsp; **[更新记录](https://oltc-selector.vercel.app/changelog/)** &nbsp;·&nbsp; **[npm](https://www.npmjs.com/package/oltc-selector)** &nbsp;·&nbsp; **[English](README.md)**

<br>

<a href="https://oltc-selector.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/desktop-zh.webp">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/desktop-zh.webp">
    <img src="docs/assets/desktop-zh.webp" alt="有载开关选型界面：左侧填写变压器与工况参数，右侧实时显示型号、负载余量与绕组接线图" width="100%">
  </picture>
</a>

</div>

---

### 解决什么问题

拿到一份标书或订货规范书，要把分接开关选对，得同时算准调压点电流、自耦变变磁通匝数、级电压、分接选择器等级（`B / C / D / DE`，SHZV 另有 `E`）以及各系列各自的样本耐压表（`Um`、`a`、`a1`、`b`、`c1`、`c2`），还要避开样本里根本不存在的组合。

OLTC Selector 在本地直接算完工况，挑出**能覆盖所有限值的最小真实样本型号**，并把计算过程、负载占比和须工程确认项全部摊开。

- **只出真实存在的型号** —— 每一个输出型号都对照技术样本与目录表核验，绝不拼凑造不出来的型号。
- **全透明，不是黑盒** —— 负载占比条、可交互绕组接线图、完整 KaTeX 计算公式，加上工频/雷电倒挂、`a1 > a`、单三相 3 倍口径错等物理防呆提醒。
- **绝缘只填一遍** —— 开关设备电压、分接选择器等级可以直接选，标书上的耐压（`LI / AC kV`）也可以直接填，引擎按有载/无载/电抗器各自样本表自动上靠。
- **网页和 AI 一套引擎** —— 浏览器本地秒算；同时提供本地 MCP 服务，在 Claude Code、Codex、Antigravity、WorkBuddy 和 DeepSeek Harness 里离线可用。

> [!NOTE]
> 个人开发的工程辅助工具，非厂家官方软件。给出的型号仅作选型起点，正式订货前请经工程确认。

---

### 真实选型示例

```text
输入       240 MVA · 220±8×1.25% / 15.75 kV · YNd11 · 高压中性点调压
           ──────────────────────────────────────────────────────────
工况       最大电流 699.8 A  ·  级电压 1588 V  ·  级容量 1111 kVA  ·  Um 72.5 kV（自动假定）
           ──────────────────────────────────────────────────────────
主推型号   SHZVIII-1000Y/72.5B-10193W   （满足全部限值的最小真实样本型号）
须注意     未填中性点绝缘强度，自动按 72.5 kV 填入（可选档：126 / 170 / 252 kV）
           110 kV 以上正反调：是否加装电位电阻须按绕组电容核算
```

---

### 型号怎么看

```text
VCV-G   III   -   350   Y   /   72.5   -   10193W
│       │         │     │       │          └─ 档位码：触头节距 10，19 个工作位置，3 个中间位，正反调 (W)
│       │         │     │       └──────────── 开关设备电压 Um (kV)
│       │         │     └──────────────────── 接法：Y = 星点，D = 角形 / 线端 / 分相绝缘
│       │         └────────────────────────── 额定通过电流 Iu (A)
│       └──────────────────────────────────── 相数：III = 三相一台（3x…I 为三台单相）
└──────────────────────────────────────────── 系列：真空、复合式、箱内（出口型号 CV2）
```

中文界面自动优先显示国内型号（`VCV-G` / `VCM` / `CHVT`），括号附出口型号；英文界面自动切为出口型号（`CV2` / `CM2` / `SHZVG`）。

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
| `HWDK` | 真空 · 并联电抗器用 | 电抗器 |
| `WSL` · `WDL` | 无载 · 笼式 | 箱内 |
| `WDG` · `WLG` · `WSG` | 无载 · 鼓式 | 箱内 |

</details>

---

### 在 AI 助手里直接用

一条 npm 命令完成安装或更新——不需要 git，也不用连 GitHub，装完后离线可用。

| AI 助手 | 安装 / 更新命令 | 体验 |
|---------|-----------------|------|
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
<summary><b>手动 MCP 配置（Cursor、Kimi Code 或公司离线内网）</b></summary>

<br>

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

图文步骤与离线包下载：**[oltc-selector.vercel.app/plugin](https://oltc-selector.vercel.app/plugin/)** · 公司内网 HTTP 部署见 [docs/mcp.md](docs/mcp.md)。

</details>

---

### 选型规则与本地开发

电流、级电压与开关设备电压 Um 均由开关安装位置与样本耐压表共同决定。全部 11 条工程规则见 [英文版 Engineering rules](README.md#engineering-rules)。

<details>
<summary><b>从源码运行、测试与打包</b></summary>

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

</details>

---

<div align="center">

[网页版](https://oltc-selector.vercel.app/) · [GitHub Pages 镜像](https://erict16.github.io/oltc-selector/) · [AI 选型插件](https://oltc-selector.vercel.app/plugin/) · [更新记录](https://oltc-selector.vercel.app/changelog/) · [使用条款](https://oltc-selector.vercel.app/terms/) · [隐私说明](https://oltc-selector.vercel.app/privacy/) · [MIT 协议](LICENSE)

<sub>仅供工程参考，正式订货前请向厂家确认最终分接开关型号。</sub>

</div>
