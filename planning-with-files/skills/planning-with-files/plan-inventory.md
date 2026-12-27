# 智能体可读的计划盘点（Agent-readable plan inventory）

智能体在恢复、复核或交接任务前需要找到已保存的计划文件时使用本文档。它是可选的；普通的技能激活与规划不会运行盘点。

从你想检查的项目里运行，使用已安装的技能目录：

```sh
sh "<skill-dir>/scripts/set-active-plan.sh" --list --json
sh "<skill-dir>/scripts/set-active-plan.sh" --list --json --limit 10 --offset 0
```

```powershell
& "<skill-dir>/scripts/set-active-plan.ps1" -List -Json
& "<skill-dir>/scripts/set-active-plan.ps1" -List -Json -Limit 10 -Offset 0
```

Shell 辅助脚本要求 `--list` 在最前面，例如 `--list --json`、`--list --archived`、`--list --json --archived`。

既有的 `--list` / `-List` 输出继续供人阅读。两种格式都检查当前目录。`PWF_PLAN_ROOT` 不会重定向盘点。使用返回路径前先读 `scope.project_root`。要检查另一个项目，先有意切换到那个已验证的项目目录。

## Schema 版本 1

Shell 命令向 stdout 写一行带 LF 终止符的 UTF-8 JSON。若从另一个进程以字面 `-File` 参数启动（`pwsh -File` 或 `powershell -File`），PowerShell 脚本同样写一行带 LF 终止符的 UTF-8。其他所有调用形式——包括会话内使用、`-Command "& ... -List -Json"`、`-f` 与位置脚本路径——把同一份 JSON 交给管道，其中每个非 ASCII 字符转义为 `\uXXXX`，因此文本是纯 ASCII，在任何控制台代码页下解码一致；行终止符则随宿主。在 PowerShell 会话内，`& "<skill-dir>/scripts/set-active-plan.ps1" -List -Json | ConvertFrom-Json` 返回带真实字符的解析对象。不需要模型、服务或额外运行时。无效参数会失败，且不会选择或改变任何计划。

| 字段 | 含义 |
|---|---|
| `schema_version` | `1`；与技能发布版本无关 |
| `scope` | 被检查的绝对 `project_root`，带 `source: "cwd"` |
| `candidates` | 存在时根三件套在前，然后是按 ASCII 排序的命名计划（仅 `--archived` 时含归档计划） |
| `shared_default` | `.active_plan` 的 ID 及 `present`、`missing`、`dangling`、`invalid` 或 `excluded` 状态 |
| `selection` | 解析器可见的进程选择；不是原生会话绑定 |
| `host_session` | `null`；该辅助脚本无法建立宿主的会话状态 |
| `archived_count` | `.planning/.archive/` 下已归档计划的整数计数；目录缺失、是链接或在项目之外时为 `0` |
| `limits` | 请求的 `limit`/`offset`、`returned`、`truncated`、`next_offset` 与 `skipped` 计数 |
| `warnings` | 元数据不完整的原因；把盘点视为完整前先检查这些 |

每个候选包含 `kind`（`root`、`named` 或 `archived`）、`plan_id`（root 为 `null`）、`ownership: "unknown"`、`files` 与 `phases`。每个文件条目有绝对 `path`、`status`（`readable`、`missing`、`unreadable` 或 `excluded`）与 `modified_at`（Unix 秒，或 `null`）。盘点不打印文件正文、不用 LLM 生成总结、也不判断文件是否过时。

`archived_count` 统计 `.planning/.archive/` 下满足以下条件的直接子目录：有合法计划 ID、不是链接、且含常规文件 `task_plan.md`。`--list --json --archived`（PowerShell：`-List -Json -Archived`）列出这些计划，而不是根与命名计划。信封、schema 版本、分页、limits、warnings 与 `archived_count` 不变，没有根候选，每个候选带 `kind: "archived"`、其 `plan_id`，文件路径在 `<project_root>/.planning/.archive/<id>/` 下。

`phases` 包含 `total`、`complete`、`in_progress`、`pending` 与 `status`：`parsed`、`empty`、`malformed`、`unavailable` 或 `too_large`。计数沿用既有原生阶段约定，忽略代码围栏中的示例。结构为空或畸形不等于完成。每个计划的阶段读取上限 256 KiB；更大的文件保留文件元数据，不提供阶段总结。

`selection.status` 可以是 `selected`、`legacy_root`、`none`、`ambiguous`、`rejected`、`outside_scope` 或 `unknown`。无效的显式 pin 绝不会变成另一个计划。指向其他项目的 pin 在当前目录盘点之外。缺少同级解析器的部分安装把 selection 报告为 unknown。指针元数据过大或规划根被排除时，selection 也是 unknown（指向该被排除根的显式计划 pin 会被拒绝）。`selected` 状态可能指向一个没有 `task_plan.md` 的 `PLAN_ID` 目录，所以 `selection.plan_id` 不保证出现在 `candidates` 中。共享默认值不能被当作当前会话分配的任务。

