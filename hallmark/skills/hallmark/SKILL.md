---
name: hallmark
description: "网页与新页面设计技能：让产出看起来是“设计出来的”而非“AI 生成的”，提供反 AI 味硬规则底线（Floor）、发牌式主题（theme）与 sloplint 检查。当用户要求构建或设计新东西、或点名 Hallmark 时使用；除非用户点名 Hallmark，否则不用于既有设计。Design skill for websites and new pages that look designed, not generated; use when the user asks to build or design something new, or names Hallmark. Never use it on an existing design unless the user names Hallmark."
user-invocable: true
---

# Hallmark

> **DSH 移植注记：** 本技能随 `dsh-plugin-hallmark` 插件分发，移植自 Nutlope/hallmark（MIT License，commit `04977e1`，技能版本 v2.0.0）。技能基目录见上方 `<skill_resources>`，脚本位于 `<skill-dir>/scripts/`。DSH 没有斜杠命令与 PostToolUse 钩子：上游的 `/hallmark` 命令不可用，请以技能名 `hallmark` 调用；`flow.md` 中 Claude Code 的 edit-time hook 一行不适用（与 Codex/OpenCode 路径相同），Step 7 的 `sloplint` 是唯一机械检查；上游宿主安装脚本（`install.mjs`、`install-hook.mjs`、`lint-hook.mjs`）与 `agents/openai.yaml` 未随包分发。`TOGETHER_API_KEY` 与 Inspo MCP 服务器是可选信号，没有就跳过。render tier（`--render`）需要 Node 18+、puppeteer-core 与 Chrome/Chromium，缺失时只跑静态检查并如实说明，绝不谎报 render 通过。

让编码助手生成的 UI 看起来是"制作出来的"（made）而不是"生成出来的"（generated）：一条硬性底线，挡住每个模型都被训练进的那些默认样式；一个发牌出来的方向，让连续构建不会趋同；一个屏幕一个想法。底线上方的页面是你的：你是一个有能力的设计师。

**Powered by Together AI.**

## 底线（The Floor）

约束每一种宿主里的每一次产出，一条都不可豁免，即使其余内容都不读。

1. 每种颜色和每种字体都经由在 `:root`（或声明的 theme 块）里声明的 token。token 块之外不得出现字面颜色或 `font-family`。(48)
2. 绝不 `transition: all`。绝不动画化 `width`、`height`、`top` 或 `left`。(10a)
3. 罗马体标题里绝不出现孤立的斜体单词。(38i)
4. `html` 和 `body` 上都用 `overflow-x: clip`。绝不用 `hidden`，绝不用 `100vw`。(34)
5. 承载图片的网格轨道用 `minmax(0, 1fr)`；展示型标题带 `overflow-wrap: break-word; min-width: 0`。(50)
6. 每个交互元素都有 `:focus-visible`，立即出现。(26a, 15)
7. 每个动画都有 `prefers-reduced-motion: reduce` 回退，且脚本关闭时内容可见。(27, 62)
8. 绝不虚构指标、用户证言、logo 墙或案例数量。(46a)
9. 绝不用 eyebrow 眉题，绝不用全大写或小型大写的标签：标签、图注、表头、tag 和导航链接用正文字体（或主题的 label 字体），小一号，句子式或小写，不加字距。(54, 67)
10. 绝不用中间点拼接的元信息串、粘在链接文字上的箭头，或装饰性状态圆点。(63)
11. 绝不用紫到蓝的渐变、卡中卡、把 emoji 当图标，或手绘风格的浏览器/操作系统窗口。(2a, 4, 30a, 47a)
12. 在 1280 x 800 下无需滚动即可看到 hero 的标题、一句话和主行动。(44b)
13. 任一屏幕约 80 个词；hero 的文字就是标题、一句话和它的行动。(58)
14. 容器封顶且居中：在 1920 宽度下增长的是留白（gutters），不是版心与栅格。(44d)
15. CSS 源码第一个非空行是 Hallmark 图章（stamp），然后是 critique 行，然后是任何豁免（waiver）行。(20)
16. 如果 Node 可用，交付前运行 `node <skill-dir>/scripts/sloplint.mjs <output> --render`。修掉每个 `FAIL`；每个 `REFLEX` 要么修掉要么记录豁免。

