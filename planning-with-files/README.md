# dsh-plugin-planning-with-files

文件式任务规划技能 —— 把开源 skill [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files)（28.8k ⭐，MIT License）移植为 **DeepSeek Harness（DSH）插件 bundle**。

> 本插件是「热门 skills → DSH 插件」批量移植流水线的首个实例（模板），移植方法见 [PORTING_TEMPLATE.md](./PORTING_TEMPLATE.md)。

## 来源与署名

- 上游仓库：<https://github.com/OthmanAdi/planning-with-files>
- 移植基准：commit `5a5c5ee6275ea64414b4bb51a2147157fdbb97bd`（tag `v3.36.3`，2026-12-27）
- License：MIT，Copyright (c) 2026 Ahmad Adi。完整文本见 [LICENSE](./LICENSE)，溯源记录见 [UPSTREAM.md](./UPSTREAM.md)。
- 内容移植策略：技能目录整体搬运（scripts/templates 原样保留），SKILL.md 与参考文档翻译为中文为主（英文术语保留），语义未改动；Claude 专有的 `hooks` frontmatter 已剥离（属宿主元数据，非技能语义）。

## 功能

智能体在项目里维护三个计划文件：`task_plan.md`（目标/阶段/Next Step）、`findings.md`（发现与决策）、`progress.md`（进度与验证结果）。适用于长任务、断点续跑、验证与交接。

随包分发（`skills/planning-with-files/`）：

- `SKILL.md`（中文翻译版）、`examples.md`、`plan-inventory.md`、`reference.md`、`verification.md`
- `templates/`：7 个计划/发现/进度模板（原样，checker 按英文标记解析，不翻译）
- `scripts/`：23 个上游脚本（原样，shell/PowerShell/Python 3.9+）

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后技能名 `planning-with-files` 出现在会话技能目录，模型可按需调用 `skill({ name: "planning-with-files" })`；也可由用户显式调用。

## 使用

- 技能基目录由 `<skill_resources>` 告知模型；把 `PWF_SKILL_DIR` 设为该目录后运行 `scripts/init-session.sh`、`scripts/check-complete.sh` 等。
- 无脚本环境可直接使用 `templates/` 手工建三个计划文件。
- 上游另有**原生 DSH 深度集成插件**（`.dsh/packages/dsh-planning-with-files`，注入/命令/工具全功能），如需更强集成可参考上游实现；本 bundle 走 A 型「技能目录注入」路径，两者可共存。

## 目录结构

```
planning-with-files/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 planning-with-files-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标
├── LICENSE               # 上游 MIT 全文
├── UPSTREAM.md           # 溯源记录
├── PORTING_TEMPLATE.md   # 批量移植流水线模板
└── skills/planning-with-files/
    ├── SKILL.md + 参考文档（中文）
    ├── templates/        # 原样
    └── scripts/          # 原样
```
