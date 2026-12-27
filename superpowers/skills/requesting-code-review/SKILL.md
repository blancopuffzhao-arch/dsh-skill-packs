---
name: requesting-code-review
description: "请求代码评审（requesting-code-review）：完成任务、实现大功能、或合并之前使用——派发一个评审子代理，用精确构造的上下文（git 区间 + 计划/需求 + code-reviewer.md 模板）评审改动，绝不把会话历史塞给评审者；按 Critical/Important/Minor 分级处置反馈，评审者错了要带证据反驳。Use when completing tasks, implementing major features, or before merging to verify work meets requirements."
user-invocable: true
---

# 请求代码评审（Requesting Code Review）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 同目录 `code-reviewer.md` 为评审子代理提示词模板（英文原文，原样复制）。
> 上游「Dispatch a `general-purpose` subagent」在 DSH 中以会话子代理委托工具（`subagent`/`subagent_fork`，全新上下文）执行；引用的 `superpowers:subagent-driven-development` 与 `superpowers:executing-plans` 中，后者已随本包收录，前者的每任务评审流程未随本包分发（见插件包 `UPSTREAM.md`）。

派发一个代码评审子代理，在问题级联之前抓住它们。评审者拿到的是**精确构造的上下文**——永远不是你的会话历史。

**核心原则：** 早评审，常评审。

## 何时请求评审（When to Request Review）

**强制：**
- 完成大功能之后
- 合并到 main 之前

**可选但有价值：**
- 卡住时（新视角）
- 重构之前（基线检查）
- 修完复杂 bug 之后

**正在执行计划？** superpowers:subagent-driven-development 用自己的任务评审者评审每个任务，它和 superpowers:executing-plans 都以一次使用 [code-reviewer.md](code-reviewer.md) 的整分支评审收尾。按它们的评审步骤走；每个任务后不要再加一次你自己的评审。（SDD 未随本包分发，见移植注记。）

## 怎么请求（How to Request）

**1. 拿到 git SHAs：**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # or: git merge-base origin/main HEAD
HEAD_SHA=$(git rev-parse HEAD)
```

**2. 派发代码评审子代理：**

派发一个 general-purpose 子代理，填写 [code-reviewer.md](code-reviewer.md) 的模板

**占位符：**
- `[DESCRIPTION]` - 你构建了什么，简要总结
- `[PLAN_OR_REQUIREMENTS]` - 它应该做什么
- `[BASE_SHA]` - 起始提交
- `[HEAD_SHA]` - 结束提交

**3. 处置反馈：**
- Critical 问题立刻修
- Important 问题继续之前修
- Minor 问题记下来以后再说
- 评审者错了就反驳（带推理）

## 常见合理化（Common Rationalizations）

| 借口 | 现实 |
|--------|---------|
| 「我自己读一遍 diff 就行，不用派评审者」 | 你是协调者——内联读 diff 烧掉的是你继续驱动工作需要的上下文窗口。派一个评审子代理：diff 和评估活在它的上下文里，回到你这里的只有发现。 |
| 「评审者需要我的整个会话历史才能理解改动」 | 给它精确构造的上下文，永远不是你的会话历史。这让评审者盯着工作产物，而不是你的思考过程。 |

## 红旗（Red Flags）

**绝不：**
- 因为「太简单」跳过评审
- 忽略 Critical 问题
- 带着没修的 Important 问题继续
- 跟站得住脚的技术反馈抬杠

**如果评审者错了：**
- 用技术推理反驳
- 展示证明它能用的代码/测试
- 请求澄清

模板见：[code-reviewer.md](code-reviewer.md)