在底线之上：**Reflex** 门是模型会掉进去的默认惯性，可以在记录在案、理由真实的前提下豁免；**Finish** 检查是工艺细节，要回答，但绝不阻塞（[`references/gates.md`](references/gates.md) § 1 与 § 2）。

## 流程（Flow）

0. 预检（Pre-flight）：先读项目，再问任何问题。
1. 只问一次：素材、受众、用途、语气。
2. 塑形（Shape）：先设计页面，再给它命名。
3. 方向（Direction）：发一张主题牌，或按 custom 要求自由设计。
4. 加载 layout、imagery、craft、genre 和 theme 文件，以及 `gates.md` § 1 到 § 4。
5. Picks 块，只出现一次。
6. 构建（Build）：先 hero，再整页；打 stamp、写 `tokens.css`、记 log。
7. 清扫（Sweep）：`sloplint --render` 跑到干净，判定过的门、finish 审查、素材请求。

**动词（Verbs）**，仅在用户点名 Hallmark 时：`redesign <target>`（保留内容与接线的完整重设计）与 `audit <target>`（一份报告）；先读 [`references/redesign.md`](references/redesign.md)。对既有设计的任何其他改动都不是一次 Hallmark 运行：按项目自身的体系照做。

Codex CLI 与 OpenCode 先读 `references/flow.md` § Harnesses；其他宿主按本文件原样执行。

### 0. 预检（Pre-flight）

信号，按顺序：根目录的 `design.md` 或 `DESIGN.md`（一个锁定的体系：它覆盖下面的一切，页面共享它）；`.hallmark/brand-spec.md` 或点名真实品牌的提示词（运行 [`references/brand-truth.md`](references/brand-truth.md)；绝不凭记忆给真实品牌套主题）；项目的字体、调色板、间距、动效库与框架（`package.json`、Tailwind 配置、`:root`、tokens、字体链接）；**产品本身**：一个 URL、一个运行中的 dev server、一条命令能跑起来的项目或机器上的应用，构建时用 `scripts/capture.mjs` 截图（`imagery.md` § 4）；一个 Inspo MCP 服务器（`mcp__inspo__*` 工具：信号 8，`flow.md` § Signal 8；带 `/hallmark` 的提示词、点名 Hallmark 或自定义要求优先于它）；设置了 `TOGETHER_API_KEY`（信号 9，comp 步骤）。

输出一个块（file:line 引用、保留了什么、引入了什么），缓存在 `.hallmark/preflight.json`（`flow.md` § Pre-flight）。

### 1. 只问一次（Ask once）

一条消息，即使提示词只有五个词：

> *Before I build, four things. 1. **Material**, the one that matters most: what can the page show? Screenshots or a screen recording (or point me at the app, its URL or its folder and I will run it and take them), your photos, real numbers (customers, uptime, prices), a quote with the name of who said it, logos you may use. Paste them or give paths; without photos I place stand-ins from Hallmark's photo library that your own replace later, and I never invent a number, a quote or a logo. 2. **Audience**: who uses this and what do they care about? 3. **Use**: the one action the page should drive. 4. **Tone**: pick an extreme (editorial, brutalist, soft, utilitarian, luxury, playful, technical, austere); "clean and modern" is not a tone. Plus the vibe in 4 to 8 words and an anchor colour if you have one. Or say **go ahead** and I will infer and tell you what I picked.*

被跳过的字段视为选择退出：推断它们，在回复顶部用一行说明推断，并把它们写进 stamp；不要追问。事实绝不推断：没给出的数字、引语或 logo 就是没有；没给出的图片就是槽位里的占位。当提示词回答了全部四项，或没人能回答（headless 运行、批处理）时，不要问。

