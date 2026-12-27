---
name: verification-before-completion
description: "完成前验证（verification-before-completion）：在声称工作完成、已修复、已通过之前使用——证据先于断言：找出能证明该声称的命令、完整地跑一遍、读全部输出、确认之后才下结论；提交或建 PR 之前必须持有新鲜验证证据，禁止凭信心、旧输出或代理的成功报告断言。Use when about to claim work is complete, fixed, or passing, before committing or creating PRs."
user-invocable: true
---

# 完成前验证（Verification Before Completion）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 上游无脚本、无宿主依赖、无遥测或品牌回链；全部语义按原文翻译保留。本技能是 `superpowers:executing-plans`（已随本包收录）与 `superpowers:finishing-a-development-branch` 的 REQUIRED SUB-SKILL。

## 概述（Overview）

**核心原则：** 证据先于声称，永远如此。

**违反这条规则的条文，就是违反这条规则的精神。**

## 铁律（The Iron Law）

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

如果你没在这条消息里跑过验证命令，你就不能声称它通过。

## 门禁函数（The Gate Function）

```
BEFORE claiming any status or expressing satisfaction:

1. IDENTIFY: What command proves this claim?
2. RUN: Execute the FULL command (fresh, complete)
3. READ: Full output, check exit code, count failures
4. VERIFY: Does output confirm the claim?
   - If NO: State actual status with evidence
   - If YES: State claim WITH evidence
5. ONLY THEN: Make the claim

Skip any step = lying, not verifying
```

## 常见失败（Common Failures）

| 声称 | 需要 | 不充分 |
|-------|----------|----------------|
| 测试通过 | 测试命令输出：0 失败 | 上次的运行、「应该会过」 |
| Linter 干净 | Linter 输出：0 错误 | 部分检查、外推 |
| 构建成功 | 构建命令：exit 0 | Linter 过、日志看着行 |
| Bug 已修 | 跑原始症状的测试：通过 | 代码改了、假定修好 |
| 回归测试有效 | 红-绿循环验证过 | 测试通过一次 |
| 代理完成了 | VCS diff 显示改动 | 代理报告「成功」 |
| 需求满足 | 逐行清单核对 | 测试通过 |

## 红旗 —— 停下（Red Flags - STOP）

- 用「should」「probably」「seems to」
- 验证之前表达满意（"Great!"、"Perfect!"、"Done!" 等）
- 未经验证就要 commit/push/PR
- 信任代理的成功报告
- 依赖部分验证
- 想着「就这一次」
- 累了想收工
- **任何没有跑过验证就暗示成功的措辞**

## 防合理化（Rationalization Prevention）

| 借口 | 现实 |
|--------|---------|
| 「应该能用了」 | 跑验证。 |
| 「我有信心」 | 信心 ≠ 证据。 |
| 「就这一次」 | 没有例外。 |
| 「Linter 过了」 | Linter ≠ 编译器。 |
| 「代理说成功」 | 独立验证。 |
| 「我累了」 | 疲惫 ≠ 借口。 |
| 「部分检查够了」 | 部分什么都证明不了。 |
| 「换个说法规则就不适用」 | 精神高于条文。 |

## 关键模式（Key Patterns）

**测试：**
```
✅ [Run test command] [See: 34/34 pass] "All tests pass"
❌ "Should pass now" / "Looks correct"
```

**回归测试（TDD 红-绿）：**
```
✅ Write → Run (pass) → Revert fix → Run (MUST FAIL) → Restore → Run (pass)
❌ "I've written a regression test" (without red-green verification)
```

**构建：**
```
✅ [Run build] [See: exit 0] "Build passes"
❌ "Linter passed" (linter doesn't check compilation)
```

**需求：**
```
✅ Re-read plan → Create checklist → Verify each → Report gaps or completion
❌ "Tests pass, phase complete"
```

**代理委托：**
```
✅ Agent reports success → Check VCS diff → Verify changes → Report actual state
❌ Trust agent report
```

## 何时适用（When To Apply）

**在以下一切之前，总是：**
- 任何形式的成功/完成声称
- 任何形式的满意表达
- 任何关于工作状态的正向陈述
- 提交、建 PR、任务完成
- 进入下一个任务
- 委托给代理

**规则适用于：**
- 确切措辞
- 释义与同义词
- 成功的暗示
- 任何暗示完成/正确的沟通
