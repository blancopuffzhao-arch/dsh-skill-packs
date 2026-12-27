---
name: test-driven-development
description: "测试驱动开发（TDD）：实现任何功能或修任何 bug 之前使用——先写失败测试、看着它以预期方式失败（RED）、写最小实现让它通过（GREEN）、再清理重构（REFACTOR）；铁律：没有先失败的测试就没有产品代码；附英文写作指南 writing-good-tests.md。Use when implementing any feature or bugfix, before writing implementation code."
user-invocable: true
---

# 测试驱动开发（Test-Driven Development，TDD）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 同目录 `writing-good-tests.md` 为英文原文参考（原样复制）。本包未收录 `superpowers:systematic-debugging`、`superpowers:verification-before-completion`（后者已收录）以外的关联技能；上游对宿主机制无依赖，正文全部语义按原文保留。

## 概述（Overview）

先写测试。看着它失败。写最小代码通过。

**核心原则：** 如果你没看着测试失败，你就不知道它测的是不是对的东西。

**违反规则的条文，就是违反规则的精神。**

## 何时使用（When to Use）

**总是：**
- 新功能
- Bug 修复
- 重构
- 行为变更

**例外（先问你的用户）：**
- 丢弃式原型
- 生成的代码
- 配置文件

想着「就这一次跳过 TDD」？停。那是合理化。

## 铁律（The Iron Law）

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

在测试之前写了代码？删掉。重来。

**没有例外：**
- 不留作「参考」
- 不在写测试时「改编」它
- 不看它
- 删除就是删除

从测试全新实现。句号。

## 红-绿-重构（Red-Green-Refactor）

```dot
digraph tdd_cycle {
    rankdir=LR;
    red [label="RED\nWrite failing test", shape=box, style=filled, fillcolor="#ffcccc"];
    verify_red [label="Verify fails\ncorrectly", shape=diamond];
    green [label="GREEN\nMinimal code", shape=box, style=filled, fillcolor="#ccffcc"];
    verify_green [label="Verify passes\nAll green", shape=diamond];
    refactor [label="REFACTOR\nClean up", shape=box, style=filled, fillcolor="#ccccff"];
    next [label="Next", shape=ellipse];

    red -> verify_red;
    verify_red -> green [label="yes"];
    verify_red -> red [label="wrong\nfailure"];
    green -> verify_green;
    verify_green -> refactor [label="yes"];
    verify_green -> green [label="no"];
    refactor -> verify_green [label="stay\ngreen"];
    verify_green -> next;
    next -> red;
}
```

### RED —— 写失败测试

写一个最小的测试，展示应该发生什么。

<Good>
```typescript
test('retries failed operations 3 times', async () => {
  let attempts = 0;
  const operation = () => {
    attempts++;
    if (attempts < 3) throw new Error('fail');
    return 'success';
  };

  const result = await retryOperation(operation);

  expect(result).toBe('success');
  expect(attempts).toBe(3);
});
```
名字清楚，测真实行为，一件事
</Good>

<Bad>
```typescript
test('retry works', async () => {
  const mock = jest.fn()
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce('success');
  await retryOperation(mock);
  expect(mock).toHaveBeenCalledTimes(3);
});
```
名字含糊，测的是 mock 不是代码
</Bad>

**要求：**
- 一个行为
- 名字清楚
- 真实代码（除非不可避免，否则不用 mock）

### 验证 RED —— 看着它失败

**强制。永不跳过。**

```bash
npm test path/to/test.test.ts
```

确认：
- 测试失败（不是报错）
- 失败信息符合预期
- 因为功能缺失而失败（不是拼写错误）

**测试通过了？** 你在测已有行为。修测试。

**测试报错？** 修报错，重跑直到它以正确方式失败。

### GREEN —— 最小代码

写最简单的代码通过测试。

<Good>
```typescript
async function retryOperation<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === 2) throw e;
    }
  }
  throw new Error('unreachable');
}
```
刚好够通过
</Good>

<Bad>
```typescript
async function retryOperation<T>(
  fn: () => Promise<T>,
  options?: {
    maxRetries?: number;
    backoff?: 'linear' | 'exponential';
    onRetry?: (attempt: number) => void;
  }
): Promise<T> {
  // YAGNI
}
```
过度设计
</Bad>

不要加功能、重构别的代码、或「改进」到测试之外。

### 验证 GREEN —— 看着它通过

**强制。**

```bash
npm test path/to/test.test.ts
```

确认：
- 测试通过
- 其他测试仍然通过
- 输出干净（无错误、无警告）

**测试失败？** 修代码，不是修测试。

**其他测试失败？** 现在修。

**「其他测试」指的是项目的套件，不只是你的文件。** 你写的那个测试绿了不等于套件绿了。在宣告改动完成之前，跑项目的测试命令（裸 `pytest`、`npm test`、`cargo test`——仓库用什么就什么），即使你的任务只点名一个测试文件。任务里的范围声明界定交付物，不界定你的验证。那次运行显示的任何失败——包括不是你造成的——按名字写进你的报告；一个你看着滚过去却没提的红测试，是遗漏造假。

### REFACTOR —— 清理

