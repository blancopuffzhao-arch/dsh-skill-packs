# dsh-plugin-mattpocock-skills

移植自 [mattpocock/skills](https://github.com/mattpocock/skills)（MIT License，Copyright (c) 2026 Matt Pocock；pin commit `c00d7366b32ef2322bdf338c32962d7599c189d9`，2026-12-27）的 **DSH 工程技能集插件**。上游是 TypeScript 名师 Matt Pocock 的日常工程化研发技能集（engineering / productivity / in-progress / misc / deprecated 五个桶，共 40+ 技能）；本插件从两个主推桶中**精选 6 个通用性最强、不依赖外部工具的技能**整体搬运。

## 收录的技能

| 技能名 | 说明 |
|---|---|
| `tdd` | 测试驱动开发：红-绿循环纪律参考（好测试标准、seam 接缝、四种反模式、循环规则）；附英文 `tests.md`/`mocking.md` |
| `code-review` | 双轴代码评审：Standards（仓库规范 + Fowler 坏味道基线）× Spec（忠实实现原始 issue/spec），并行子代理执行 |
| `pr` | PR 正文规范：Summary 最小可视化 + Evidence before/after + Merge Danger 单向/双向门与爆炸半径 |
| `to-tickets` | 拆票：计划/spec/对话 → tracer-bullet 垂直切片票据 + 阻塞边；本地文件或真实 tracker 发布 |
| `grilling` | 需求对齐式追问：design tree + frontier 逐轮提问，直到每个分支澄清 |
| `handoff` | 会话交接：当前对话 → 临时目录下的交接文档（状态时效声明、suggested skills、脱敏） |

每个技能：中文主 SKILL.md（frontmatter 精简为 name/description/user-invocable；英文术语、代码块、模板块原样保留）。

## 取舍说明（为什么是这 6 个）

上游 40+ 技能里，本插件面向**跨语言的通用工程流程**选 6 个：

- 入选理由：`tdd`/`code-review`/`pr` 覆盖「写代码 → 评审 → 提 PR」主线且与语言无关；`grilling` 是需求对齐/决策澄清的通用方法；`to-tickets`/`handoff` 覆盖计划拆解与多会话协作，均为纯 Markdown 指令、不依赖任何外部工具或付费服务。
- 未收录并记录理由：
  - `setup-matt-pocock-skills`、`ask-matt`、`wayfinder`、`implement`、`implement-spec`、`to-spec`、`triage`、`grill-with-docs`、`improve-codebase-architecture`：依赖上游 `/setup-matt-pocock-skills` 的 issue tracker/triage 标签配置或相互路由，移植后失去宿主支撑；
  - `claude-handoff`、`loop-me`、`ea` 等 `in-progress/` 桶：上游明确标注 beta、不在插件发布集合、可能随时变更；
  - `git-guardrails-claude-code`、`migrate-to-shoehorn`、`scaffold-exercises`（`misc/` 桶）：上游标注「冻结不维护」，且分别绑定 Claude Code hooks / Matt Pocock 付费课程生态（@total-typescript/shoehorn）/ 课程练习脚手架；
  - `grill-me`：7 行路由入口（正文仅「调用 grilling」），DSH 技能默认 user-invocable，用户可直接调用 `grilling`，故不单列；
  - `diagnosing-bugs`、`research`、`writing-for-agents`、`to-questionnaire`、`domain-modeling`、`codebase-design`、`prototype`、`wizard`、`retro`、`teach`、`wait-what` 等：通用但为控制精选规模（4-6 个）未收录，可按同一流程增量移植。
- 上游的 `agents/openai.yaml`（Codex 宿主元数据）、`docs/`、`scripts/`、`.claude-plugin/`、`evals` 等非技能内容未随包分发。

详见 [UPSTREAM.md](UPSTREAM.md) 的溯源与安全审查结论。

## 安装

```sh
# DSH 会话中通过插件管理器安装本地目录：
plugin_manager install_bundle /path/to/mattpocock-skills
```

或发布到 npm 后：`plugin_manager install_bundle dsh-plugin-mattpocock-skills`

安装后六个技能名（`tdd`、`code-review`、`pr`、`to-tickets`、`grilling`、`handoff`）出现在会话技能目录，模型/用户按需调用。

> 注：本包技能 rank 600（bundled 技能）。DSH 中用户本地同名技能（rank 400/500）会优先于 bundle——这是设计行为。

## 许可与署名

- 上游仓库：MIT License，Copyright (c) 2026 Matt Pocock（全文见 [LICENSE](LICENSE)）。
- `skills/pr/CREDITS.md`：Summary 可视化清单改编自 Dex Horthy（Humanlayer）的 `show-me` 技能，署名随包保留。
- 本插件 `icon.svg` 为原创绘制（不复制上游品牌标志）；DSH 移植与中文翻译维护于本工作区。
