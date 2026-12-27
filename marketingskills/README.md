# dsh-plugin-marketingskills

移植自 [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)（MIT License，Copyright (c) 2025 Corey Haines；pin commit `52e78c716af775e50b80f72025413872aa0b09b5`，tag `v2.14.65`）的 **DSH 营销技能集插件**。上游是 48 个技能的完整营销技能库；本插件按「变现相关性最强」精选 6 个技能整体搬运。

## 收录的技能

| 技能名 | 说明 |
|---|---|
| `cro` | 转化率优化（CRO）：页面/表单诊断、分析框架、实验想法；附表单/实验/界面精简参考与 `scripts/screen-counts.mjs` 词数统计脚本 |
| `copywriting` | 转化文案：先诊断输入类型（空白简报/真实文风/单点修改）再动手；主张可举证、拒绝的主张给出解锁证据；AI 腔黑名单 |
| `seo-audit` | SEO 审计：技术 SEO、收录、Google 更新、标题与页面内优化、本地 SEO；8 份英文审计清单 + 工具对照表 |
| `content-strategy` | 内容策略：内容支柱与主题集群、60/30/10 排期、关键词研究按买家阶段、ORB 分发漏斗 |
| `pricing` | 定价策略：三轴框架、价值指标、Good-Better-Best、涨价方法论、定价页拆解与 AI 可读性 |
| `marketing-loops` | 营销循环：设计定期自动运行的营销任务（61 个现成循环目录 + 守卫规则） |

每个技能：中文主 SKILL.md（frontmatter 精简为 name/description/user-invocable；英文术语、代码块、表格原样保留）+ 英文 `references/` 原样复制。

## 取舍说明（为什么是这 6 个）

上游 48 个技能按主题分为 8 大组（核心/增长/内容/获客/留存/变现/数据/协作）。本插件面向**变现主线**选 6 个：

- 入选理由：`pricing`/`cro`/`copywriting` 直接决定"卖多少钱、转不转化、文案怎么说"，是变现第一梯队；`seo-audit`/`content-strategy` 决定流量与内容资产；`marketing-loops` 把这些技能组织成持续运行的增长系统。
- 未收录：其余 42 个技能（如 `ab-testing`、`ads`、`emails`、`social`、`churn-prevention`、`product-marketing` 等）。其中部分与本包强相关（如 `ab-testing` 是 `cro` 的实验执行件），正文交叉引用保留原样并在各 SKILL.md 顶部「DSH 移植注记」中列出。需要时可另行移植补充。
- 上游的 `evals/`（评测夹具）、仓库级 `tools/`、`scripts/`、`docs/`、`tests/`、`AGENTS.md`、`CLAUDE.md` 等非技能内容未随包分发。

详见 [UPSTREAM.md](UPSTREAM.md) 的溯源与安全审查结论。

## 安装

```sh
# DSH 会话中通过插件管理器安装本地目录：
plugin_manager install_bundle /path/to/dsh-plugin-marketingskills
```

或发布到 npm 后：`plugin_manager install_bundle dsh-plugin-marketingskills`

安装后六个技能名（`cro`、`copywriting`、`seo-audit`、`content-strategy`、`pricing`、`marketing-loops`）出现在会话技能目录，模型按需调用。

> 注：本包技能 rank 600（bundled 技能）。DSH 中用户本地同名技能（rank 400/500）会优先于 bundle——这是设计行为。

## 许可与署名

- 上游仓库：MIT License，Copyright (c) 2025 Corey Haines（全文见 [LICENSE](LICENSE)）。
- `skills/cro/scripts/screen-counts.mjs` 改编自 lodar/caveman-marketing（Copyright (c) 2026 5dive，MIT；署名保留在脚本头部注释）。
- 本插件 `icon.svg` 为原创绘制；DSH 移植与中文翻译维护于本工作区。
