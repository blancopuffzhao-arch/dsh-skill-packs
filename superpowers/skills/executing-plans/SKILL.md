---
name: executing-plans
description: "执行实现计划（executing-plans）：用户选了内联执行或会话无子代理工具时使用——在当前会话亲自逐任务执行 writing-plans 写出的计划：brief 即 spec、ledger（progress.md）即记忆、TDD 是每任务门禁、结尾一次整分支评审；含 workspace/brief/评审包配套脚本（随包分发）。Use when executing an implementation plan inline in the current session as the implementer yourself."
user-invocable: true
---

# 执行实现计划（Executing Plans）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 上游中 `superpowers:subagent-driven-development`（SDD）的 workspace/brief/评审包四个脚本（`sdd-repo`、`sdd-workspace`、`task-brief`、`review-package`）作为本技能的工具支撑**随包分发**，位于本目录 `scripts/`（SDD 技能本身未收录）；因此正文中 `../subagent-driven-development/scripts/X` 的引用已改指 `scripts/X`。
> 未随包分发的关联技能：`superpowers:using-git-worktrees`（正文保留了「先建分支」的 `git switch -c` 兜底路径，需要 worktree 隔离时自行创建）、`superpowers:systematic-debugging`（代码错时按同等纪律自行定位根因、不修症状）、`superpowers:subagent-driven-development`（每任务全新实现者+评审者流程）。`superpowers:test-driven-development`、`superpowers:verification-before-completion`、`superpowers:requesting-code-review`、`superpowers:finishing-a-development-branch` 均已随本包收录。
> 上游「有子代理工具时派发最终评审者」在 DSH 中以会话子代理委托工具（subagent/subagent_fork）执行；无子代理工具时按原文回退为自审。

自己逐任务执行计划，就在这个会话里：没有每任务的实现者子代理，没有每任务的评审者。结尾对整个分支做一次全新上下文的评审。

**为什么内联：** 子代理驱动开发为每个任务付一个全新实现者和一个全新评审者，各自从零重读代码库。内联执行付一个上下文（你的）加结尾一个评审者。它放弃的是每任务的全新上下文和每任务的第二双眼睛。本技能用其他手段保住这两样东西买来的东西：**brief 是 spec，ledger 是你的记忆，TDD 是每任务的门禁，最终评审者是第二双眼睛。**

**核心原则：** 计划已经做完了思考。严格照它执行，用你看着失败再通过的测试证明每一步，并留下一份能挺过你自己遗忘的记录。

**绝不在 main 上：** 如果你在 `main` 或 `master` 上，第一件事就是为这个计划创建分支（见 Setup）。除非你的用户明确要求上 main，否则这个计划没有任何提交落在 main 上。

**叙述：** 工具调用之间最多叙述一行——ledger 和工具结果承担记录。

**连续执行：** 任务之间不要停下来找用户确认。他们选内联是为了少花钱，不是每个任务后回答「要不要继续？」。不停顿地执行计划里的所有任务。

**裁决，不停摆（Rulings, not stalls）。** 冲突、歧义、计划缺陷——你来定。spec 是有约束力的权威，计划是它的论证，两者都没回答的由你的判断裁定。每个决定都以 `Ruling: <你决定什么> — <为什么> — <错了的代价是什么>` 记进 ledger，然后继续。没有 ledger 裁决的偏离计划，是秘密做出的决定。

只有四件事能让你停下，且仅此四件：不可逆或破坏性操作；安全敏感动作；本 worktree 之外、惯例要求先问的副作用（合并、推送到共享分支、发布）；以及计划烂到每条路都是猜。遇到这些，停下并询问。

## 何时使用（When to Use）

- 你有一份来自 superpowers:writing-plans 的计划，且你的用户在交接时选了内联执行。
- 你的 harness 没有子代理工具。绝不要假装派发；就在这跑计划。
- 任务大多相互独立——与 superpowers:subagent-driven-development 相同的前提。

一份完全规格化的计划让内联执行变成誊写加测试：中档会话模型也跑得动，最强模型唯一值回票价的地方是最终评审——本技能单独派发它。用户选内联时告诉他们这一点。

当你的用户想要每个任务都有评审门禁、或计划长到后面的任务会跑在压实的上下文上时，优先 superpowers:subagent-driven-development（未随本包分发，见移植注记）。长计划的内联执行仍然可行——ledger 让它可恢复——但最后几个任务得到的是最少的你。

