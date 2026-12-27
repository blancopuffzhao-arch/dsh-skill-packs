---
name: writing-plans
description: "编写实现计划（writing-plans）：拿到 spec 或需求、在动代码之前使用——为没见过这个代码库的实现者写实现计划：锁定文件结构与接口签名、任务切分、每个步骤用 RED→GREEN 的测试循环证明、计划自审五项；计划保存到 docs/superpowers/plans/，并做执行交接。Use when you have a spec or requirements for a multi-step task, before touching code."
user-invocable: true
---

# 编写实现计划（Writing Plans）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 正文引用的 `superpowers:executing-plans` 已随本包收录（交接时的 Native/inline 执行路径）；`superpowers:subagent-driven-development` 与 `superpowers:using-git-worktrees` 未随本包分发（取舍见插件包 `UPSTREAM.md`）——交接时推荐 Native 路径（executing-plans），子代理驱动模式可用 DSH 会话的子代理委托工具（subagent/subagent_fork）近似实现。
> 计划头部模板中「REQUIRED SUB-SKILL」指向的两个执行技能，在本包中对应 `superpowers:executing-plans`（已收录）；subagent-driven-development 分支按上游原文保留并加注。

## 概述（Overview）

为一位**没见过这个代码库、也没见过这份 spec** 的工程师写实现计划。假设他们一旦知道确切的接口和确切的测试，就能用项目语言写出地道的代码；并假设计划留白的地方他们会做出合理的选择。他们不可能知道的是**你决定的东西**：哪些文件、哪些名字和签名、spec 里的哪些值、哪些测试证明每个任务。把这些写下来。把整个计划拆成一口大小的任务给他们。DRY。YAGNI。TDD。频繁提交。

**开始时声明：** "I'm using the writing-plans skill to create the implementation plan."（我正在使用 writing-plans 技能编写实现计划。）

**上下文：** 如果在隔离的 worktree 里工作，它应该在执行时通过 `superpowers:using-git-worktrees` 技能创建（该技能未随本包分发，见移植注记）。

**计划保存到：** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- （用户对计划位置偏好优先于此默认值）

## 范围检查（Scope Check）

如果 spec 覆盖多个相互独立的子系统，它本应在 brainstorming 阶段被拆成子项目 spec。如果没有，建议把它拆成多个计划——每个子系统一个。每个计划应能独立产出可工作、可测试的软件。

## 文件结构（File Structure）

在定义任务之前，先画出将创建或修改哪些文件、每个文件负责什么。这是分解决策被锁定的地方。

- 设计边界清晰、接口明确的单元。每个文件一个清晰的职责。
- 你对一次能装进上下文的代码推理得最好，文件聚焦时你的编辑更可靠。优先小且聚焦的文件，而不是做太多事的大文件。
- 一起变的文件应该放在一起。按职责切分，不按技术分层。
- 在既有代码库里，遵循既有模式。如果代码库用大文件，不要单方面重构——但如果你要改的文件已经长得失控，把拆分纳入计划是合理的。

这个结构决定任务分解。每个任务应该产出独立成立的自包含改动。

## 任务切分（Task Right-Sizing）

任务是携带自己测试循环、并且值得一个全新评审者把关的最小单元。画任务边界时：把配置、脚手架、文档步骤折进其交付物需要它们的那个任务；只在评审者可能**有理由**拒绝一个任务而批准其邻居时切分。每个任务以一个可独立测试的交付物结束。

## 步骤粒度（Step Granularity）

**每个步骤是一个动作加一个可核对的结果：**
- "Write the failing test"（写失败测试）—— 一步
- "Run it to make sure it fails"（运行确认它失败）—— 一步
- "Implement the minimal code to make the test pass"（实现最小代码让测试通过）—— 一步
- "Run the tests and make sure they pass"（运行测试确认通过）—— 一步
- "Commit"（提交）—— 一步

## 计划文档头部（Plan Document Header）

**每个计划必须以这个头部开头：**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

**Spec:** [path to the spec/design doc this plan implements — the plan
argues from the spec, so the spec travels with it; executors read both]

## Global Constraints

[The spec's project-wide requirements — version floors, dependency limits,
naming and copy rules, platform requirements — one line each, with exact
values copied verbatim from the spec. Every task's requirements implicitly
include this section.]

## Review Focus

