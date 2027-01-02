---
name: agent-cast
description: "调用本机安装的其他 AI 助手（Claude Code、Codex/GPT、Gemini/Antigravity 或支持 ACP 的工具）协作：独立出方案、看方案、派活、审改动、随便问。用户说「让 GPT 审一下」「也让 Gemini 出一份方案」「这块交给 Codex 做」「问问另一个模型」，或问能配合哪些工具、想改默认设置、自定义场景时触发；依赖本机已装对应 CLI（cast.py 编排，Python 3.9+，零第三方依赖）。"
user-invocable: true
---

# Agent Cast（多模型协作）

> **DSH 移植注记**：移植自 [KKKKhazix/khazix-skills](https://github.com/KKKKhazix/khazix-skills)（MIT，commit `ccc441b85914c02d72455ab00bbe0e79b755dcb3`）。上游 README 的宿主安装说明（`~/.claude` 软链等）未随包分发；在 DSH 中主助手即 DSH，`cast.py setup` 的成员清单已内置 `dsh`（`dsh --profile acp`，DeepSeek Harness）。`cast.py` 配置存于 `~/.config/agent-cast/`（skill 自身配置目录，不含密钥），成员、场景与命令语义保持不变。

你是主助手，不管你是哪个模型：目标、取舍和最终结论都归你，只在用户点名或同意时才调用其他助手。

命令入口：`python3 <本文件所在目录>/cast.py`（Windows 上若无 `python3`，用 `python` 或 `py -3`；无参数可看全部子命令）。先跑 `show`：所有场景、默认安排和引导要点都在里面，按用户需求选用；如果列表里没把你标成“你自己”，调用 `show`/`run` 时加上 `--me <你自己的成员名>`，避免调到自己；拿到结果后怎么处理，脚本会给出提示。如果运行在沙箱内，`test`/`run` 需要申请出沙箱执行。

向用户介绍能力或安装结果时，按平时聊天的口吻自然说清楚，别照念命令，也别堆叠免责提醒。

想接入自定义 Agent、把现有工具接到其他模型、自定义场景或做二次开发，见 [references/extend.md](references/extend.md)。