## 流程（The Process）

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "task-start: brief + BASE; read the brief" [shape=box];
        "Work the steps in order: TDD, run every verification, read every output" [shape=box];
        "Step output matches plan's Expected?" [shape=diamond];
        "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" [shape=box];
        "Commit as the plan's commit steps say" [shape=box];
        "Completion contract met?" [shape=diamond];
        "task-done: run tests, ledger the result; mark todo complete" [shape=box];
    }

    "Setup: worktree, workspace + ledger, read plan + spec, pre-flight scan" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Final whole-branch review (fresh reviewer if you have one)" [shape=box];
    "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger" [shape=box];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Use superpowers:finishing-a-development-branch" [shape=box style=filled fillcolor=lightgreen];

    "Setup: worktree, workspace + ledger, read plan + spec, pre-flight scan" -> "task-start: brief + BASE; read the brief";
    "task-start: brief + BASE; read the brief" -> "Work the steps in order: TDD, run every verification, read every output";
    "Work the steps in order: TDD, run every verification, read every output" -> "Step output matches plan's Expected?";
    "Step output matches plan's Expected?" -> "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" [label="no"];
    "Plan wrong? Rule and ledger. Code wrong? systematic-debugging" -> "Work the steps in order: TDD, run every verification, read every output";
    "Step output matches plan's Expected?" -> "Commit as the plan's commit steps say" [label="yes, last step"];
    "Commit as the plan's commit steps say" -> "Completion contract met?";
    "Completion contract met?" -> "Work the steps in order: TDD, run every verification, read every output" [label="no - finish the task"];
    "Completion contract met?" -> "task-done: run tests, ledger the result; mark todo complete" [label="yes"];
    "task-done: run tests, ledger the result; mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "task-start: brief + BASE; read the brief" [label="yes"];
    "More tasks remain?" -> "Final whole-branch review (fresh reviewer if you have one)" [label="no"];
    "Final whole-branch review (fresh reviewer if you have one)" -> "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger";
    "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger" -> "Final review clean: delete this plan's workspace";
    "Final review clean: delete this plan's workspace" -> "Use superpowers:finishing-a-development-branch";
}
```

## 准备（Setup）

确保工作在隔离的工作区里发生：用 superpowers:using-git-worktrees 创建或验证现有的（该技能未随本包分发——至少执行下面的「先建分支」兜底路径）。没有用户明确同意，绝不在 main/master 分支上开始实现。

**在第一次编辑之前建分支。** 运行 `git branch --show-current`。如果打印 `main` 或 `master`，在碰任何文件之前为这个计划创建分支（worktree 走 superpowers:using-git-worktrees，或至少 `git switch -c <plan-file-basename>`），所有提交都在那里。这不是停止点：它不需要许可，做了继续。只有用户明明白白说过在 main 上工作时才在 main 上提交。「执行计划」「实现它」「开始吧」是要做这件事，不是同意放在 main 上。在最终消息里报出分支名。

对话记忆扛不过上下文压实。一个丢了位置的内联执行者会重新实现那些提交已存在的任务——和控制器重复派发同样的失败，只是付的是你自己的上下文。用 ledger 文件跟踪进度，不只靠 todos。Harness 的 todos 是实时视图；ledger 是记录。

workspace 和 ledger 与 superpowers:subagent-driven-development 共享——同一目录、同一格式——所以一份计划可以中途换执行者，新的执行者从同一份 ledger 继续。

- 每个计划拥有一个 workspace：技能开始时，从你正在执行的工作树里、用绝对路径运行
  `bash scripts/sdd-workspace PLAN_FILE`——它打印该计划的 git 忽略目录
  （`<repo-root>/.superpowers/sdd/<plan-basename>/`），该计划所有产物的家：
  ledger、briefs、评审包。另一个计划的目录你永远无权读写。
- 在 `<workspace>/progress.md` 检查本计划的 ledger。如果它的第一行是你的计划文件，
  有 `Task <N>: complete` 行的任务已完成——不要重做；从第一个没有该行的任务继续。
  它们的提交在 git 里，即使你的上下文不再记得做过：压实之后，信 ledger 和
  `git log`，别信自己的记忆。第一行是别的计划文件的 ledger 是别人的进度：
  别动，另起你自己的。
- 以身份行作为第一行创建 ledger：`# SDD ledger — plan: <plan file path>`。
- `git clean -fdx` 会毁掉 workspace（它是 git 忽略的草稿区）；若发生，从
  `git log` 恢复已完成任务。Ruling 与推迟的 minors 不在 git 里：它们丢了。

把计划读一遍，记下其上下文与 Global Constraints，每个任务建一个 todo。如果计划点名了 Spec，也读它：spec 是计划所依据的权威，计划内部的冲突对着它裁。计划没有可达 spec 的，在 ledger 里记一笔——没有 spec 做的裁决是临时的。

**REQUIRED SUB-SKILL:** 现在就加载 superpowers:test-driven-development（本包已收录），在 Task 1 之前。它统辖下面每个任务的每一步；计划步骤已经写了「先写失败测试」也不豁免你读它。

