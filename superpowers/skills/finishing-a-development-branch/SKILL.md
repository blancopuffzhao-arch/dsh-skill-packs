---
name: finishing-a-development-branch
description: "收尾开发分支（finishing-a-development-branch）：实现完成、测试全绿、需要决定如何整合工作时使用——验证测试→检测环境（普通仓库/命名分支 worktree/detached HEAD）→给出合并/PR/保留菜单→执行选择→按条件清理 worktree；未提交文件只存在于该 worktree，绝不擅自删除，永远先问用户。Use when implementation is complete, all tests pass, and you need to decide how to integrate the work."
user-invocable: true
---

# 收尾开发分支（Finishing a Development Branch）

> **DSH 移植注记**：本文档移植自 obra/superpowers（MIT，commit `522986dabe61efd8bee711a6ffe30df679cf6195`，v7.1.0）。
> 上游无脚本、无遥测或品牌回链；正文全部为 git 流程指令，命令块原样保留。正文引用的 `superpowers:using-git-worktrees` 与 `superpowers:requesting-code-review` 中，后者已随本包收录；worktree 检测逻辑自包含（不依赖上游技能）。
> 上游第 2 步对 `.superpowers/brainstorm` 目录的检查按原文保留：该目录由上游 brainstorm 可视化服务（未随本包分发）产生，本包语境下通常不存在，检查无副作用。

## 概述（Overview）

**核心原则：** 验证测试 → 检测环境 → 给出选项 → 执行选择 → 清理。

**开始时声明：** "I'm using the finishing-a-development-branch skill to complete this work."

## 从未提交的文件不是你的，不能删（Never-committed files are not yours to delete）

worktree 里从未提交过的文件（`git status --porcelain` 列出的任何东西）在别处不存在：不在任何分支上，不在 git 历史里，不可恢复。不要自己删它，任何途径都不行：不 `rm`、不 `git clean`、不 `git stash`、不 `git checkout`/`git restore`、不 `git worktree remove --force`。「清理一下」「移除 worktree」「删分支」都不覆盖这些文件。只有你的用户对这些**具体文件**的回答才作数。

如果你问了却没得到回答（问题被跳过、会话非交互、或他们没回），答案就是**保留它们**：把文件和它们的 worktree 留在原地，做完剩下的工作，结束时附上文件清单和那个问题。

## 第 1 步：验证测试（Step 1: Verify Tests）

跑项目的全量测试套件（`npm test` / `cargo test` / `pytest` / `go test ./...`）。

**如果测试失败**，报告失败并停下——菜单在绿套件之后：

```
Tests failing (<N> failures). Must fix before completing:

[Show failures]
```

**如果测试通过：** 继续第 2 步。

## 第 2 步：检测环境（Step 2: Detect Environment）

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
# Capture now, while still inside the workspace — Step 5 changes directory
# before cleanup (Step 6) needs this value
WORKTREE_PATH=$(git rev-parse --show-toplevel)
```

如果 `GIT_DIR != GIT_COMMON`，列出只存在于这个 worktree 的文件：

```bash
git status --porcelain -uall
```

如果打印出任何东西，在你的用户决定这些文件怎么办之前（见第 6 步），这个 worktree 不能清理。测试和选定的整合仍可继续。

Superpowers 自己的计划 workspace 与持久化的 brainstorm 会话会自我忽略，所以 `git status` 会省略它们，第 6 步的 `git worktree remove` 会在不拒绝的情况下删掉它们。在 worktree 顶部也检查那里有没有存活的目录：

```bash
find .superpowers/sdd .superpowers/brainstorm -mindepth 1 -maxdepth 1 -type d 2>/dev/null || true
```

每个打印出来的目录（未完成或兄弟计划的 workspace，或持久化的 `--project-dir` brainstorm 会话）与上面的 `git status` 列表一样计数，在你的用户决定之前阻止清理（见第 6 步）。

这决定显示哪个菜单、以及清理怎么做：

| 状态 | 菜单 | 清理 |
|-------|------|---------|
| `GIT_DIR == GIT_COMMON`（普通仓库） | 标准 3 选项 | 没有 worktree 要清理 |
| `GIT_DIR != GIT_COMMON`，命名分支 | 标准 3 选项 | 按来源清理（见第 6 步） |
| `GIT_DIR != GIT_COMMON`，detached HEAD | 缩减 2 选项（无合并） | 外部管理——留在原地 |

## 第 3 步：确定基准分支（Step 3: Determine Base Branch）

基准分支是这份工作从哪分出来的——通常计划、对话或分支的 upstream 里有名字。如果还不知道，问："This branch split from <your best guess> - is that correct?" 合并前确认：合并进错的基准，代价昂贵，难以撤销。

## 第 4 步：给出选项（Step 4: Present Options）

**普通仓库与命名分支 worktree —— 恰好给出这 3 个选项：**

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)

Which option?
```

