# 营销技能集（Marketing Skills）

> DSH 插件 `dsh-plugin-marketingskills` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能集（skill bundle）**，移植自开源项目 [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)（MIT License，commit `52e78c7`，tag `v2.14.65`）。上游仓库含 48 个营销技能；本插件**精选 6 个变现相关性最强的技能**：

| 技能名 | 中文 | 用途 |
|---|---|---|
| `cro` | 转化率优化 | 页面/表单为什么不转化、先改什么；附表单/实验/界面精简三份参考与词数统计脚本 |
| `copywriting` | 转化文案 | 页面文案撰写与改写：先诊断再动手、主张可举证、杜绝 AI 腔 |
| `seo-audit` | SEO 审计 | 技术 SEO、收录、标题与页面内优化、本地 SEO，附 8 份英文审计清单 |
| `content-strategy` | 内容策略 | 选题优先级、主题集群、60/30/10 排期、可搜索 vs 可分享、分发体系 |
| `pricing` | 定价策略 | 定什么价、何时涨价、价值指标、分层、定价页拆解与 AI 可读性 |
| `marketing-loops` | 营销循环 | 按节奏运行的自动化营销任务，附 61 个现成循环目录与守卫规则 |

每个技能含中文主 SKILL.md（英文术语与代码块原样保留）+ 英文 `references/` 参考库（原样复制以保真）。其余 42 个上游技能、评测夹具与仓库工具未随包分发，取舍理由见 `UPSTREAM.md`。

A curated set of six monetization-focused marketing skills (CRO, copywriting, SEO audit, content strategy, pricing, marketing loops) ported from coreyhaines31/marketingskills (MIT). Each skill ships a Chinese SKILL.md plus its verbatim English reference library.

## 适用场景 / When to use

- 页面不转化、表单弃填：用 `cro`；文案不行：用 `copywriting`
- 流量下跌、排名问题：用 `seo-audit`；选题与内容规划：用 `content-strategy`
- 定价/涨价/套餐设计：用 `pricing`；想建立定期自动执行的营销任务：用 `marketing-loops`
- 触发词：转化率、落地页优化、写文案、SEO 审计、内容策略、定价、涨价、增长循环、自动化营销

## 用法 / Usage

1. 安装后六个技能名（`cro`、`copywriting`、`seo-audit`、`content-strategy`、`pricing`、`marketing-loops`）会出现在会话技能目录中，模型可按需调用 `skill({ name: "<技能名>" })`。
2. 各技能正文按需引用同目录 `references/*.md`（英文）与 `scripts/`（仅 cro 的 `screen-counts.mjs`，Node 18+，零依赖）。
3. 上游"产品营销上下文"惯例：若项目里有 `.agents/product-marketing.md`（或 `.claude/product-marketing.md`），技能会优先读取；该文件由上游 `product-marketing` 技能生成，本包未收录该技能。

## 限制 / Limitations

- 每个 SKILL.md 顶部有「DSH 移植注记」，说明：上游技能版本、未收录的关联技能（正文交叉引用保留原样）、Claude Code 专有机制（如 `marketing-loops` 的 `/loop`、ScheduleWakeup、CronCreate 调度）在 DSH 的对应做法（计划任务/loop 类技能）。
- `references/` 与模板为英文原文，未翻译以保真（含表格、字段标记与证据链接）。
- 本包 rank 600（bundled 技能）：用户本地同名技能会优先——这是 DSH 设计行为。
- `cro` 的 `scripts/screen-counts.mjs` 需要 Node 18+。

## 署名 / Attribution

Copyright (c) 2025 Corey Haines，MIT License。完整许可文本见插件包内 `LICENSE` 与 `UPSTREAM.md`；`cro/scripts/screen-counts.mjs` 改编自 lodar/caveman-marketing（Copyright (c) 2026 5dive，MIT，署名保留在脚本头部）。
