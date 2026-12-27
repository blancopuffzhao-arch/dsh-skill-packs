# Matt Pocock 工程技能集（Matt Pocock Skills）

> DSH 插件 `dsh-plugin-mattpocock-skills` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能集（skill bundle）**，移植自开源项目 [mattpocock/skills](https://github.com/mattpocock/skills)（MIT License，commit `c00d7366b32ef2322bdf338c32962d7599c189d9`，2026-12-27）。上游是 TypeScript 名师 Matt Pocock 的日常工程化研发技能集，按 engineering / productivity / in-progress / misc / deprecated 五个桶组织；本插件从 engineering 与 productivity 两个主推桶中**精选 6 个通用性最强、不依赖外部工具的技能**：

| 技能名 | 中文 | 用途 |
|---|---|---|
| `tdd` | 测试驱动开发 | 红-绿循环的纪律参考：好测试标准、seam 接缝、四种反模式与循环规则；附 `tests.md`/`mocking.md` 英文示例库 |
| `code-review` | 双轴代码评审 | Standards（仓库规范 + Fowler 坏味道基线）× Spec（忠实实现原始 issue/spec），并行子代理执行、并排报告 |
| `pr` | PR 正文规范 | Summary（伪代码/调用树/组件树/Mermaid/diff）+ Evidence（before/after）+ Merge Danger（单向/双向门 + 爆炸半径） |
| `to-tickets` | 拆票 | 把计划/spec/对话拆成 tracer-bullet 垂直切片票据并声明阻塞边；本地文件或真实 tracker 两种发布模式 |
| `grilling` | 需求对齐式追问 | 设计树（design tree）+ frontier 逐轮追问，直到每个分支澄清、无静默假设 |
| `handoff` | 会话交接 | 把当前对话压缩成交接文档存到临时目录：状态时效声明、suggested skills、引用不复制、脱敏 |

每个技能含中文主 SKILL.md（英文术语与代码块原样保留），其中 `tdd` 附英文参考文件、`pr` 附 `CREDITS.md` 署名。上游其余技能、`in-progress/` 测试版桶、`agents/openai.yaml` 宿主元数据与仓库维护脚本未随包分发，取舍理由见 `UPSTREAM.md`。

A curated set of six engineering and productivity skills (TDD, two-axis code review, PR bodies, tracer-bullet tickets, grilling, handoffs) ported from mattpocock/skills (MIT). Each skill ships a Chinese SKILL.md plus its verbatim English reference files where present.

## 适用场景 / When to use

- 先写测试再实现、提到 red-green-refactor：用 `tdd`
- 评审分支/PR/未提交改动，或说「review since X」：用 `code-review`
- 要写 PR body 或提交说明：用 `pr`
- 想压力测试一个计划/决策/想法，或需要需求对齐：用 `grilling`
- 要把计划拆成可执行任务、排依赖：用 `to-tickets`
- 要交接给新会话/新智能体继续工作：用 `handoff`
- 触发词：TDD、测试驱动、代码评审、code review、PR、拆票、ticket、grill、追问、交接、handoff

## 用法 / Usage

1. 安装后六个技能名（`tdd`、`code-review`、`pr`、`to-tickets`、`grilling`、`handoff`）会出现在会话技能目录中，按 `skill({ name: "<技能名>" })` 加载。
2. `tdd` 正文按需引用同目录 `tests.md` / `mocking.md`（英文原文）；`pr` 的模板块与 `to-tickets` 的三个模板块（`<vertical-slice-rules>`、`<local-ticket-template>`、`<issue-template>`）原样保留（模板文件按英文标记解析，未翻译）。
3. 上游惯例：若项目里有 `GLOSSARY.md`（领域词汇表），相关技能会优先读取并按其词汇命名。

## 限制 / Limitations

- 每个 SKILL.md 顶部有「DSH 移植注记」，说明上游版本/commit、未收录的关联技能（如 `codebase-design`、`setup-matt-pocock-skills`）、以及 Claude Code/Codex 专有机制（`/setup-matt-pocock-skills` tracker 配置、`disable-model-invocation`、`argument-hint`、`agents/openai.yaml`）在 DSH 的对应处理。
- `to-tickets` 与 `handoff` 上游标记为仅用户可调用（`disable-model-invocation`）；DSH 没有斜杠命令面，本包统一注册为模型+用户均可调用（剥离决定见 `UPSTREAM.md`）。
- 无 tracker 配置时 `to-tickets` 走本地文件模式（`.scratch/<feature-slug>/issues/<NN>-<slug>.md`）；`code-review` 不假设 tracker，spec 来源自行寻找或询问用户。
- 本包 rank 600（bundled 技能）：用户本地同名技能（rank 400/500）会优先——这是 DSH 设计行为。

## 署名 / Attribution

Copyright (c) 2026 Matt Pocock，MIT License。完整许可文本见插件包内 `LICENSE` 与 `UPSTREAM.md`；`pr` 的 Summary 可视化清单改编自 Dex Horthy（Humanlayer）的 `show-me` 技能，署名见 `skills/pr/CREDITS.md`。