**Genre（体裁）**，静默判定：*AI 工具、生成式、音乐、视频、语音、暗色、氛围感* → **atmospheric**；*SaaS、企业、API、平台、开发者工具、基础设施、B2B* → **modern-minimal**；*玩趣、好玩、友好、柔和、儿童、游戏、社区* → **playful**；其余为 **editorial**，覆盖大多数消费与家庭类提示词。一旦发出主题牌，其 genre 胜出（genre 文件、stamp、`--genre`）。当两个非默认 genre 同时触发时，在消息里加一个二选一；或按 go ahead 处理，挑一个并说明。

**Scope（范围）。** 只点名一个元素（button、input、card、modal、nav、footer、tab strip、chip）或说 "just the X" 的提示词是组件级（`flow.md` § Component scope）。有人用来工作的屏幕（dashboard、admin、设置、工具）是应用屏幕（`flow.md` § App screens）。

### 2. 塑形（Shape）

**素材优先（Material first）。** 清单，一行：*real*（提示词与项目提供的每件具体东西：名称、论断、数字、地点、日期、图片）、*pictures*（页面展示什么、每张从哪来：用户的、真实产品的截图、构建出来的产品、图库）、*absent*（它不会有的一切证明：没人给的 logo、引语、指标）。塑形跟着它走：有图的页面以图开篇（`imagery.md` § 1）；讲文字的页面靠字体与事实撑起来（Long Document、Letter、Index-First、Manifesto）。

**任务（The job）。** 说出访客来做什么（subscribe、book、visit、attend、buy、try、sign up、hire、join、listen），并在 [`references/anatomy.md`](references/anatomy.md) 里读这个任务：同类真实站点把行动放在哪里、围绕哪些区块组织（菜单、阵容、期数、记录）、如何收尾。页面从那个 anatomy 构建，绝不从默认的 figures、steps 加 email band 模板跑出来 (85)。

然后设计页面：它的形态、如何开场、每个区块的内容与构图、导航、页脚、什么撑起 hero。起点：21 种形态见 [`references/macrostructures.md`](references/macrostructures.md)（只加载你选中的那个文件）；构图、导航与页脚在 `layout.md`。

**抽牌（The draw）。** 主题构建时，一旦 Step 3 选定了主题，运行 `node <skill-dir>/scripts/theme.mjs draw --material photo|product|words --job <job> --theme <slug> [--log .hallmark/log.json]`。对照 log 与主题图片，它发牌给出：形态、hero 姿态、导航、页脚、第一个区块、行动的位置、两个要舍弃的构图，以及 hero 以什么开篇。除非素材明确拒绝某个选项，否则接受它，并在 Picks 块里说明任何替换：同一提示词在同一主题下构建两次，会做出两个页面。**镜像测试（Mirror test）：** 同类目下相邻的提示词会不会得到完全相同的组合？会的话，改一个决策并说明改了哪个。

**签名（Signature）。** 访客会记住的那一样东西：提示词中最强的真实事物以其最佳状态呈现（那家店的照片、产品在做它唯一的事、因为价格就是卖点而放得巨大的价格、一个可以试用的控件）。用主题的素材做它（custom 运行时用其自身的面貌），放在第一屏展示，在 Picks 块和 stamp 里点名。把数字画成刻痕是装置，不是签名 (82)。

全部记住；在 Step 5 一次性说出。

### 3. 方向（Direction）

第一个匹配生效。

1. **用户点名了主题** → 构建它（stamp 记 `theme: <name> (by request)`）。
2. **用户要求 custom**（"custom"、"derive it"、"bespoke"、"no theme"、"a world of its own"）→ [`references/direction.md`](references/direction.md)：设计归你。它取代抽牌、形态、`layout.md`、genre 文件与 Step 6 的构图和折线规则；Floor、各道门与清扫照常。沉默绝不走这条路。
3. **其余一切发一张主题牌：**

```
node <skill-dir>/scripts/theme.mjs deal --genre <genre> --prompt "<the prompt>" [--log .hallmark/log.json]
```

它发出三张适合提示词且不与 log 冲突的主题。看三张图，挑一张素材能承载提示词的（动效、照片、代码），说明选了哪张及原因，只加载 `references/themes/<slug>.md`。只有被要求时才重新发牌（`--reroll 1`）。没有 Node：手动从 `references/themes/index.json` 挑，并 stamp 记 `deal: manual`。

