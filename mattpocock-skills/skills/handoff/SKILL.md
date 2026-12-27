---
name: handoff
description: "把当前会话压缩成一份交接文档（handoff），让一个新会话的智能体接着干：开头写日期时间并声明「此后状态可能已变、行动前先核对」；含 suggested skills 建议清单；引用既有产物（spec/计划/ADR/issue/commit/diff）而不复制；脱敏敏感信息；保存到系统临时目录（$TMPDIR 或 /tmp，Windows 为 %TEMP%）而非工作区。当用户要交接、换会话或让另一个智能体继续工作时使用。Compact the current conversation into a handoff document for another agent to pick up."
user-invocable: true
---

# 会话交接（Handoff）

> **DSH 移植注记：** 本技能随 `dsh-plugin-mattpocock-skills` 插件分发，移植自 mattpocock/skills（MIT License，commit `c00d7366`）。上游本技能仅用户可调用（`disable-model-invocation: true`）并带 `argument-hint`（「下一会话用来干什么？」）；DSH 只有一条统一的技能调用路径（skill 工具）、没有斜杠命令面，故本包将其剥离并注册为模型+用户均可调用（详见 `UPSTREAM.md`）；用户调用本技能时可直接附一句「下一会话的用途」替代 argument-hint。上游的 `agents/openai.yaml`（Codex 宿主元数据）未随包分发。

写一份交接文档，总结当前对话，让一个新智能体可以接着干。保存到用户操作系统的临时目录（`$TMPDIR`，否则 `/tmp`；Windows 为 `%TEMP%`），**不要**存进当前工作区。

文档开头写你撰写它的日期和时间，并告诉下一个智能体：每条论断在写时都是真的，但之后可能已经变了——行动前先核对任何状态（分支、PR、issue）。

在文档里加一节「suggested skills」，列出下一个智能体应该用 skill 工具调用哪些技能。

不要复制其他产物（spec、计划、ADR、issue、commit、diff）已经捕获的内容。用路径或 URL 引用它们。

脱敏任何敏感信息，如 API key、密码或个人身份信息（PII）。

如果用户附带了参数，把它们当作「下一会话将聚焦什么」的描述，据此裁剪文档。