**Detached HEAD —— 恰好给出这 2 个选项：**

```
Implementation complete. You're on a detached HEAD (externally managed workspace).

1. Push as new branch and create a Pull Request
2. Keep as-is (I'll handle it later)

Which option?
```

菜单按原文展示——简洁，每个选项都来自上面清单。丢弃工作只发生在你的用户明确要求时（见「如果用户要求丢弃工作」）。等他们的回答；整合决定是他们的。

## 第 5 步：执行选择（Step 5: Execute Choice）

### 选项 1：本地合并

```bash
# Get main repo root for CWD safety
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"

# Merge first — verify success before removing anything
git checkout <base-branch>
git pull
git merge <feature-branch>

# Verify tests on merged result
<test command>
```

如果合并结果测试失败：停下，把 worktree 和分支留在原地，调查——什么都没推送，合并是本地的、可恢复。

合并结果绿了之后：清理 worktree（第 6 步），然后删分支：

```bash
git branch -d <feature-branch>
```

### 选项 2：推送并建 PR

```bash
git push -u origin <feature-branch>
# From a detached HEAD, name the new branch on the remote:
# git push origin HEAD:refs/heads/<new-branch>
```

然后用平台的工具创建针对 <base-branch> 的 pull/merge request——有 CLI 用它的 CLI，或大多数平台在 push 时打印的创建 URL——遵循仓库的 PR 模板与惯例（若有），并把 URL 报告给你的用户。

如果计划执行者的最终消息列出了 deferred minors 或搁置的发现，把那些行复制进 PR 描述的 "Deferred items" 下：那是你的用户评审的地方，它活得比会话久。

保留 worktree——你的用户在 PR 反馈上迭代。

### 选项 3：保持原样

报告："Keeping branch <name>. Worktree preserved at <path>."

### 如果用户要求丢弃工作

这条路只作为对「扔掉这些工作」的明确请求的回应而存在。先确认：

```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

等那个确切的确认。确认到了：

```bash
MAIN_ROOT=$(git -C "$(git rev-parse --git-common-dir)/.." rev-parse --show-toplevel)
cd "$MAIN_ROOT"
```

然后清理 worktree（第 6 步）并强删分支：

```bash
git branch -D <feature-branch>
```

## 第 6 步：清理工作区（Step 6: Cleanup Workspace）

**对选项 1 和已确认的丢弃执行。** 选项 2 和 3 永远保留 worktree。两个调用方都已经切到主仓库根目录——worktree 移除必须在 worktree 之外运行——并使用第 2 步捕获的 `GIT_DIR`/`GIT_COMMON`/`WORKTREE_PATH` 值（在换目录之前捕获的）。

**如果 `GIT_DIR == GIT_COMMON`：** 普通仓库，没有 worktree 要清理。完成。

**如果 `WORKTREE_PATH` 在 `.worktrees/` 或 `worktrees/` 下，或在你指令声明的 worktree 目录下：** Superpowers 创建了这个 worktree——清理归我们：

只有当第 2 步的两项检查对 `"$WORKTREE_PATH"` 重跑（`git -C "$WORKTREE_PATH" status --porcelain -uall` 与
`find "$WORKTREE_PATH/.superpowers/sdd" "$WORKTREE_PATH/.superpowers/brainstorm" -mindepth 1 -maxdepth 1 -type d 2>/dev/null || true`）都打印为空时，才运行下面的块（`git worktree remove` 删除 `.superpowers/` 时不会拒绝）：

```bash
git worktree remove "$WORKTREE_PATH"
git worktree prune  # Self-healing: clean up any stale registrations
```

**如果移除被拒绝**（`contains modified or untracked files`），或第 2 步列出了文件：这个 worktree 里存着别处不存在的文件——未提交的计划、笔记或草稿。在此停下清理。把 worktree、它的文件和分支原样留在原地，然后问：

```
Merged and tested. I stopped before removing the worktree, because these
files in <path> were never committed and exist nowhere else (not in git
history):