[The five input classes or failure modes the spec implies but no task's
tests exercise that are most likely to bite a person using this software
— one line each, naming the input or condition and the behavior a
reasonable person would expect, most likely first. The spec is a vision
document: it says what the software must do, not everything it will
meet, and its silence on an input is not permission for that input to
break the program. Write the list here, once, with the spec in front of
you. Then, for each line, add the test that pins it to the task that
owns the code, in that task's own step style.]

---
```

> 移植注记：头部模板中的 `superpowers:subagent-driven-development` 未随本包分发；在本包语境下执行路径为 `superpowers:executing-plans`（Native/inline 模式，已收录），或使用 DSH 会话的子代理委托工具近似子代理驱动模式。模板其余部分原样保留。

## 任务结构（Task Structure）

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py`
- Test: `tests/exact/path/to/test.py`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks — exact signatures]
- Produces: [what later tasks rely on — exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Implement `function(input: InputType) -> ResultType` in `exact/path/to/file.py`**

One line on the approach when the signature and the test leave a choice
(which library call, which data structure); a code block only for an
algorithm they do not determine.

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "add specific feature"
```
````

## 一个步骤包含什么（What a Step Contains）

当实现者能从中写出**恰好一个**合理的东西时，一步才算完成。这是全部要求：无歧义，而非完备。每类步骤只带让它无歧义的东西，不多不少：

- **测试步骤：** 测试的名字和断言，写成代码，里面用 spec 的确切值。
- **代码步骤：** 确切的签名（名字、参数、返回类型）、它所在的文件、以及 spec 钉死的具体值。函数体由实现者写。只有当签名和测试不能决定算法、或 spec 钉死了原文时，才给出函数体。
- **验证步骤：** 要运行的命令，以及表示通过的输出。
- **对其他任务的引用：** 那个任务的 Interfaces 块说了用什么；计划不重复那个任务的代码。

计划是实现者**无法独自做出**的那组决定。一份比它所描述的代码还长的计划，等于把代码写出来了。什么都不决定的句子（"TBD"、「处理边界情况」、「加适当的校验」、「给上面写测试」、没有任何任务定义的类型或函数）是相反方向的失败，自审能抓到这两类。

## 自审（Self-Review）

写完整个计划后，用新眼光看 spec，把计划对着它查。这是你自己跑的清单——不是子代理派发。

**1. Spec 覆盖：** 快速过一遍 spec 的每一节/每条需求。你能指出一个实现它的任务吗？列出任何缺口。

**2. 步骤扫描：** 每个步骤必须让实现者写出恰好一个合理的东西，且不能多：一行什么都不决定的是缺口，签名和测试已经决定的函数体是抄本。两者都修。

**3. 类型一致：** 你在后面任务里用的类型、方法签名、属性名，和你在前面任务里定义的一致吗？在 Task 3 里叫 `clearLayers()`、在 Task 7 里叫 `clearFullLayers()` 的函数是 bug。

**4. Review Focus：** spec 暗示的每类输入或失败模式，有任务的测试覆盖它吗？最可能咬到用户的前五条未覆盖项进 Review Focus 一节，每行对应的测试加到拥有该代码的任务里，按该任务自己的步骤风格。空的一节意味着你检查过且没有，不是你跳过了检查。

**5. 比例：** 比较计划与 spec 的长度。一份比它实现的 spec 长好几倍的计划是程序的抄本，不是计划。如果代码块占了大半文档，用签名、测试名和断言替换函数体，并检查每个步骤仍无歧义。

发现问题就当场修。不需要复审——修完继续。发现没有任务对应的 spec 需求，就加任务。

## 执行交接（Execution Handoff）

保存并自审完计划后，把链接给你的用户读。如果他们已经明确指定过执行方式，请他们审阅计划并确认它抓住了他们想要的；实现前等待这次审阅，然后使用已指定的方式。否则，请他们审阅计划并在实现前选定一种执行方式。

**当尚未指定执行方式时：**

**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

**For this plan I recommend <one of the two>, because <one sentence from the plan: how much the tasks depend on each other's interfaces, how many there are, what a shipped mistake would cost>. Does the plan capture what you want, and which approach should we use?"**

**当执行方式已经指定时：**

**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Please review the plan. Does it capture what you want?"**

**如果选了 Subagent-driven：**
- **REQUIRED SUB-SKILL:** Use superpowers:subagent-driven-development

**如果选了 Native：**
- **REQUIRED SUB-SKILL:** Use superpowers:executing-plans

> 移植注记：Subagent-driven 分支引用的 `superpowers:subagent-driven-development` 未随本包分发（每任务全新实现者+全新评审者的流程，取舍见 `UPSTREAM.md`）；DSH 中可用会话子代理委托工具（subagent/subagent_fork）逐任务派发实现与评审来近似该模式。Native 分支对应的 `superpowers:executing-plans` 已随本包收录，是 DSH 中的推荐默认。
