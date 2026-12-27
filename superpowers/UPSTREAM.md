# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/obra/superpowers
- 移植基准：commit `522986dabe61efd8bee711a6ffe30df679cf6195`，tag `v7.1.0`，提交时间 2026-12-11 16:00:15 -0800（默认分支，提交说明 `Release v7.1.0: fewer brainstorming questions, quicker small fixes, safer worktree cleanup (#2792)`）
- License：MIT，Copyright (c) 2025 Jesse Vincent（全文见本包 `LICENSE`）
- 上游规模：15 个技能（`skills/` 下每技能一个目录，SKILL.md + 部分 references/scripts/），另有仓库级 `AGENTS.md`、`GEMINI.md`（多宿主入口）、`hooks/`、`index.js`、`package.json`（Claude Code 插件清单）、`docs/`、`tests/`、`RELEASE-NOTES.md`、`gemini-extension.json`

## 收录取舍（Subset selection）

本包为 B 型技能集移植，采用**精选子集**策略：沿上游方法论主线「brainstorm → plan → execute → TDD → review → verify → finish」收录 7 个技能。

| 收录 | 上游目录 | 理由 |
|---|---|---|
| `brainstorming` | brainstorming | 方法论主线起点：动手前弄清需求与设计，附 `builder-check-prompt.md`（纯提示词） |
| `writing-plans` | writing-plans | 计划编写主线：任务级实现计划 + 自审清单，纯指令 |
| `executing-plans` | executing-plans | 计划执行主线（内联模式）：brief/ledger/TDD 门禁 + 整分支评审；上游依赖的 SDD workspace 脚本（`sdd-repo`、`sdd-workspace`、`task-brief`、`review-package`）随包并入本技能 `scripts/` |
| `test-driven-development` | test-driven-development | 执行纪律的锚（executing-plans 的 REQUIRED SUB-SKILL），附英文 `writing-good-tests.md` |
| `requesting-code-review` | requesting-code-review | 评审主线，附英文 `code-reviewer.md` 评审提示词模板 |
| `verification-before-completion` | verification-before-completion | 上游签名纪律技能（executing-plans 的 REQUIRED SUB-SKILL），纯指令 |
| `finishing-a-development-branch` | finishing-a-development-branch | 收尾主线：验证 → 检测 → 合并/PR/保留菜单 → 清理，纯 git 指令 |

未收录：

| 排除项 | 理由 |
|---|---|
| `using-superpowers` | 宿主元技能：路由表 + 按 harness 平台的参考说明（references/），绑定 Claude Code/Codex 宿主机制，随 DSH 分发无意义 |
| `diagnosing-superpowers` | 宿主自诊断技能（prompts/references/templates 面向上游自身问题排查），属仓库维护件 |
| `subagent-driven-development` | 每任务全新实现者+全新评审者的派发流程，重度依赖宿主子代理机制与 SDD 工作流；为控制规模未收录。其与 executing-plans 共享格式的 4 个 workspace 脚本作为 executing-plans 的工具支撑随包分发（见「移植加工记录」） |
| `dispatching-parallel-agents` | Claude Code 并行子代理派发宿主机制（/dispatch），DSH 无对应命令面 |
| `using-git-worktrees` | git worktree 隔离工作流，可选手段；executing-plans 自带 `git switch -c` 兜底路径，故未收录 |
| `systematic-debugging` | 通用调试方法论，为控制精选规模（5-7 个）未收录；executing-plans 正文对其的交叉引用按原文保留并加注 |
| `receiving-code-review` | 评审反馈处理纪律，与 requesting-code-review 互补但非主线必需，为控制规模未收录 |
| `writing-skills` | 元技能（写技能的技能），含 `render-graphs.js` 与 Anthropic 最佳实践参考，受众是技能作者而非日常开发 |
| brainstorming `scripts/`（server.cjs/start-server.sh/stop-server.sh/helper.js/frame-template.html）与 `visual-companion.md` | **剔除记录（logo 回链 + 本地服务）**：`server.cjs` 内含品牌图片回链 `https://primeradiant.com/brand/superpowers-visual-brainstorming-logo.png` 与 `https://github.com/obra/superpowers` 品牌链接，且整套是实现 Claude Code 可视化画布 mockup 的本地 HTTP/WebSocket 服务器；任务要求剔除含 logo 回链的内容。SKILL.md 中「Visual Companion」一节与两处 offer 段落已删除，替换为「文字草图」指引并加移植注记 |
| 仓库级 `AGENTS.md`、`GEMINI.md`、`hooks/`、`index.js`、`package.json`、`docs/`、`tests/`、`RELEASE-NOTES.md`、`gemini-extension.json`、`assets/`、`scripts/` | 多宿主适配与仓库维护件，非技能语义，未随包分发 |

## 移植加工记录

