---
name: to-tickets
description: "把一份计划、spec 或当前对话拆成一组 tracer-bullet 票据（tickets）：每张是贯穿各层的垂直切片、声明自己的阻塞边（blocking edges）；默认发布为本地 `.scratch/<feature-slug>/issues/<NN>-<slug>.md`（每张一个文件），配置了真实 tracker（GitHub/Linear 等）时也可发布原生阻塞链接；当用户想拆任务、排依赖、把计划变成可执行票据时使用。Break a plan, spec, or conversation into tracer-bullet tickets with blocking edges."
user-invocable: true
---

# 拆票（To Tickets）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。上游本技能仅用户可调用（`disable-model-invocation: true`，Claude Code 的斜杠命令语义）；DSH 只有一条统一的技能调用路径（skill 工具）、没有斜杠命令面，故本包将其剥离并注册为模型+用户均可调用（详见 `UPSTREAM.md`）。上游要求先运行 `/setup-matt-pocock-skills` 提供 issue tracker 与 triage 标签词汇；本包未收录该技能——没有 tracker 配置时，第 5 步直接走「本地文件」模式（始终可用）。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

把一份计划、spec 或对话拆成一组**票据（tickets）**：tracer-bullet 垂直切片，每张声明**阻塞**它的票据。

issue tracker 与 triage 标签词汇应该已经提供给你；如果没有，上游会建议运行 `/setup-matt-pocock-skills`——本包未收录该技能，直接按本地文件模式继续。

## 流程（Process）

### 1. 收集上下文（Gather context）

从对话上下文里已有的东西开始。用户若传了引用（spec 路径、issue 号或 URL）作为参数，取回并读它的全文和评论。

### 2. 探索代码库（可选，Explore the codebase）

如果还没探索过代码库，先探索以理解代码现状。票据标题与描述应使用项目领域词汇表的词汇，并尊重你所触及区域的 ADR。

找机会先做 prefactor（前置重构）让实现更容易。"Make the change easy, then make the easy change."

### 3. 起草垂直切片（Draft vertical slices）

把工作拆成 **tracer bullet** 票据。

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

给每张票据标上它的**阻塞边（blocking edges）**：必须比它先完成的那些票据。没有阻塞的票据可以立刻开工。

**宽重构（wide refactor）是垂直切片的例外。**宽重构是一次机械变更（改列名、改共享符号类型），其**爆炸半径**扇及整个代码库：一次编辑同时破坏成千调用点，任何垂直切片都无法单独落地变绿。别把它硬塞进 tracer bullet；按 **expand–contract（扩展-收缩）**排序。先 expand：把新形式加到旧形式旁边，什么都不破坏。然后按爆炸半径分批迁移调用点（按包、按目录），每批一张票据、被 expand 阻塞，批与批之间保持 CI 绿——因为旧形式还在。最后 contract：一旦没有调用方，删掉旧形式，这张票据被所有迁移批次阻塞。当连批次都无法各自保持绿时，保持序列，但让它们共享一条集成分支，全部阻塞一张最终的 integrate-and-verify 票据；绿只在那一刻承诺。

### 4. 向用户对稿（Quiz the user）

把提议的拆解以编号列表呈现。每张票据展示：

- **Title**：简短描述性名称
- **Blocked by**：哪些其他票据（如有）必须先完成
- **What it delivers**：这张票据让什么端到端行为可用

问用户：

- 粒度合适吗？（太粗 / 太细）
- 阻塞边对吗：每张票据是否只依赖真正门住它的票据？
- 有没有该合并或再拆的票据？

迭代到用户批准拆解为止。

### 5. 发布到配置好的 tracker（Publish the tickets to the configured tracker）

发布已批准的票据。**怎么发**取决于 tracker 配置；票据本身不变，只是阻塞边的形状变：

- **本地文件** → 在 `.scratch/<feature-slug>/issues/<NN>-<slug>.md` 下每张票据写一个文件，从 `01` 起按依赖顺序编号（阻塞者在前）。每个文件的「Blocked by」列出它所依赖的编号/标题。用下面的单票文件模板：一张票据一个文件，绝不合并成一个文件。
- **真实 issue tracker（GitHub、Linear…）** → 按依赖顺序（阻塞者在前）每张票据发一个 issue，让每张票据的阻塞边能引用真实标识符。平台有原生阻塞关系就用；否则把每张票据的「Blocked by」设成阻塞它的那些 issue。若来源是已有 issue，把每张票据设成其子 issue。除非另有指示，打上 `ready-for-agent` triage 标签；票据按构造即可被智能体认领。

沿着**前沿（frontier）**推进：所有阻塞都已完成的票据。对纯线性链来说就是从头到尾。

不要关闭或修改任何父 issue。

<local-ticket-template>

# <NN>: <Ticket title>

**What to build:** the end-to-end behaviour this ticket makes work, from the user's perspective, not a layer-by-layer implementation list.

**Blocked by:** the numbers/titles of the tickets that gate this one, or "None (can start immediately)".

**Status:** ready-for-agent

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2

</local-ticket-template>

<issue-template>

## Parent (optional)

The parent issue's title followed by its reference on the tracker.

## What to build

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Blocked by

- A reference to each blocking ticket, or "None (can start immediately)". Omit this section when blockers were set as native edges.

</issue-template>

两种形式都避免写具体文件路径或代码片段：它们很快过时。例外：如果原型产出过一段比散文更精确编码决策的片段（状态机、reducer、schema、类型形状），内联它并注明它来自原型。裁剪到决策密集的部分，不是可运行的 demo，只要重要的部分。
