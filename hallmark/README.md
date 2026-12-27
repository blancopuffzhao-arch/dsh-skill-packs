# dsh-plugin-hallmark

网页设计技能 —— 把开源 skill [Nutlope/hallmark](https://github.com/Nutlope/hallmark)（约 73k ⭐，MIT License）移植为 **DeepSeek Harness（DSH）插件 bundle**。

## 来源与署名

- 上游仓库：<https://github.com/Nutlope/hallmark>
- 移植基准：commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`（无 tag，SKILL.md 版本 v2.0.0，2026-11-11）
- License：MIT，Copyright (c) 2026 Hallmark contributors。完整文本见 [LICENSE](./LICENSE)，溯源记录见 [UPSTREAM.md](./UPSTREAM.md)。
- 内容移植策略：SKILL.md 翻译为中文为主（英文术语、代码块、Picks 块、消息模板原样保留），语义未改动；references/（参考文档 + 主题库 + 图片）与运行时脚本原样保留；Claude Code 宿主安装脚本（`install.mjs` 等）与 OpenAI `agents/openai.yaml` 未随包分发（DSH 无对应钩子/命令机制）。

## 功能

让生成出来的页面看起来是「设计出来的」而非「AI 生成的」：16 条不可豁免的反 AI 味底线（Floor，token 化颜色字体、禁用 `transition: all`、reduced-motion、80 词一屏等）、Reflex/Finish 门禁、发牌式主题（50+ 主题库含预览图）、21 种页面形态、sloplint 静态+渲染检查清扫。流程：预检 → 只问一次 → 塑形 → 发牌 → Picks 块 → 构建 → 清扫。

随包分发（`skills/hallmark/`）：

- `SKILL.md`（中文翻译版，154 行流程 + 16 条 Floor）
- `references/`：22 个参考文档、4 个 genre、50+ 主题（md + 预览 jpg + index.json）、21 个 macrostructure（原样，refcheck 按英文标记解析，不翻译）
- `scripts/`：6 个上游运行时脚本（theme.mjs、sloplint.mjs、sloplint-render.mjs、capture.mjs、picture.mjs、imagegen.mjs，原样）

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后技能名 `hallmark` 出现在会话技能目录，模型可按需调用 `skill({ name: "hallmark" })`；也可由用户显式调用。

## 使用

- 要求「帮我设计一个 XX 页面」「做一个好看的落地页」即可触发；显式点名 `hallmark` 可触发 `redesign`/`audit` 动词。
- 技能基目录由 `<skill_resources>` 告知模型；脚本以 `node <skill-dir>/scripts/*.mjs` 运行，需 Node 18+。
- render tier（`sloplint --render`、capture.mjs）需要 puppeteer-core 与 Chrome/Chromium（`CHROME_PATH`）；缺失时只跑静态检查，模型会如实说明。
- `TOGETHER_API_KEY`（Together AI 生成图）与 Inspo MCP 服务器是可选信号；不设置即走降级路径。
- DSH 无斜杠命令与 PostToolUse 钩子：`/hallmark` 命令不可用，Step 7 的 sloplint 是唯一机械检查（与上游 Codex/OpenCode 路径一致）。

## 目录结构

```
hallmark/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 hallmark-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标
├── LICENSE               # 上游 MIT 全文
├── UPSTREAM.md           # 溯源记录
└── skills/hallmark/
    ├── SKILL.md          # 中文翻译版
    ├── references/       # 参考文档 + 主题库（原样）
    └── scripts/          # 6 个运行时脚本（原样）
```
