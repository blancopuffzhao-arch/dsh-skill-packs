---
name: code-review
description: "双轴代码评审（Standards × Spec）：从用户给定的固定点（commit、分支、tag、merge-base）起审变更——Standards 轴检查是否遵守仓库编码规范（叠加 Fowler 坏味道基线），Spec 轴检查是否忠实实现原始 issue/spec；两条轴用并行子代理分别执行，报告并排呈现。当用户想评审分支、PR、进行中的改动，或说「review since X」时使用。Two-axis code review: Standards vs Spec, run as parallel sub-agents."
user-invocable: true
---

# 代码评审（Code Review）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。上游要求先运行 `/setup-matt-pocock-skills` 提供 issue tracker 与 triage 标签词汇；本包未收录该技能，也不假设 tracker 配置——第 2 步的 spec 来源按列表自行寻找，找不到就直接问用户。第 4 步的「并行子代理」在 DSH 以会话可用的委托工具为准（如 subagent，全新上下文、并行发起后聚合返回）。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

对用户给定的固定点以来的变更做双轴评审：

- **Standards（规范轴）**：代码是否符合本仓库文档化的编码标准？
- **Spec（规格轴）**：代码是否忠实实现了原始 issue / spec？

两条轴以**并行子代理**运行，互不污染上下文，然后由本技能聚合发现。每个子代理都从全新上下文窗口启动。

issue tracker 应该已经提供给你；如果没有，上游会建议运行 `/setup-matt-pocock-skills`——本包未收录该技能，直接继续，spec 来源问用户即可。

## 流程（Process）

### 1. 确定固定点（Pin the fixed point）

用户说的任何东西就是固定点（commit SHA、分支名、tag、`main`、`HEAD~5` 等）。如果没指定，就问。

diff 是 `git diff --merge-base <fixed-point>` 加上未跟踪文件（`git ls-files --others --exclude-standard`）。用 `git log <fixed-point>..HEAD --oneline` 列出提交。

继续之前，先确认固定点能解析（`git rev-parse <fixed-point>`）且 diff 非空。坏的引用或空 diff 应在这里失败，而不是在两个并行子代理里失败。

### 2. 找 spec 来源（Identify the spec source）

按这个顺序找原始 spec：

1. 提交信息里的 issue 引用（`#123`、`Closes #45`、GitLab `!67` 等）。
2. 用户作为参数传的路径。
3. `docs/`、`specs/` 或 `.scratch/` 下与分支名或特性名匹配的 spec 文件。
4. 都没找到就问用户 spec 在哪。如果用户说没有，**Spec** 子代理就跳过并报告「no spec available」。

### 3. 找规范来源（Identify the standards sources）

搜索仓库里每份记录「代码该怎么写」的文件。存在 `CODING_STANDARDS.md` 或 `CONTRIBUTING.md` 时，它们必须进清单。

在仓库自己的文档之上，Standards 轴始终携带下面的**坏味道基线（smell baseline）**：一组固定的 Fowler 代码坏味道（《重构》第 3 章），即使仓库什么都没写也适用。两条规则约束它：

- **仓库优先（The repo overrides）。**仓库文档化的标准永远赢；凡它认可基线会标记的东西，压制该坏味道。
- **永远是判断（Always a judgement call）。**每个坏味道都是带标签的启发（"possible Feature Envy"），绝不是硬违规。和这里的任何标准一样，工具已经强制的东西跳过。

每个坏味道读作*是什么* → *怎么修*；对着 diff 逐一比对：

- **Mysterious Name**：函数、变量或类型的名字揭示不了它做什么、持有什么。→ 改名；想不出诚实的名字，就是设计含糊。
- **Duplicated Code**：同一逻辑形状出现在变更里的多个 hunk 或文件。→ 抽出共享形状，两处调用。
- **Feature Envy**：一个方法更多地去够另一个对象的数据而不是自己的。→ 把方法移到它羡慕的数据上。
- **Data Clumps**：同样的几个字段/参数总是一起旅行（一个想出生的类型）。→ 打包成一个类型传。
- **Primitive Obsession**：一个原语或字符串顶替了本该有自己类型的领域概念。→ 给概念一个自己的小类型。
- **Repeated Switches**：同一个 `switch`/`if` 级联在变更里多处重复。→ 换成多态，或两处共享一张 map。
- **Shotgun Surgery**：一个逻辑改动被迫在 diff 里散落修改许多文件。→ 把一起变的东西收进一个模块。
- **Divergent Change**：一个文件或模块为几个互不相干的原因被改。→ 拆开，每个模块只为一个原因变。
- **Speculative Generality**：为 spec 没有的需求加了抽象、参数或钩子。→ 删掉；内联回去，直到真实需求出现。
- **Message Chains**：长串 `a.b().c().d()` 导航，调用方不该依赖。→ 在第一个对象上藏进一个方法。
- **Middle Man**：一个类或函数大部分只是转发。→ 砍掉它，直接调真实目标。
- **Refused Bequest**：子类或实现忽略/覆盖了继承来的大部分。→ 放弃继承，改用组合。

### 4. 并行派两个子代理（Spawn both sub-agents in parallel）

两个子代理调用一起发出，在前台执行，聚合它们返回的报告。

**Standards 子代理的提示词**应包含：

- 两条 diff 命令和提交列表。
- 第 3 步找到的规范来源文件清单，**加上第 3 步的坏味道基线全文粘贴**（子代理没有其他途径拿到它）。
- 任务书："Report, per file/hunk where relevant, (a) every place the diff violates a documented standard: cite the standard (file + the rule); and (b) any baseline smell you spot: name it and quote the hunk. Distinguish hard violations from judgement calls: documented-standard breaches can be hard, but baseline smells are always judgement calls, and a documented repo standard overrides the baseline. Skip anything tooling enforces."

**Spec 子代理的提示词**应包含：

- 两条 diff 命令和提交列表。
- spec 的路径或取回的内容。
- 任务书："Report: (a) requirements the spec asked for that are missing or partial; (b) behaviour in the diff that wasn't asked for (scope creep); (c) requirements that look implemented but where the implementation looks wrong. Quote the spec line for each finding."

如果没有 spec，跳过 Spec 子代理，并在最终报告里注明。

### 5. 聚合（Aggregate）

把两份报告放在 `## Standards` 和 `## Spec` 标题下呈现，原样或轻清理。**不要**合并或重排发现，因为两条轴是刻意分开的（见「为什么两条轴」）。

结尾给一行总结：每条轴的总发现数，以及每条轴内最严重的问题（如有）。不要在轴之间挑一个唯一赢家：那正是这个分离要防止的重排。

## 为什么两条轴（Why two axes）

一个变更可能过一条轴、挂另一条：

- 代码遵守所有规范却实现了错的东西 → **Standards 过，Spec 挂。**
- 代码完全按 issue 做却破坏了项目惯例 → **Spec 过，Standards 挂。**

分开报告，一条轴才不会掩盖另一条。