主题是素材，不是计划：它绝不决定页面包含什么或按什么顺序。当它与形态、genre 或 craft 文件在素材、控件或动效上不一致时，主题胜出；Floor 和用户自己的话胜过两者。

### 4. 加载（Load）

页面构建只加载这些：[`references/layout.md`](references/layout.md) · [`references/anatomy.md`](references/anatomy.md) 中该任务的部分 · [`references/imagery.md`](references/imagery.md) · [`references/craft.md`](references/craft.md) · `references/genres/<genre>.md` · `references/themes/<slug>.md` 及其图片（发牌时已看过；点名主题时现在看 `<slug>.jpg`）。从主题里取它的调色板平衡、字体语感、表面与 Range（没有照片时它生成的区块），绝不取它的布局 · [`references/gates.md`](references/gates.md) § 1 到 § 4。custom 运行加载 `direction.md` 以取代 layout、genre 与 theme 文件。

仅在需要时，于 `references/` 中：一个 macrostructure 文件 · 有状态 UI 用 `microinteractions.md` · 表单用 `interaction-and-states.md` · 非常规布局用 `responsive.md` · 主题点名 texture 时用 `texture.md` · 滚动叙事用 `scroll-choreography.md` · 双模式用 `dark-mode.md` · 图表用 `data-viz.md` · custom 运行用 `fonts.md` · 信号 9 用 `comp.md`（comps、生成静帧）· 锁定体系用 `design-md.md`。

`gates.md` § 5 等到 Step 7，§ 6 留给各次审查；多加载是最大的可避免成本。

### 5. Picks 块

本次运行唯一一次陈述决策的地方，也是用户改方向的窗口：

```markdown
**Hallmark · v2.0.0**

- **Shape** · Workbench, from draw 7f3a2c · genre modern-minimal · job: sign up, the action in the hero and beside the price
- **Theme** · Coral, dealt 2/3 (warm grey, one coral signal, General Sans, soft pills) · clears Cobalt on paper band
- **Chrome** · nav: edge-aligned, a wordmark and one action · footer: a mast, the wordmark over the links
- **Hero** · Stage: head on columns 1 to 5, the slot on 6 to 12 at 560px, centred
- **Signature** · the invoice list chasing a late payment, built live in the hero
- **Sections** · Hero (the invoice list) · Pinned (one late payment, chased in three panels) · Switcher (the client's view and yours) · Table (pricing) · Footer
- **Material** · real: the 2-minute setup, the CSV import, Lisbon · pictures: the invoice list built in the hero, library photos of a Lisbon studio (muted) · absent: logos, quotes, metrics
- **Sweep** · run after build
```

custom 运行的行在 `direction.md`。然后是安静的一行，组件级或存在 `design.md` 时跳过：*System portable? Say `lock the system` for a `design.md`.* 信号 9 时，`comp.md` 在这里运行。

### 6. 构建（Build）

