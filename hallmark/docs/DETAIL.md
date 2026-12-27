# Hallmark（网页设计技能）

> DSH 插件 `dsh-plugin-hallmark` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能（skill）**，移植自开源项目 [Nutlope/hallmark](https://github.com/Nutlope/hallmark)（MIT License，commit `04977e1`，技能版本 v2.0.0）。

核心方法：一条 16 项不可豁免的反 AI 味底线（Floor：token 化颜色/字体、禁 `transition: all`、`overflow-x: clip`、reduced-motion、一屏约 80 词、无虚构指标等），发牌式主题（50+ 主题带预览图）保证连续构建不趋同，Reflex/Finish 门禁，以及交付前 `sloplint --render` 清扫。

A design skill that makes generated pages look designed, not generated: a 16-rule hard floor, dealt themes from a 50+ theme library, 21 macrostructures, Reflex/Finish gates, and a sloplint sweep before handoff. Runs as a 7-step flow (pre-flight → ask once → shape → direction → Picks block → build → sweep).

## 适用场景 / When to use

- 构建或设计新页面/新站点（landing page、定价页、组件、应用屏幕）
- 显式点名 Hallmark 时的 `redesign`（保内容重设计）与 `audit`（体检报告）
- 触发词：设计页面、做一个好看的网站、UI 设计、反 AI 味、hallmark

## 用法 / Usage

1. 安装后技能名 `hallmark` 会出现在会话技能目录中，模型可按需调用 `skill({ name: "hallmark" })`。
2. 技能基目录由 `<skill_resources>` 告知模型；脚本以 `node <skill-dir>/scripts/*.mjs` 运行（Node 18+）。
3. render tier 需要 puppeteer-core 与 Chrome/Chromium；`TOGETHER_API_KEY` 与 Inspo MCP 是可选信号。

## 限制 / Limitations

- DSH 无斜杠命令与 PostToolUse 钩子：`/hallmark` 命令不可用，用技能名 `hallmark` 调用；`flow.md` 的 edit-time hook 不适用，Step 7 的 sloplint 是唯一机械检查。
- 上游宿主安装脚本（`install.mjs`/`install-hook.mjs`/`lint-hook.mjs`）与 `agents/openai.yaml` 未随包分发。
- render 依赖缺失时只跑静态检查；模型被要求如实说明，不得谎报 render 通过。

## 署名 / Attribution

上游：Nutlope/hallmark，MIT License，Copyright (c) 2026 Hallmark contributors。完整文本见 [LICENSE](../LICENSE)，溯源与加工记录见 [UPSTREAM.md](../UPSTREAM.md)。
