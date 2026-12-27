---
name: tdd
description: "测试驱动开发（TDD）：红-绿循环的纪律参考——什么是好测试、测试接缝（seam）放在哪、四种反模式（实现耦合/同义反复/mock 漂移/水平切片）与循环规则；当用户想先写测试再实现功能或修 bug、提到 red-green-refactor、或要写集成测试时使用。Test-driven development: red-green-refactor loop, seams, anti-patterns, and the rules of the loop."
user-invocable: true
---

# 测试驱动开发（Test-Driven Development）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。技能基目录见上方 `<skill_resources>`；`tests.md`、`mocking.md` 为随包参考文件（英文原文，保真未翻译）。正文引用的 `code-review` 技能已随本包收录；`codebase-design` 未收录（需要其术语表时请参考上游仓库同名技能）。`GLOSSARY.md` 是上游对用户项目内约定文件的引用：若项目里存在则按原文读取。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

TDD 就是 red → green（红 → 绿）循环。本技能是让这个循环产出**值得保留的测试**的参考：什么是好测试、测试放在哪里、反模式、以及循环的规则。每个循环都要查阅这些章节——在循环之前和循环之中，而不是之后。

探索代码库时，先读 `GLOSSARY.md`（如果存在），让测试名与接口词汇匹配项目的领域语言；并尊重你所触及区域的 ADR。

## 什么是好测试（What a good test is）

测试通过**公共接口**验证行为，而不是验证实现细节。代码可以整个换掉，测试不应该变。一个好测试读起来像一条规格说明：「user can checkout with valid cart」精确告诉你存在什么能力；它能活过重构，因为它不关心内部结构。

示例见 [tests.md](tests.md)，mock 指南见 [mocking.md](mocking.md)。

## 接缝：测试放在哪（Seams: where tests go）

**seam（接缝）**是你测试所在的公共边界：你在那里观察行为，而不把手伸进内部。测试活在接缝上，绝不对着内部实现写。

**只在预先商定的接缝上测试。**写任何测试之前，先把被测的接缝写下来，并与用户确认。没有测试写在未确认的接缝上。你不可能测一切，所以提前商定接缝，是让测试投入落在关键路径和复杂逻辑上、而不是每个边角上的办法。

问：「公共接口是什么？我们应该测哪些接缝？」给每个提议的接缝写一行注：它抓得住什么、漏掉什么。

当接口的形状本身存疑（模块该多深、接缝该在哪、接口该暴露什么）时，用 skill 工具加载 `codebase-design` 技能获取词汇。它是 module、interface、depth、seam、adapter、leverage、locality 这些术语的共同来源，是查阅参考，不是要跑一个会话。（DSH 注：本包未收录 `codebase-design`，需要时请参考上游仓库同名技能。）

## 反模式（Anti-patterns）

- **实现耦合（Implementation-coupled）**：mock 内部协作者、测试私有方法、或通过旁路验证（直接查数据库而不是走接口）。标志：重构后行为没变，测试却挂了。
- **同义反复（Tautological）**：断言用与代码相同的方式重算期望值（`expect(add(a, b)).toBe(a + b)`、用同样方式手搓快照、常量断言自己等于自己），于是它天然通过，永远不可能与代码发生分歧。期望值必须来自独立的真相来源：已知良好的字面量、一个手算的例子、规格说明。
- **mock 漂移（Mock drift）**：边界 mock 返回、抛出或写出了真实依赖绝不会有的东西，于是测试对着不存在的行为通过。mock 的行为同样要取自独立的真相来源：录制下来的响应、依赖的文档或类型、契约测试。
- **水平切片（Horizontal slicing）**：先写完全部测试，再写全部实现。批量测试验证的是*想象中*的行为：你测的是东西的*形状*而不是用户可见的行为，测试对真实变化变得不敏感，你在理解实现之前就锁死了测试结构。改为**垂直切片**（vertical slice）：一个测试 → 一个实现 → 重复，每个测试都是一颗 **tracer bullet**（曳光弹），回应上一轮循环教给你的东西。

## 循环规则（Rules of the loop）

- **先红后绿（Red before green）。**先写失败的测试，再写刚好够过的代码。不要预支未来的测试，也不要加投机功能。
- **一次一个切片（One slice at a time）。**每轮一个接缝、一个测试、一个最小实现。
- **重构不属于循环（Refactoring is not part of the loop）。**重构属于评审阶段（见 `code-review` 技能），不属于红 → 绿的实现循环。