- **从脚手架开始。** `node <skill-dir>/scripts/theme.mjs scaffold <slug>`（带发牌结果的 `--dealt`；custom 运行带 `--custom`）在项目样式表旁边写出 `tokens.css`（主题的 tokens 与共享比例）和 `base.css`（Floor 已决定的部分），并打印 stamp 骨架、两条 import 与槽位脚本。只写页面本身。
- **把 [`references/patterns.md`](references/patterns.md) 读一遍：** 八种状态下的控件、一个槽位、一个缺失的事实、一个还不提交任何东西的表单、一次揭示（reveal）、一组对比的数字。取它们的形态，绝不取它们的文案。
- **先 hero。** 先写导航和 hero，其下什么都别写，运行 `node <skill-dir>/scripts/sloplint.mjs <file> --render --stage hero`，然后在全新上下文里做 hero 审查（`gates.md` § 6）。hero 通过后再构建各区块；图片署名和整页检查等页面完成再说。
- **一屏一个想法，放大做。** Hero：标题七个词以内（50 字符），一句话十二个词以内，一到两个行动。六到九个区块（含 hero 与页脚；提示词单薄时五个），可见文字最多 450 词，每个区块都是该类目自有内容的一块，放在一个有分量的构图中（`layout.md` § 4 与 § 5）。hero 是第一屏且只是第一屏，其姿态取自任务（`layout.md` § 6）。饱满来自比例与图片，绝不来自更多词 (77 到 79)。
- **展示，不要描述**（`imagery.md`）。页面展示真实事物：用户的图片、用 `scripts/capture.mjs` 在可达时拍摄的真实产品截图、不可达时按全保真构建的产品，或图库照片（`node <skill-dir>/scripts/theme.mjs photos "<subject>" --theme <slug>`），放大，用主题的处理方式，放在用户文件可替换的槽位里，每张图库照片在页脚署名。图片占 hero 以下至多三分之一的页面，绝不连续两个照片主导的区块，其余由主题的 Range 承载 (83)。绝不用图库网站 URL、手绘插画 (80)、空泛的色块 (81)、一排计数刻痕 (82) 或虚构的数字。
- **页面不变量**（F15）：一种主按钮样式、一种容器宽度、hero 以下一种列间距、每层嵌套一种圆角，居中的标题组绝不多于左对齐的。
- **字体与动效**（`craft.md` § 1 与 § 5）。主题的字体，至多两个家族（含一个异类角色时三个）；正文 16px 以上；标题一种字重一种颜色 (38iii)；除非 mono 就是素材，标签绝不 mono (64)。每个控件八种状态；只用 `transform` 和 `opacity`；至多一次揭示，主题保持静止的地方没有，默认可见。
- **Stamp。** CSS 第 1 行是脚手架 stamp 骨架且每个字段填满，然后是 critique 行（`gates.md` § 3），然后是所有 `waive` 与 `answered` 行，全部在前 40 行内。
- **既有样式表只增不改：** import 紧跟在最后一个 `@import` 之后，绝不出现在规则或 `@tailwind` 指令之下；复用项目的 token 名（[`references/export-formats.md`](references/export-formats.md)）。
- **Log。** `node <skill-dir>/scripts/theme.mjs log --entry '<json>'` 把本次构建放到 `.hallmark/log.json` 顶部，字段与轮换（rotation）读取的一致（`shape`、`theme`、`axes`、`hero`、`nav`、`footer`、`imagery`、`photos`、`entry`、`fingerprint`、`sections`、`signature`、`waived`、`prompt`），并点名任何遗漏的字段。

### 7. 清扫（Sweep）

1. `node <skill-dir>/scripts/sloplint.mjs <files> --genre <genre> --render`（适用处带 `--scope component` 或 `--scope app`；框架项目在 dev server 运行时用 `--url http://localhost:<port>/<route>`）。修掉每个 FAIL 并重跑直到干净。render 层负责写截图；绝不手动驱动浏览器。
2. 加载 [`references/gates.md`](references/gates.md) § 5，走 J 与 R/J 门。确认或驳回每个 WARN。修掉每个未关闭的 Floor 发现；每个 Reflex 发现要么修掉要么豁免；每个 Finish 发现都回答。
3. 在全新上下文里做 finish 审查（`gates.md` § 6；审查者读它自己的提示词，你绝不打开 `review-*.md`）：按其第一个词行动（`recapture`、`rebuild`、`fix`、`ship`），并自己给修复打分。
4. 以素材请求收尾：每个槽位、其尺寸与应放什么，然后是最能提升页面的那一件素材。
5. 更新 Picks 块：构建中改过的任何行，最后一行写结果（`Floor 0 FAIL · Reflex 2 (1 waived: 47b) · finish-review: subagent, 3 resolved`）。伪造的通过本身就是 slop。

验证是有预算的：一次批量检查、一次修复批次、至多一次确认轮；每次审查增加一次修复批次及其重截图。

## 分支（Branches）

[`references/flow.md`](references/flow.md)，一次一节：组件级、应用屏幕、信号 8、构建前的 comp、宿主杠杆、预检边缘情况、**fast mode**（`--fast`，或提示词说 quick、rough 或 prototype）与 edit-time hook。在既有项目里，先点名要碰的文件；没有用户批准的文件级计划，绝不删除路由或组件树。