在 Task 1 之前，扫一遍计划里任务间的冲突。计划的 Interfaces 块告诉你往哪看：每个消费前面任务产出的任务，一行 ledger——两个任务、一方产出对另一方消费、你发现了什么。什么都不共享的任务没有行；任务间什么都不共享的计划只有一行
`Pre-flight: no shared interfaces`。对每行暴露的冲突，以 spec 为有约束力的权威裁决，裁决记在该行旁边，然后开始 Task 1。每个任务自己的文本在读它 brief 时检查，不在这。

## 任务循环（The Task Loop）

你打印的每样东西、每个工具结果，在本会话剩下的时间里都驻留在你的上下文里。把长测试输出重定向到 workspace 里的文件、读它的尾部；读 brief，不读整个计划。

### 1. 领取任务（Take the task）

- 从你正在执行的工作树里、用绝对路径运行本技能的
  `bash scripts/task-start PLAN_FILE N`。它在一次调用里打印 brief 路径和
  BASE（任务评审区间切出的那个提交）。每个任务都读 brief，包括你在准备阶段
  还记得的：你记得的是摘要，brief 里是确切的值、签名和测试用例。
- 把任务的 todo 标为 in_progress。

每次工具调用都是一轮重读你整个上下文的 turn。记账搭着工作走——ledger 追加和提交在同一次调用里，绝不自占一次。

### 2. 按步骤工作（Work the steps）

计划的步骤已经是 RED-GREEN 顺序；在 superpowers:test-driven-development 统辖下按该顺序执行（准备阶段已加载）。测试步骤的代码先写、先跑。看着它失败是一个步骤，不是形式——实现还不存在就通过的测试，是测试本身的发现。

每个跑命令的步骤都有 `Expected:` 行。跑命令，读输出，比较。三种结果：

- **符合。** 下一步。
- **代码错了。** 用 superpowers:systematic-debugging 的纪律（该技能未随本包分发）：找原因；绝不打补丁修症状来让步骤输出对上。
- **计划错了** —— 一个步骤与 spec 矛盾、前面任务的接口与本任务消费的对不上、一个跑不起来的命令。对满足 spec 的最小改动做出裁决，记进 ledger：
  `Task <N>: Ruling: <发现> — <你决定做什么、为什么>`，继续。裁决被**携带**、不被记住：后面碰到同一接口的任务从 ledger 读它。

按计划的提交步骤提交。一个任务跨几个提交没问题；BASE 是评审区间切出的那个提交，永远不是 `HEAD~1`。

### 3. 完成契约（The completion contract）

在任务的 ledger 行之前，以下全部为真，证据在本会话里——不是从 diff 看着对推断的：

- brief 点名的每个测试都存在且在本任务里跑过，并且你读了输出。
- 任务的最终测试运行通过——`task-done` 就是那次运行，它把命令、退出状态、摘要行和日志文件名写进 ledger 行。
- brief 里每行 `Expected:` 都与真实输出比过。
- 每次偏离 brief 都有 `Ruling:` 行在 ledger 里。

**REQUIRED SUB-SKILL:** superpowers:verification-before-completion（本包已收录）统辖这个断言。缺任何一项，任务就没完成：补完它。

### 4. 完成任务（Complete the task）

从你正在执行的工作树里、用绝对路径运行本技能的
`bash scripts/task-done PLAN_FILE N BASE -- <test command>`，测试命令用 brief 为整个任务点名的那个。它跑测试、把完整输出留在 workspace、打印尾部，并且——只有在通过时——把完成行追加进 ledger：

`Task <N>: complete (commits <base7>..<head7>, tests: <command> → exit 0 — <last line> (log: task-<N>-tests.log))`

失败的运行什么都不记；任务未完成。记上了，就把 todo 标 complete，领下一个任务。

## 最终评审（Final Review）

评审包之前，先完成计划的收尾小节。最后一个任务的 brief 在它之后的第一个计划级标题处结束（`task-brief` 会点名它），所以从那以后的任何内容都不在任何 brief 里。读那些小节，跑它们点名的每个检查，逐行比对 `Expected:`；失败像失败的步骤一样在打包前修掉。计划编写者的注记（自审、执行交接）不是步骤。

从你正在执行的工作树里、用绝对路径运行
`bash scripts/review-package PLAN_FILE MERGE_BASE HEAD`（MERGE_BASE = 分支起点提交，如 `git merge-base main HEAD`），从它打印的文件评审。

**有子代理工具：** 用最强可用模型派发评审者——整分支评审是判断活——使用 superpowers:requesting-code-review 的 [code-reviewer.md](../requesting-code-review/code-reviewer.md)，附上评审包路径、计划与 spec 路径、计划的 Review Focus 一节（若有，逐字附上——计划测试没覆盖的输入类与失败模式，评审者逐条刻意检查）、以及 ledger 里 `Ruling:` 行的指针，好让它掂量你做的决定。**显式指定模型**；省略模型会继承会话的，那未必是最强的。这是整个执行买来的唯一一个全新上下文。不要跳过它，也不要用你自己读 diff 代替它。