只在绿了之后：
- 去重
- 改进名字
- 提取辅助函数

保持测试绿。不加行为。

### 重复（Repeat）

下一个功能的下一个失败测试。

## 好测试（Good Tests）

| 品质 | 好 | 坏 |
|---------|------|-----|
| **最小（Minimal）** | 一件事。名字里有 "and"？拆开。 | `test('validates email and domain and whitespace')` |
| **清楚（Clear）** | 名字描述行为 | `test('test1')` |
| **展示意图（Shows intent）** | 演示期望的 API | 模糊代码该做什么 |

写或改任何测试时，读 [writing-good-tests.md](writing-good-tests.md) 里的规则，让测试保持诚实：
- 在写测试之前，先点名哪个产品代码改动会让这个测试失败
- 断言真实行为，绝不断言 mock 行为
- 测试专用代码放在测试工具里，别进产品类
- 理解依赖的副作用之后再 mock 它

## 常见合理化（Common Rationalizations）

| 借口 | 现实 |
|--------|---------|
| 「太简单不用测」 | 简单代码也会坏。测试 30 秒。 |
| 「我之后再测」 | 事后写的测试立刻通过——什么都证明不了。它们可能测错东西、测实现而非行为、或漏掉你忘掉的边界。你从没看着它失败，所以从没证明它能抓住 bug。测试先行强制那次失败。 |
| 「事后测试目标相同（精神不是仪式）」 | 事后测试回答「它做什么？」；先行测试回答「它该做什么？」。事后写的测试被你已写的代码带偏——你验证你记得的用例，不是你本会发现的那批。有覆盖率，没证明。 |
| 「已经手动测过了」 | 手动测试是随意的：没有覆盖记录，代码变了没法重跑，压力下容易漏用例。「我试的时候能用」≠ 完备。自动化测试每次跑得一模一样。 |
| 「删掉 X 小时是浪费」 | 沉没成本谬误——那时间反正已经花掉了。真正的选择：用 TDD 重写（高信心）还是留着并事后补测试（低信心、可能有 bug）。留着你不信任的代码才是浪费。 |
| 「留作参考，测试先行」 | 你会改编它。那就是事后测试。删除就是删除。 |
| 「需要先探索」 | 没问题。把探索扔了，从 TDD 开始。 |
| 「测试难写 = 设计不清」 | 听测试的。难测 = 难用。 |
| 「TDD 拖慢我」 | TDD 才是务实的路：提交前抓住 bug、防回归、放心重构。「务实」的捷径意味着在生产里调试——更慢，不是更快。 |
| 「手动测试更快」 | 手动证明不了边界。每次改动你都得重测。 |
| 「现有代码没有测试」 | 你在改进它。给现有代码加测试。 |

## 红旗 —— 停下重来（Red Flags - STOP and Start Over）

- 测试之前写代码
- 实现之后才测试
- 测试立刻通过
- 说不清测试为什么失败
- 测试「以后再」加
- 合理化「就这一次」
- 「我已经手动测过了」
- 「事后测试目的相同」
- 「这是精神不是仪式」
- 「留作参考」或「改编现有代码」
- 「已经花了 X 小时，删掉浪费」
- 「TDD 是教条，我在务实」
- 「这次不一样，因为……」

**所有这些都意味着：删代码。用 TDD 重来。**

## 示例：修 Bug（Example: Bug Fix）

**Bug：** 空邮箱被接受

**RED**
```typescript
test('rejects empty email', async () => {
  const result = await submitForm({ email: '' });
  expect(result.error).toBe('Email required');
});
```

**Verify RED**
```bash
$ npm test
FAIL: expected 'Email required', got undefined
```

**GREEN**
```typescript
function submitForm(data: FormData) {
  if (!data.email?.trim()) {
    return { error: 'Email required' };
  }
  // ...
}
```

**Verify GREEN**
```bash
$ npm test
PASS
```

**REFACTOR**
需要的话，把校验提取出来供多个字段用。

## 验证清单（Verification Checklist）

标记工作完成之前：

- [ ] 每个新函数/方法都有测试
- [ ] 实现前看着每个测试失败
- [ ] 每个测试以预期原因失败（功能缺失，不是拼写）
- [ ] 写了最小代码通过每个测试
- [ ] 所有测试通过
- [ ] 输出干净（无错误、无警告）
- [ ] 测试用真实代码（mock 仅在不可避免时）
- [ ] 边界与错误都已覆盖

勾不全？你跳过了 TDD。重来。

## 卡住时（When Stuck）

| 问题 | 解法 |
|---------|----------|
| 不知道怎么测 | 写期望的 API。先写断言。问你的用户。 |
| 测试太复杂 | 设计太复杂。简化接口。 |
| 什么都得 mock | 代码太耦合。用依赖注入。 |
| 测试准备巨大 | 提取辅助函数。还复杂？简化设计。 |

## 调试集成（Debugging Integration）

发现 bug？写复现它的失败测试。走 TDD 循环。测试既证明修复又防回归。

永远不要在没测试的情况下修 bug。

## 最终规则（Final Rule）

```
Production code → test exists and failed first
Otherwise → not TDD
```

没有你的用户的允许，没有例外。
