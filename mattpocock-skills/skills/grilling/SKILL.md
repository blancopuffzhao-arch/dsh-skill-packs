---
name: grilling
description: "需求对齐式追问（grilling）：围绕一个计划、决策或想法逐轮追问用户，把每个决策画成设计树（design tree）；每轮提出 frontier（前置条件已满足）上的全部问题、给每个问题推荐答案，用户回答后重算 frontier 再问下一轮，直到树的每个分支都被澄清、不再有静默假设；当用户想压力测试想法、或使用任何 grill 触发词时使用。Grill the user relentlessly about a plan, decision, or idea, one frontier round at a time."
user-invocable: true
---

# 追问澄清（Grilling）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。上游另有一个仅用户可调用的路由入口 `grill-me`（正文只有一句「调用 grilling」）；DSH 中技能默认 user-invocable，用户可直接调用本技能，故不单独收录 `grill-me`。第 4 段的「dispatch a sub-agent」在 DSH 以会话可用的委托工具为准（如 subagent，全新上下文——DSH 的 subagent_fork 会继承父会话上下文，查事实请用 subagent）。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

不停地追问用户，直到达成共同理解。把这画成一棵**设计树（design tree）**：每个决策分叉出挂在它下面的决策。

按**轮次（rounds）**推进。**前沿（frontier）**是所有前置条件已经敲定的决策：那些你现在就能问、且不用猜还没听到的答案的问题。每轮把整个前沿一次问完：给问题编号，并给出你的推荐答案。然后等用户回答，再进行下一轮。

一轮的格式：

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

每个问题措辞要让「yes」接受你的推荐答案。

每一轮用户的回答都会重塑设计树：敲定的决策把前沿向外推，解锁依赖它们的问题。重算前沿，问下一轮。一个问题的答案若依赖本轮还没关掉的另一个问题，它属于**更晚**的一轮，不属于本轮。

查**事实**是你的活，从来不是用户的。当前沿问题需要环境里的事实（文件系统、工具等）时，派一个全新上下文窗口的子代理去找；凡是你能自己查到的，都别问用户。**决策**是用户的：每个决策交给用户，然后等。

前沿为空时会话结束：设计树的每个分支都走过、每个事实都查过、没有任何被静默假设的东西。在用户确认你们达成了共同理解之前，不要据此行动。
