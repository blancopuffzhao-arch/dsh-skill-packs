# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/mattpocock/skills
- 移植基准：commit `c00d7366b32ef2322bdf338c32962d7599c189d9`，提交时间 2026-12-27 13:58:44 +0000（默认分支，无 tag），提交说明 `Out of scope: a step before grilling's first round (#1650)`
- License：MIT，Copyright (c) 2026 Matt Pocock（全文见本包 `LICENSE`）
- 上游规模：40+ 个技能，按五个桶组织：`skills/engineering/`（19 个，日常代码工作）、`skills/productivity/`（7 个，通用工作流）、`skills/in-progress/`（9 个，beta 不随插件发布）、`skills/misc/`（3 个，冻结不维护）、`skills/deprecated/`（已弃用）；另有仓库级 `AGENTS.md`、`GLOSSARY.md`、`SCOPE.md`、`docs/`、`scripts/`、`.claude-plugin/`（Claude Code 插件清单）
- 每个技能目录含 `SKILL.md`（+ 少量参考文件）与 `agents/openai.yaml`（Codex CLI 宿主元数据，如 `interface.display_name`）

## 收录取舍（Subset selection）

本包为 B 型技能集移植，采用**精选子集**策略：从 engineering 与 productivity 两个主推桶中选 6 个通用性最强、不依赖外部工具/付费课程/私有 CLI 的技能。

| 收录 | 上游桶 | 理由 |
|---|---|---|
| `tdd` | engineering | 红-绿循环纪律参考，跨语言通用；仅依赖随包 `tests.md`/`mocking.md` |
| `code-review` | engineering | 双轴评审方法论（Standards × Spec）自包含；并行子代理 DSH 有对应委托工具 |
| `pr` | engineering | PR 正文形状规范，纯模板指令；附带 `CREDITS.md` 署名链 |
| `to-tickets` | engineering | 计划→tracer-bullet 票据的拆解方法；本地文件模式不依赖 tracker（上游假设的 `/setup-matt-pocock-skills` 配置缺失时仍可用） |
| `grilling` | productivity | 需求对齐/决策澄清的逐轮追问方法，纯指令；覆盖任务要求的「requirements grill」 |
| `handoff` | productivity | 会话交接文档规范，纯指令；覆盖多会话协作场景 |

未收录：

| 排除项 | 理由 |
|---|---|
| `setup-matt-pocock-skills`、`ask-matt` | 前者是仓库配置器（含 `scripts/link-skills.sh` 写 `~/.claude/skills`、`~/.agents/skills` 宿主目录）；后者是依赖它的路由表。二者为宿主适配层，不随包分发 |
| `wayfinder`、`implement`、`implement-spec`、`to-spec`、`triage`、`grill-with-docs`、`improve-codebase-architecture` | 依赖 `/setup-matt-pocock-skills` 配置的 issue tracker/triage 标签词汇或互相路由，脱离宿主后失去支撑 |
| `grill-me` | 7 行路由入口（正文仅「调用 grilling」）。DSH 技能默认 user-invocable，用户可直接调用 `grilling`，故不单列 |
| `in-progress/` 全部 9 个（`loop-me`、`claude-handoff`、`ea`、`writing-beats` 等） | 上游明确标注 beta：不随其官方插件发布、无文档页、可随时变更或消失 |
| `misc/` 3 个（`git-guardrails-claude-code`、`migrate-to-shoehorn`、`scaffold-exercises`） | 上游标注冻结不维护；分别绑定 Claude Code hooks、Matt Pocock 付费课程生态（@total-typescript/shoehorn）、课程练习脚手架 |
| `research`、`writing-for-agents`、`to-questionnaire`、`diagnosing-bugs`、`domain-modeling`、`codebase-design`、`prototype`、`wizard`、`retro`、`teach`、`wait-what` | 通用但为控制精选规模（4-6 个）未收录；如需可按本模板同一流程增量移植 |

## 移植加工记录