**无子代理工具：** 读 code-reviewer.md，自己对着评审包做那次评审，作为最后一个任务 ledger 行之后的单独一遍。把 `Final review: self-review (no subagent tool)` 写进 ledger，并在最终消息里说明：作者自审弱于全新评审者，是否足够由你的用户在合并前决定。

对任何发现动手之前先排序。评审者的严重级标签是建议；门禁是你的。它的 "Declined to judge" 清单也是你的：那上面每一行都是你做并记 ledger 的裁决，和计划冲突一模一样——`Final: Ruling: <评审者搁置的行为> — <使用该软件的通情达理的人会得到什么，为什么它成立或为什么它现在是发现> — <错了的代价>`。先按效果重新定级：spec 是愿景文档，一个发现的级别是它发布后使用该软件的通情达理的人得到什么，而不是 spec 有没有点名触发它的输入——一个因为 spec 沉默而把发现定成 Minor 的评审者，给 spec 定了级，没给效果定级。然后：

- **Critical 和 Important** 进修复轮。
- **Minor** 进 ledger，写作 `Final: minor (deferred): <一行>`，并进最终消息的 "Deferred minors"。Minors 永不进修复轮，永不变成裁决——裁决是关于冲突的决定，不是「我拒掉了一条润色建议」的注记。

你自己修 Critical 和 Important——你是这里的实现者——**一轮**修完。每个修复用 TDD 验证，不用第二个评审者：写复现发现的测试，看着它失败，让它通过，然后跑整个套件。每个记进 ledger：
`Final: fixed <finding> — <test name> RED→GREEN, suite <N>/<N>`。没有先失败测试的修复不算验证过；修复轮后套件不全绿意味着这轮没结束。不要派发复审：它要重读的 diff，其覆盖测试已经回答了「处理了吗」、其套件运行已经回答了「有没有弄坏」。

一个你决定不修的发现是裁决——`Final: Ruling: <finding> — <为什么代码保持现状> — <错了的代价>`——并在裁决清单里到达你的用户。没有第二轮修复。

## 收尾（Finish）

删除任何东西之前，把 ledger 里所有含 `Ruling:` 的行收进最终消息的 "Rulings I made"（按你做它们的顺序，各带错了的代价），每个 `minor (deferred)` 行进 "Deferred minors"。两个清单都要穷尽。你的最终消息是你替用户做的决定——以及你选择不动的发现——到达他们的唯一地方。

最终评审干净、修复已提交后，删除这个计划的 workspace 目录——git 历史现在是记录。兄弟目录属于别的计划；别动它们。

使用 superpowers:finishing-a-development-branch。

## 常见合理化（Common Rationalizations）

| 借口 | 现实 |
|--------|---------|
| 「他们说实现它，仓库在 main 上，所以 main 没问题」 | 请求是做这件事，不是放哪。先建分支；他们准备好了自己合并。 |
| 「我记得 Task N 说什么」 | 你记得的是摘要。brief 里有确切的值。读它。 |
| 「计划里的代码是对的，跳过看测试失败」 | 你从没看过失败的测试什么都证明不了。就一步。跑它。 |
| 「最后跑全量套件代替逐步跑」 | 逐步跑才能知道哪一步弄坏的。任务结束那次运行是契约，不是替代。 |
| 「计划这里错了，我直接做对的」 | 做对的，把裁决记进 ledger。没有 ledger 的偏离是秘密做出的决定。 |
| 「几个任务后一起补 ledger 行」 | 压实不会等你方便。每任务一行，和提交同一条消息。 |
| 「下个任务前先确认一下」 | 他们选内联是为了少花钱。进度确认花的是他们的时间。只有四类停止点能让你停。 |
| 「我自己仔细读过 diff，最终评审者多余」 | 同一个作者，同样的盲区。评审者是这次执行买的唯一全新上下文。 |
| 「测试应该会过，改动很trivial」 | 「应该」不是证据。契约要的是命令和它的输出。 |
| 「子代理又慢又贵，最终评审也跳了吧」 | 内联已经去掉了每任务评审者。整分支一次评审是地板，不是天花板。 |
| 「评审者说 Minor，那就是 Minor」 | 那个标签给 spec 的沉默定了级。按人得到什么定级。重新定级，再设门禁。 |
| 「修复很明显，不需要先失败的测试」 | 先失败的测试是「发现真实存在且现已消失」的唯一证据。没有它，你只有 diff 和希望。 |
| 「顺手把 minors 也修了」 | 你修的每个 minor 都是用户没要的测试、修复和套件运行。记 ledger；用户决定。 |
