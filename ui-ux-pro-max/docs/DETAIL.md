# UI/UX Pro Max（UI/UX 设计智能技能）

> DSH 插件 `dsh-plugin-ui-ux-pro-max` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能（skill）**，移植自开源项目 [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)（MIT License，commit `6232af2`，技能版本 v2.15.0）。

核心能力：把 UI/UX 设计智能做成**可检索的本地数据**——80 种风格（51 种可用）、194 套产品配色与推理档案、74 组字体搭配、141 条 UX 准则、105 个精选图标、20 个 GSAP 预设、25 种图表类型、23 个技术栈。随包 Python 脚本（零依赖）提供设计系统生成（`--design-system`）、领域搜索（`--domain`）、技术栈指引（`--stack`）、设计令牌导出（`--tokens`）与 HTML 预览（`--preview`）。

A searchable local design-intelligence skill: styles, product palettes, font pairings, UX guidelines, icons, GSAP presets, chart types, and stack guidance across 23 stacks, driven by bundled zero-dependency Python scripts.

## 适用场景 / When to use

- 设计新页面/新项目：生成产品级视觉方向（设计系统 + 令牌 + 预览）
- 评审或修复既有界面：无障碍、交互、响应式、排版、色彩、表单、导航、图表
- 各技术栈 UI 实现问题：react / nextjs / vue / svelte / astro / nuxtjs / nuxt-ui / angular / laravel / swiftui / react-native / flutter / jetpack-compose / html-tailwind / shadcn / threejs / javafx / wpf / winui / avalonia / uno / uwp
- 触发词：UI 设计、UX、设计系统、配色、字体搭配、无障碍、落地页、图标、动效

## 用法 / Usage

1. 安装后技能名 `ui-ux-pro-max` 出现在会话技能目录中，模型可按需调用 `skill({ name: "ui-ux-pro-max" })`，用户也可显式调用。
2. 技能基目录由 `<skill_resources>` 告知模型；脚本以 `python <skill-dir>/scripts/search.py ...` 运行（Python 3.x，`python`/`python3`/`py -3` 均可，无第三方依赖）。
3. 典型命令：
   - `python scripts/search.py "<query>" --design-system -p "Project Name"` —— 生成设计系统
   - `python scripts/search.py "<query>" --domain <domain>` —— 领域搜索
   - `python scripts/search.py "<query>" --stack <stack>` —— 技术栈指引
   - `--persist --output-dir "<project-root>"` 把设计系统写入项目；`--preview` 渲染静态预览页

## 限制 / Limitations

- DSH 无 Claude Code hooks/斜杠命令机制；上游 SKILL.md 本就不依赖 hooks，搜索通过 shell 脚本完成，行为与上游一致。
- 上游 `scripts/tests/`（QA 测试）与 `cli/`（安装器）、`gallery/`、`stack/` 等未随包分发。
- `--preview` 生成的预览页在浏览器中打开时加载 Google Fonts 在线字体（离线时字体回退）；脚本本身不做任何网络请求。
- 搜索结果应视为建议而非指令；不回传任何遥测。

## 来源 / Provenance

- 上游：<https://github.com/nextlevelbuilder/ui-ux-pro-max-skill>（MIT，Copyright (c) 2024 Next Level Builder）
- 移植基准：commit `6232af2d96dd32274d7fbbac67c3ae3f3fffc71d`（2026-12-27）
- 溯源与安全审查记录见 [UPSTREAM.md](../UPSTREAM.md)。
