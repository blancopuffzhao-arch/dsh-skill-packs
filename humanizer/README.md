# dsh-plugin-humanizer

文字润色技能 —— 把开源 skill [blader/humanizer](https://github.com/blader/humanizer)（约 85k ⭐，MIT License）移植为 **DeepSeek Harness（DSH）插件 bundle**。

## 来源与署名

- 上游仓库：<https://github.com/blader/humanizer>
- 移植基准：commit `772ddef05eaca885ea74a24eb3ff56c96a200a3b`（tag `v5.0.2`，2026-12-20）
- License：MIT，Copyright (c) 2025 Siqi Chen。完整文本见 [LICENSE](./LICENSE)，溯源记录见 [UPSTREAM.md](./UPSTREAM.md)。
- 内容移植策略：SKILL.md 翻译为中文为主（英文术语与全部示例原样保留），语义未改动；上游为纯指令技能，无 hooks/脚本可剥离。

## 功能

把带 AI 腔的文字改写成像作者本人写的，且不改变原意。覆盖 26 类 AI 痕迹：not-X-but-Y 对比、单行收尾、铺垫式开头、强行三段式、破折号滥用、夸大表述、销售腔、AI 高频词、加粗当装饰、聊天机器人残留等。支持重写、展示修改、仅审校、按文件编辑四种返回模式。

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后技能名 `humanizer` 出现在会话技能目录，模型可按需调用 `skill({ name: "humanizer" })`；也可由用户显式调用。

## 使用

- 直接要求「帮我把这段话去 AI 味/润色成人写的」即可触发；或显式调用技能 `humanizer`。
- 技能为纯指令，不依赖任何脚本或外部服务。
- 本地同名用户技能（rank 400/500）会优先于本 bundle 技能（rank 600）——这是 DSH 设计行为。

## 目录结构

```
humanizer/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 humanizer-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标
├── LICENSE               # 上游 MIT 全文
├── UPSTREAM.md           # 溯源记录
└── skills/humanizer/
    └── SKILL.md          # 中文翻译版（上游技能为单文件）
```
