# Planning with Files（文件式任务规划）

> DSH 插件 `dsh-plugin-planning-with-files` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能（skill）**，移植自开源项目 [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files)（MIT License，commit `5a5c5ee`，tag `v3.36.3`）。

核心方法论：把上下文当作易失内存、把文件系统当作持久磁盘——智能体在项目里维护三个计划文件：

- `task_plan.md` —— 目标、阶段（`### Phase N`）、当前 `## Next Step`；
- `findings.md` —— 发现、决策、调研笔记；
- `progress.md` —— 时间线进度、验证结果、待办下一步。

配套上游脚本（`scripts/`：初始化、格式校验、计划盘点、验证 attestation、门禁等）与模板（`templates/`）原样随包分发。

A skill for persistent, file-based planning of multi-step agent work. The agent keeps `task_plan.md`, `findings.md`, and `progress.md` on disk, re-reads the plan before major decisions, and hands off through the files. Upstream scripts and templates ship verbatim.

## 适用场景 / When to use

- 长任务、研究、多阶段实现（>5 次工具调用）
- 需要断点续跑 / 上下文压缩后恢复的任务
- 需要验证（verify-plan.py）、交接（handoff）、多智能体协作（worker ledger）的工作
- 触发词：任务规划、制定计划、进度跟踪、断点续跑、帮我规划、拆解项目

Long-running or multi-phase tasks, resuming after compaction, verification and handoffs.

## 用法 / Usage

1. 安装后技能名 `planning-with-files` 会出现在会话技能目录中，模型可按需调用 `skill({ name: "planning-with-files" })`。
2. 技能正文指示把 `PWF_SKILL_DIR` 设为技能基目录（`<skill_resources>` 中给出），然后运行 `scripts/init-session.sh` 等辅助脚本。
3. 也可直接使用 `templates/` 中的三个模板手写计划文件。

## 限制 / Limitations

- DSH 无生命周期钩子：计划上下文不会自动注入，需按技能要求在关键节点主动读取计划文件。
- 上游 SKILL.md 中 Claude 专有的 `hooks` 元数据在移植时移除（不影响方法论正文）；宿主相关命令（如 `/planning-with-files:plan`）仅在 Claude Code 等宿主可用。
- 脚本执行需具备 shell / Python 3.9+ 环境；三个计划文件本身不依赖脚本。

## 署名 / Attribution

Copyright (c) 2026 Ahmad Adi，MIT License。完整许可文本见插件包内 `LICENSE` 与 `UPSTREAM.md`。
