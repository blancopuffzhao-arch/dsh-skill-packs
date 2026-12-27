# dsh-plugin-superpowers

移植自 [obra/superpowers](https://github.com/obra/superpowers)（MIT License，Copyright (c) 2025 Jesse Vincent；pin commit `522986dabe61efd8bee711a6ffe30df679cf6195`，tag v7.1.0，2026-12-11）的 **DSH 开发方法论技能集插件**。上游是 Jesse Vincent（obra）的完整开发方法论技能集（15 个技能，覆盖需求澄清 → 计划 → 执行 → 评审 → 收尾的全流程）；本插件从中**精选 7 个主线技能**整体搬运。

## 收录的技能

| 技能名 | 说明 |
|---|---|
| `brainstorming` | 需求澄清与共创：动手前先弄清「要什么、为什么」，摆路径、设计文档、批准门禁（附 `builder-check-prompt.md`） |
| `writing-plans` | 编写实现计划：文件结构、接口签名、RED→GREEN 步骤、五项自审，保存到 `docs/superpowers/plans/` |
| `executing-plans` | 执行实现计划（内联模式）：brief/ledger/TDD 门禁 + 整分支评审；含 6 个本地 shell 脚本 |
| `test-driven-development` | TDD：没有先失败的测试就没有产品代码（附英文 `writing-good-tests.md`） |
| `requesting-code-review` | 请求代码评审：精确构造上下文的评审子代理（附英文 `code-reviewer.md` 模板） |
| `verification-before-completion` | 完成前验证：证据先于声称，任何「完成/通过」断言前必须持有新鲜验证输出 |
| `finishing-a-development-branch` | 收尾开发分支：验证 → 环境检测 → 合并/PR/保留菜单 → 清理；未提交文件绝不擅自删除 |

每个技能：中文主 SKILL.md（frontmatter 精简为 name/description/user-invocable；英文术语、代码块、模板、状态标记原样保留）+ 英文参考文件（原样复制）。

## 取舍说明（为什么是这 7 个）

上游 15 个技能里，本插件沿「brainstorm → plan → execute → TDD → review → finish」主线选 7 个：

- 入选理由：`brainstorming`/`writing-plans`/`executing-plans` 是上游方法论主干；`test-driven-development`/`verification-before-completion` 是前者的 REQUIRED SUB-SKILL（执行纪律的锚）；`requesting-code-review` 与 `finishing-a-development-branch` 是执行计划的既定终点。均为通用开发方法论，与语言无关、不依赖外部服务。
- 未收录并记录理由（详见 [UPSTREAM.md](UPSTREAM.md)）：
  - `using-superpowers`、`diagnosing-superpowers`：宿主元技能（路由表/自诊断），绑定 Claude Code 宿主机制；
  - `subagent-driven-development`：每任务全新实现者+评审者的派发流程，重度依赖宿主子代理机制；其 workspace/brief/评审包脚本作为 `executing-plans` 的工具支撑随包分发（SDD 与 executing-plans 共享同一 workspace 格式）；
  - `dispatching-parallel-agents`：Claude Code 并行派发宿主机制；
  - `using-git-worktrees`：git worktree 工作流（可选隔离手段）；`executing-plans` 自带 `git switch -c` 兜底路径；
  - `systematic-debugging`、`receiving-code-review`、`writing-skills`：通用但为控制精选规模（5-7 个）未收录；
  - brainstorming 的 `scripts/`（Visual Companion 本地服务器）与 `visual-companion.md`：**含品牌 logo 回链**且依赖宿主可视化画布，未随包分发，正文相应段落已删除。
- 上游仓库级 `AGENTS.md`、`GEMINI.md`、`hooks/`、`docs/`、`tests/`、`RELEASE-NOTES.md` 等非技能内容未随包分发。

## 安装

```sh
# DSH 会话中通过插件管理器安装本地目录：
plugin_manager install_bundle /path/to/superpowers
```

或发布到 npm 后：`plugin_manager install_bundle dsh-plugin-superpowers`

安装后七个技能名（`brainstorming`、`writing-plans`、`executing-plans`、`test-driven-development`、`requesting-code-review`、`verification-before-completion`、`finishing-a-development-branch`）出现在会话技能目录，模型/用户按需调用。

> 注：本包技能 rank 600（bundled 技能）。DSH 中用户本地同名技能（rank 400/500）会优先于 bundle——这是设计行为。
>
> `executing-plans` 脚本执行前提：bash + git（均在 PATH），在目标 git 工作树内以 `bash scripts/<脚本名>` 调用。

## 许可与署名

- 上游仓库：MIT License，Copyright (c) 2025 Jesse Vincent（全文见 [LICENSE](LICENSE)）。
- 本插件 `icon.svg` 为原创绘制（不复制上游品牌标志）；DSH 移植与中文翻译维护于本工作区。
