# Superpowers 开发方法论技能集（Superpowers Skills）

> DSH 插件 `dsh-plugin-superpowers` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能集（skill bundle）**，移植自开源项目 [obra/superpowers](https://github.com/obra/superpowers)（MIT License，Copyright (c) 2025 Jesse Vincent；pin commit `522986dabe61efd8bee711a6ffe30df679cf6195`，tag v7.1.0，2026-12-11）。上游是 Jesse Vincent（obra）的完整开发方法论技能集（15 个技能，覆盖从需求澄清到分支收尾的全流程）；本插件从中**精选 7 个主线技能**：

| 技能名 | 中文 | 用途 |
|---|---|---|
| `brainstorming` | 需求澄清与共创 | 动手前先弄清对方想要什么和为什么：提问、摆路径、设计文档 + 批准门禁，然后才进入计划 |
| `writing-plans` | 编写实现计划 | 为没见过代码库的实现者写任务级计划：文件结构、接口签名、RED→GREEN 步骤、五项自审 |
| `executing-plans` | 执行实现计划 | 内联逐任务执行：brief 即 spec、ledger 即记忆、TDD 每任务门禁、结尾整分支评审；含 workspace/brief/评审包脚本 |
| `test-driven-development` | 测试驱动开发（TDD） | 铁律「没有先失败的测试就没有产品代码」：红-绿-重构循环、常见合理化与红旗；附英文写作指南 |
| `requesting-code-review` | 请求代码评审 | 用精确构造的上下文（git 区间 + 计划/需求）派发评审子代理；附英文 code-reviewer.md 模板 |
| `verification-before-completion` | 完成前验证 | 证据先于声称：任何「完成/通过」断言之前必须持有新鲜验证输出 |
| `finishing-a-development-branch` | 收尾开发分支 | 测试验证 → 环境检测 → 合并/PR/保留菜单 → 清理；未提交文件绝不擅自删除 |

每个技能含中文主 SKILL.md（英文术语、代码块、模板、状态标记原样保留），其中 `test-driven-development` 附 `writing-good-tests.md`、`requesting-code-review` 附 `code-reviewer.md`、`brainstorming` 附 `builder-check-prompt.md`（均为英文原文），`executing-plans` 附 6 个本地 shell 脚本。上游其余技能、brainstorm 可视化服务与仓库维护工具未随包分发，取舍理由见 `UPSTREAM.md`。

A curated set of seven development-methodology skills (brainstorming → writing plans → executing plans → TDD → code review → verification → branch finishing) ported from obra/superpowers (MIT). Each skill ships a Chinese SKILL.md plus its verbatim English reference files where present.

## 适用场景 / When to use

- 用户提出新功能/新构建，先弄清「要什么、为什么」：用 `brainstorming`
- 有了 spec/需求、动代码之前：用 `writing-plans`
- 用户选内联执行、或需要逐任务执行计划：用 `executing-plans`
- 先写测试再实现、提到 red-green-refactor：用 `test-driven-development`
- 完成功能/合并前要评审：用 `requesting-code-review`
- 声称「完成/通过」之前：用 `verification-before-completion`
- 实现完成、测试全绿、要整合分支：用 `finishing-a-development-branch`
- 触发词：brainstorm、需求澄清、写计划、实现计划、TDD、测试驱动、代码评审、code review、完成前验证、收尾、finishing

## 用法 / Usage

1. 安装后七个技能名会出现在会话技能目录中，按 `skill({ name: "<技能名>" })` 加载。
2. 参考文件按需读取：`writing-good-tests.md`（TDD 测试写作规则）、`code-reviewer.md`（评审子代理提示词模板）、`builder-check-prompt.md`（设计文档建造者检查提示词）均为英文原文。
3. `executing-plans` 的 6 个脚本（`sdd-repo`、`sdd-workspace`、`task-brief`、`review-package`、`task-start`、`task-done`）在 git 工作树内以 `bash scripts/<name>` 调用；零依赖，需 bash + git。
4. 技能间按主线衔接：brainstorming → writing-plans → executing-plans（内含 TDD、完成前验证、评审）→ finishing-a-development-branch。

## 限制 / Limitations

- 每个 SKILL.md 顶部有「DSH 移植注记」，说明上游版本/commit、未收录的关联技能（`using-superpowers`、`subagent-driven-development`、`systematic-debugging`、`using-git-worktrees` 等）及上游宿主机制在 DSH 的对应处理。
- 上游 brainstorming 的 **Visual Companion**（浏览器 mockup 本地服务，含品牌 logo 回链）未随包分发，正文相应段落已删除——可视化用文字草图代替。
- 上游 `subagent-driven-development` 的每任务全新实现者+评审者流程未随包分发；DSH 可用会话子代理委托工具（subagent/subagent_fork）近似，其 workspace 脚本作为 executing-plans 工具支撑随包分发。
- 本包技能 rank 600（bundled 技能）：用户本地同名技能（rank 400/500）会优先——这是 DSH 设计行为。

## 署名 / Attribution

Copyright (c) 2025 Jesse Vincent，MIT License。完整许可文本见插件包内 `LICENSE` 与 `UPSTREAM.md`；本插件 `icon.svg` 为原创绘制（不复制上游品牌标志）；DSH 移植与中文翻译维护于本工作区。