<file list>

a. Commit them to <branch>, then I remove the worktree
b. Move them into <main repo root>, then I remove the worktree
c. Delete them permanently
d. Leave the worktree as it is

Which?
```

只按他们选的选项行动。没回答就是 (d)，worktree 留着。永远不要替他们选 (c) 删除，永远不要把已删除的文件描述成可恢复。

`.superpowers/` 下的目录是本地草稿和 mockup，不是分支提交——把它们移进 `<main repo root>`、删除它们、或让 worktree 保持原样；永远不要提交或强加（`git add -f`）它们。第 2 步两项检查都打印为空后，移除 worktree。

**否则：** 宿主环境拥有这个工作区——留在原地。如果你的平台提供 workspace 退出工具，用它。

## 速查（Quick Reference）

| 选项 | 合并 | 推送 | 保留 Worktree | 清理分支 |
|--------|-------|------|---------------|----------------|
| 1. Merge locally | yes | - | - | yes |
| 2. Create PR | - | yes | yes | - |
| 3. Keep as-is | - | - | yes | - |
| Discard (explicit request only) | - | - | - | yes (force) |

## 常见合理化（Common Rationalizations）

| 借口 | 现实 |
|--------|---------|
| 「这个会话早些时候测试通过过」 | 在你即将整合的这棵树上跑套件。绿跑只证明它跑过的那棵树。 |
| 「他们显然想合并」 | 整合是用户的决定。展示菜单并等待。 |
| 「他们似乎做完这个功能了——我提议丢弃它」 | 菜单按原文是完整的。丢弃只发生在用户明明白白要求时。 |
| 「『行，弄掉它』就算确认」 | 只有输入的词 `discard` 才授权删除。 |
| 「PR 已经建了，worktree 现在是垃圾」 | PR 反馈在那个 worktree 里修。它留到工作落地。 |
| 「另一个 worktree 看着过期了——我也清理它」 | 只清理 `.worktrees/` 或 `worktrees/` 下的、或你指令声明的 worktree 目录下的。其余归宿主。 |
| 「移除被拒——`--force` 只是把清理做完」 | 拒绝意味着文件只存在于那个 worktree。`--force` 会永久销毁它们。展示给用户并询问。 |
| 「我先删掉未跟踪文件，移除就不用 `--force` 了」 | 和 `--force` 同样的损失。`rm`、`git clean`、`git stash` 在这里都是删除。展示清单并询问。 |
| 「他们说了清理，所以这些文件也覆盖了」 | 他们要清理一个 worktree。他们还没见过这些文件。问文件的事。 |
| 「我问了，问题被跳过，所以我用我的判断」 | 被跳过的问题不是同意。保留文件，留下 worktree，在最终消息里问。 |
| 「它们只是草稿笔记」 | 你不知道它们值多少。只有用户知道。 |
| 「能从 git 历史恢复」 | 从未提交的文件不在 git 历史里。删了就没了。 |
| 「合并结果的失败大概是 flaky」 | 合并结果失败停下一切。调查期间分支和 worktree 原地不动。 |
| 「基准分支显然是 main」 | 确认分叉点或询问。合并进错的基准代价昂贵。 |
| 「推送被拒——force-push 能解决」 | 推送被拒意味着远端动了。调查；只在用户明确要求时 force-push。 |