| 项目 | 处理 |
|---|---|
| 各 `SKILL.md` frontmatter | 精简为 name/description/user-invocable；description 改写为中文单行 ≤500 字符（含触发场景与英文对照），name 与目录名一致（kebab-case） |
| 各 `SKILL.md` 正文 | 中文为主翻译 + 保留英文术语；代码块（bash/dot/markdown 模板）、git 命令、状态标记（`RED`/`GREEN`/`REFACTOR`、`Ruling:`、`Expected:`、`Task <N>: complete` 等）、`<HARD-GATE>`/`<Good>`/`<Bad>` 模板块、用户可见菜单与提问模板**原样保留**；标题带英文原名对照；顶部增加「DSH 移植注记」（上游 commit、未收录关联技能、上游宿主机制在 DSH 的对应处理） |
| `brainstorming` 正文 | 删除「Visual Companion」整节与两处 offer 段落（logo 回链服务，见收录取舍表）；`superpowers:writing-plans` 交叉引用保留并注明已收录 |
| `executing-plans` 正文 | 上游 `../subagent-driven-development/scripts/X` 的引用改指 `scripts/X`（SDD 脚本并入本技能目录）；`../using-superpowers/references/` 一处失效括号引用删除并加注；`superpowers:using-git-worktrees`/`systematic-debugging`/`subagent-driven-development` 交叉引用按原文保留并加注 |
| `executing-plans/scripts/` 共 6 个 | `task-start`、`task-done` 为本技能原有；`sdd-repo`、`sdd-workspace`、`task-brief`、`review-package` 取自上游 `subagent-driven-development/scripts/`（两技能共享同一 workspace 格式，executing-plans 依赖它们）。唯一改动：`task-start`/`task-done` 中 `sdd=$(cd "$(dirname "$0")/../../subagent-driven-development/scripts" && pwd)` 改为 `sdd=$(cd "$(dirname "$0")" && pwd)`（脚本随包位置调整）；其余**逐字节原样**，保留可执行位 |
| `test-driven-development/writing-good-tests.md`、`requesting-code-review/code-reviewer.md`、`brainstorming/builder-check-prompt.md` | **原样复制**（英文原文，保真） |
| Claude/Codex 专有引用 | 所选 7 个技能正文无 hooks/斜杠命令/宿主安装脚本；仅「dispatch a subagent」类表述，按原文翻译保留并在移植注记说明 DSH 对应做法（会话子代理委托工具 subagent/subagent_fork；无子代理工具时上游自带自审回退路径） |

## 安全审查结论（随包内容）

对 7 个技能目录全部随包文件做静态扫描（exec/网络/凭据/写 `~/.claude` `~/.codex` 宿主目录/遥测上报）：

| 项目 | 命中 | 结论 |
|---|---|---|
| 脚本类文件 | `executing-plans/scripts/` 6 个 bash 脚本 | 纯本地：git（rev-parse/log/diff）、mkdir/ln/rm/sed/awk/grep 等文件操作；**无** curl/wget/网络请求、无 eval、无凭据或密钥读取、无任何宿主配置目录写入、无遥测 |
| `writing-good-tests.md` / `code-reviewer.md` / `builder-check-prompt.md` | 无 | 纯 Markdown 指令与提示词模板；`code-reviewer.md` 的 `git worktree add /tmp/review-[SHA]` 为评审用临时检出指引（本地），无网络 |
| 各 `SKILL.md` | 无 | 无下载/上传指令、无凭据读取、无宿主目录写入 |
| `exec`/`eval` 远端执行 | 无 | 未发现 |
| 凭据/密钥读取 | 无 | 未发现（`#!/usr/bin/env bash` shebang 为唯一 env 字样） |
| 写 `~/.claude`/`~/.codex` 等宿主目录 | 无 | 未发现 |
| 遥测上传 | 无 | 未发现 |
| logo/品牌回链 | 上游 `brainstorming/scripts/server.cjs`（品牌图片 URL + 仓库链接） | **该文件及其所属 Visual Companion 整组未随包分发**，SKILL.md 相关段落已删除；随包内容无品牌回链 |

结论：全部随包内容为中文指令、英文参考文件与纯本地 bash 脚本，无网络、无 exec、无凭据读取、无宿主目录写入、无遥测，可安全分发。上游仓库整体另注：`hooks/`（Claude Code 宿主 hooks）、`scripts/`（发布/维护工具）、`tests/`（仓库测试）未随包分发，亦未深入审查其行为。

## 上游演进提示

上游迭代活跃（v7.1.0 于 2026-12-11 发布），按 tag 发布。本 bundle 采用 B 型「技能目录注入」路径（skillProvider）。如后续需要补充技能（如 `systematic-debugging`、`receiving-code-review`、`subagent-driven-development` 的完整每任务派发流程），可按本模板同一流程增量移植；上游若调整被收录技能正文或 `executing-plans` 依赖的 SDD 脚本接口（task-brief/review-package/sdd-workspace 的命令行约定），需同步核对本包内脚本与正文引用。