| 项目 | 处理 |
|---|---|
| 各 `SKILL.md` frontmatter | 精简为 name/description/user-invocable。上游 `pr` 的 `metadata.credits`（Humanlayer `show-me` 署名）剥离并保留在同目录 `CREDITS.md`（英文原文）；上游 `handoff` 的 `argument-hint` 剥离并在移植注记说明替代用法；上游 `to-tickets`/`handoff` 的 `disable-model-invocation: true` 剥离——DSH 只有一条统一的技能调用路径（skill 工具）、没有 Claude Code 的斜杠命令面，故六个技能统一注册为 `{ modelInvocable: true, userInvocable: true }`（DSH 默认） |
| 各 `SKILL.md` 正文 | 中文为主翻译 + 保留英文术语；代码块、git 命令、任务书（sub-agent brief）原文、`❓/➡️` 提问格式块、`<vertical-slice-rules>`/`<local-ticket-template>`/`<issue-template>` 模板块、`**Status:** ready-for-agent` 等标记**原样保留**（模板按英文标记解析，不翻译）；标题带英文原名对照；顶部增加「DSH 移植注记」（上游 commit、未收录关联技能、Claude Code/Codex 专有机制在 DSH 的对应处理） |
| `tdd/tests.md`、`tdd/mocking.md`、`pr/CREDITS.md` | **原样复制**（英文原文，保真） |
| 各 `agents/openai.yaml` | 未随包分发（Codex CLI 宿主元数据，非技能语义） |
| 仓库级 `AGENTS.md`、`GLOSSARY.md`、`SCOPE.md`、`docs/`、`scripts/`、`.claude-plugin/`、`CHANGELOG.md` | 未随包分发；技能正文对用户项目内 `GLOSSARY.md` 的读取惯例保留原样（那是项目级约定，非上游仓库文件） |
| Claude/Codex 专有引用 | 正文中 `/setup-matt-pocock-skills`（Claude 斜杠技能）与「Call the Skill tool」等宿主机制按原文翻译保留并加注；DSH 对应的做法：spec/tracker 缺失时自行寻找或询问用户、`to-tickets` 默认本地文件模式、子代理以会话可用委托工具为准（subagent，全新上下文） |

## 安全审查结论（随包内容）

对 6 个技能目录全部随包文件做静态扫描（exec/网络/凭据/宿主配置目录写入）：

| 项目 | 命中 | 结论 |
|---|---|---|
| 脚本类文件 | 无 | 本包不含任何 .sh/.py/.js 脚本；上游唯一相关脚本 `diagnosing-bugs/scripts/hitl-loop.template.sh` 未收录（纯本地 read/printf，但该技能本身未被收录） |
| 网络请求指令 | 无 | 无 curl/wget/fetch/上传指令；`code-review` 中「fetched via the workflow in the tracker doc」指上游 tracker 工作流（未随包），DSH 注记已改为自行寻找/询问 |
| `exec`/`eval` 远端执行 | 无 | 未发现 |
| 凭据/密钥读取 | 仅 `tdd/mocking.md` 中 `process.env.STRIPE_KEY` | 是反模式教学示例（演示「难以 mock」的写法），非凭据读取指令 |
| 写 `~/.claude`/`~/.codex` 等宿主目录 | 无 | 未发现（上游 `scripts/link-skills.sh` 会写这些目录，但未随包分发） |
| 遥测上传 | 无 | 未发现 |

结论：全部随包内容为纯 Markdown 指令与模板，无网络、无 exec、无凭据读取、无宿主目录写入，可安全分发。上游仓库整体扫描另见：`wizard/template.sh` 含打开 Stripe 控制台 URL 的指引（该技能未收录）；`.claude-plugin/` 与 `scripts/` 为仓库发布/维护工具（未随包分发）。

## 上游演进提示

上游迭代活跃（提交 `c00d7366` 当日仍在合并 #1650），无 tag、按默认分支滚动发布，且 `in-progress/` 桶技能会随毕业迁入主推桶。本 bundle 采用 B 型「技能目录注入」路径（skillProvider）。如后续需要补充技能（如 `writing-for-agents`、`research`、`to-questionnaire`），可按本模板同一流程增量移植；上游若调整被收录技能的正文或参考文件结构，需同步核对本包内交叉引用（如 `tdd` → `code-review`、`grilling` → 子代理机制）。
