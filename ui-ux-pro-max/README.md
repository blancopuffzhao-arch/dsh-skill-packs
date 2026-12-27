# dsh-plugin-ui-ux-pro-max

UI/UX 设计智能技能 —— 把开源 skill [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)（约 174k ⭐，MIT License）移植为 **DeepSeek Harness（DSH）插件 bundle**。

## 来源与署名

- 上游仓库：<https://github.com/nextlevelbuilder/ui-ux-pro-max-skill>
- 移植基准：commit `6232af2d96dd32274d7fbbac67c3ae3f3fffc71d`（2026-12-27 08:07:35 +0100，默认分支；无 release tag，skill.json 版本 v2.15.0）
- License：MIT，Copyright (c) 2024 Next Level Builder。完整文本见 [LICENSE](./LICENSE)，溯源记录见 [UPSTREAM.md](./UPSTREAM.md)。
- 内容移植策略：SKILL.md 翻译为中文为主（英文术语、规则表、代码块、命令原样保留），语义未改动；`references/`（pro-rules.md、quick-reference.md）、`data/`（40 个 CSV/JSON 数据文件：17 个顶层 + 23 个 stacks）与 `scripts/`（6 个运行时 Python 脚本）原样保留；上游 `scripts/tests/`（QA 测试）、`cli/`（安装器）与仓库其余部分未随包分发。

## 功能

让 UI/UX 设计决策建立在可检索的本地数据上，而不是模型默认值：

- **80 种风格**（51 种可用）、**194 套产品配色**与推理档案、**74 组字体搭配**、**141 条 UX 准则**、**105 个精选图标**、**20 个 GSAP 预设**、**25 种图表类型**、**23 个技术栈**
- 10 级优先规则表（无障碍 CRITICAL → 图表 LOW），141 条准则全文按需从 `references/quick-reference.md` 加载
- 流程：需求分析 → `--design-system` 生成设计系统（可 `--persist` 到项目 + Master/Overrides 模式）→ `--domain` 细化搜索 → `--stack` 技术栈实现指引；支持 `--tokens dtcg|css` 导出设计令牌、`--preview` 渲染静态预览页、`--variance/--motion/--density` 三个设计旋钮、`--rtl` RTL 检索
- App UI 交付前检查：`references/pro-rules.md` 的权威 Pre-Delivery Checklist

随包分发（`skills/ui-ux-pro-max/`）：

- `SKILL.md`（中文翻译版，245 行；规则表/代码块原样）
- `references/`：pro-rules.md、quick-reference.md（原样，英文规则全文）
- `data/`：40 个 CSV/JSON 检索数据（styles/colors/typography/ux-guidelines/icons/charts/landing/motion/products/ui-reasoning/react-performance/app-interface 等 17 个顶层文件 + 23 个 stacks/*.csv + 数据溯源/字体许可记录）
- `scripts/`：6 个上游运行时脚本（search.py、core.py、design_system.py、preview.py、reasoning_contract.py、validate_data.py，原样）

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后技能名 `ui-ux-pro-max` 出现在会话技能目录，模型可按需调用 `skill({ name: "ui-ux-pro-max" })`；也可由用户显式调用。

## 使用

- 设计/构建/评审/修复界面时触发：设计新页面、UI 组件、设计系统、配色、排版、无障碍、动效、图表、落地页等。
- 技能基目录由 `<skill_resources>` 告知模型；脚本以 `python <skill-dir>/scripts/search.py ...` 运行，需 Python 3.x（`python`/`python3`/`py -3` 均可，零第三方依赖）。
- `--persist` 需要 `--output-dir` 指向项目根目录，写入 `design-system/<slug>/MASTER.md` 与 `pages/`；`--force` 覆盖已有文件前必须先读取并取得用户授权。
- 搜索 0 结果时不捏造：重试一次 → 回退内置默认值并明示来源。
- rank 600 = 内置技能等级：用户本地同名 skill（rank 400/500）优先于本 bundle，这是设计行为。

## 目录结构

```
ui-ux-pro-max/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 ui-ux-pro-max-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标
├── LICENSE               # 上游 MIT 全文
├── UPSTREAM.md           # 溯源记录
└── skills/ui-ux-pro-max/
    ├── SKILL.md          # 中文翻译版
    ├── references/       # 2 个参考文档（原样）
    ├── data/             # 41 个检索数据文件（原样）
    └── scripts/          # 6 个运行时脚本（原样）
```