默认输出最多 20 个候选，stdout 上限 16 KiB。`limit` 接受 1 到 100；`offset` 接受 0 到 999999。若 `truncated` 为 true，请求 `next_offset` 继续。过大放不下的条目会被显式跳过，而不是产出坏 JSON。分页反映每次调用时的文件系统，并发变更可能改变页边界。`next_offset` 只对返回它的运行时有效：shell 与 PowerShell 路径因字节预算与路径转义不同，页尾条目可能不同。只枚举 `.planning/`（或带 `--archived` 时的 `.planning/.archive/`）下的直接计划目录；不递归扫描项目、磁盘、worktree 或智能体会话存储。链接与不安全路径被排除。

## 工作者交接（Worker handoff）

父进程可以用这些路径向工作者发送紧凑的任务分配：

```text
Project: <scope.project_root>
Assigned plan: <explicit selected plan ID>
Planning files: <the three files.*.path values>
Write scope: <worker-owned files or ledger>
Plan owner: <orchestrator>
```

分配工作前先解决被拒绝或歧义的选择。盘点不绑定宿主、不初始化计划、不编辑指针、不验证（attest）、不归档也不删除任何东西。共享总结保持既有的单一负责人规则。文件新旧、报告中的完成状态与候选发现都不授权清理。

## 归档与恢复（Archive and restore）

没有 `PLAN_ID` 时，两个及以上命名计划会让选择歧义，钩子不注入任何内容。智能体无法为钩子进程设置 `PLAN_ID`，但它可以把完成的计划移出 `.planning/`，直到只剩一个，从而恢复自动选择。归档是整理工作区，不是释放磁盘空间。只归档用户批准的计划。

```sh
sh "<skill-dir>/scripts/set-active-plan.sh" --archive <id>
sh "<skill-dir>/scripts/set-active-plan.sh" --archive <id> --yes
sh "<skill-dir>/scripts/set-active-plan.sh" --list --archived
sh "<skill-dir>/scripts/set-active-plan.sh" --restore <id> --yes
```

```powershell
& "<skill-dir>/scripts/set-active-plan.ps1" -Archive <id>
& "<skill-dir>/scripts/set-active-plan.ps1" -Archive <id> -Yes
& "<skill-dir>/scripts/set-active-plan.ps1" -List -Archived
& "<skill-dir>/scripts/set-active-plan.ps1" -Restore <id> -Yes
```

两个命令都只作用于当前目录的 `.planning/`，忽略 `PWF_PLAN_ROOT`。不带 `--yes`（`-Yes`）时，归档与恢复只打印预览、不做任何改变。归档预览显示阶段计数、来源与目标路径、阶段未全部完成时的提示，以及共享默认值（`.active_plan`）是否会被清除。带 `--yes` 时，归档通过一次 rename 把 `.planning/<id>/` 移到 `.planning/.archive/<id>/`，需要时创建 `.planning/.archive/`；若 rename 随后失败，本次调用创建的仍然为空的 `.planning/.archive/` 会被移除。计划目录内的验证、模式与其他文件随之一并移动。若 `.planning/.active_plan` 指向被归档计划的目录（按解析器的读法：去掉 BOM 与空白），指针文件被删除，输出会说明。恢复把目录移回，绝不触碰 `.active_plan`。普通 `--list` 在页脚指向归档功能，存在归档计划时给出数量。

ID 必须与目录名完全一致，包括大小写：在大小写不敏感的文件系统上，`ALPHA` 不会归档 `alpha`；在 Windows 上，`alpha.` 不会归档 `alpha`。`PLAN_ID` 守卫比较的是目录，所以拼成 `ALPHA` 的 pin 仍保护解析器会选中的 `alpha`。

以下情况两个命令都会在重命名计划前拒绝移动（exit 1）：

- ID 不匹配 `^[A-Za-z0-9_][A-Za-z0-9._-]*$`，或参数不构成上述任一命令；
- `.planning/`、`.planning/.archive/` 或源目录是链接、junction 或在项目之外；
- 源目录缺失、未以完全相同的名字列出、或没有常规文件 `task_plan.md`；
- 目标以任何形式存在，包括悬空链接；
- 当前环境中的 `PLAN_ID` 指向正被归档的目录；
- （shell）源与目标在不同文件系统上，或无法判断。

完成的操作 exit 0。若 rename 成功但辅助脚本无法确认结果位置或未完成指针清理，exit 2，并报告两个路径与指针状态。shell 在 rename 期间被中断且结果不确定时也返回 2。重试前检查两个路径、计划文件与 `.planning/.active_plan`。不要自动重试，也不要把目录移回压到别人的工作上。

Shell 与 PowerShell 选择器使用 `.planning/.active_plan.lock` 协调指针更新。它们保留新的选择。若锁在中断后残留，先确认所有选择器、移动与命名初始化器都已停止。把过期锁移到一旁之前，检查两个路径与指针。绝不只因为锁旧就删除。

若 PowerShell 创建了计划但无法确认激活，同样返回 2。创建第二个计划前检查报告的位置。验证计划前先与负责人复核。

辅助脚本只在批准后移动命名计划。它们绝不自动归档、覆盖计划或跨卷复制。旧式根 `task_plan.md` 留在原地。

辅助脚本无法证明没有会话仍在使用某个计划。它看不到 Hermes profile 绑定或另一个会话进程里设置的 `PLAN_ID`。pin 到已归档 ID 的会话解析为空，绝不会落到另一个计划；恢复计划或更改 pin。
