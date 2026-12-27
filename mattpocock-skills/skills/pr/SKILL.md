---
name: pr
description: "PR 正文规范：Summary 用最小的可视化表达关键点（伪代码/调用树/组件树/文件树/Mermaid/diff），Evidence 给出改动有效的 before/after 证据，Merge Danger 声明单向门还是双向门与爆炸半径（blast radius）；当用户要写 PR body 时使用。The shape a pull request body should take: summary, evidence, merge danger."
user-invocable: true
---

# PR 正文规范（Pull Request Body）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。上游 frontmatter 的 `metadata.credits`（Summary 可视化清单改编自 Dex Horthy / Humanlayer 的 `show-me` 技能）已剥离，署名保留在同目录 `CREDITS.md`（英文原文）与本插件 `UPSTREAM.md`。`GLOSSARY.md` 是上游对用户项目内约定文件的引用：若项目里存在则按原文读取。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

写 PR 正文用这个模板：

```markdown
## Summary

<diagram, diff-sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Merge Danger

**Door:** <one-way or two-way>

<optional: description>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

## 各节（Sections）

跳过所有开场白，行文保持简短。使用用户 `GLOSSARY.md` 里的领域语言。

### Summary

挑最小的视图，把关键点讲清楚。

- 逻辑或算法用伪代码展示：

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- 运行时控制流用调用树：

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- UI 结构用组件树，含要紧的状态与模块边界：

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- 文件职责或大范围重构用浅文件树：

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- 组件交互、控制流或数据流用 Mermaid：

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- 当重点是「什么变了」而周围形状已经存在时用 `diff`。diff 的形状要与主题匹配。

组件变更：

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

文件布局变更：

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

调用树/调用栈变更：

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

状态或控制流变更：

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- 当大部分是新的、省掉的上下文会掩盖归属或顺序、或用户需要一个可复制的目标形状时，展示整个块：

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### 指引（Guidance）

每张可视化紧挨它所支撑的短文本。只保留回答用户当前问题或解决当前讨论点所需的调用、文件、props、状态与边界。

可以用其中一个，也可以用几个，不太可能全用。用你的判断，别把用户淹没。

### Evidence

改动有效的具体证据。展示 before 和 after。

环境允许且改动是视觉性的，截图是 S 级。

基于执行的证据是 A 级：测试结果、控制台输出。用伪代码展示那个先失败后通过的精确测试。

### Merge Danger

说明它是单向门还是双向门。双向门可以走回来，单向门不能。回滚便宜的 PR 风险更低。涉及破坏性操作或难以逆转决策的变更是单向门。

爆炸半径（blast radius）是这次改动可能的影响或范围。考虑所有可能：布局偏移、消费者破坏、移动端响应式等。
