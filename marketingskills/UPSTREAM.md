# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/coreyhaines31/marketingskills
- 移植基准：commit `52e78c716af775e50b80f72025413872aa0b09b5`，tag `v2.14.65`，提交时间 2026-12-21 16:21:05 -0800（默认分支）
- License：MIT，Copyright (c) 2025 Corey Haines（全文见本包 `LICENSE`）
- 上游规模：48 个营销技能（`skills/` 下每个技能一个目录，SKILL.md + references/ + 部分 scripts/ + evals/），另有仓库级 `tools/`、`scripts/`、`docs/`、`tests/` 与多宿主说明文件

## 收录取舍（Subset selection）

本包为 B 型技能集移植，采用**精选子集**策略：只整体搬运 6 个变现相关性最强的技能，其余 42 个不收。

| 收录 | 上游版本 | 理由 |
|---|---|---|
| `pricing` | 2.1.8 | 定价/涨价/套餐 = 变现第一层 |
| `cro` | 2.2.1 | 页面与表单转化率 = 变现第二层（含 `scripts/screen-counts.mjs`） |
| `copywriting` | 2.4.1 | 转化文案 = 变现第三层 |
| `seo-audit` | 2.3.1 | 自然流量获客主线 |
| `content-strategy` | 2.1.9 | 内容资产与分发主线 |
| `marketing-loops` | 1.9.1 | 增长工程：把上述技能组织成定期运行的增长循环 |

未收录的 42 个技能包括 `ab-testing`（cro 的实验执行件）、`ads`、`emails`、`social`、`churn-prevention`、`product-marketing`（`.agents/product-marketing.md` 上下文的生成方）、`ai-seo`、`schema` 等。各 SKILL.md 顶部「DSH 移植注记」列出与本技能相关但未收录的名称，正文交叉引用保留原样（上游语义），避免改写破坏来源。上游 `evals/`（评测夹具）、仓库级 `tools/`、`scripts/`、`docs/`、`tests/`、`AGENTS.md`、`CLAUDE.md`、`partners.json`、`validate-skills*.sh` 未随包分发。

## 移植加工记录

| 项目 | 处理 |
|---|---|
| 各 `SKILL.md` frontmatter | 精简为 name/description/user-invocable（上游 `metadata.version` 宿主元数据移除，版本记录见本文件"收录"表）；description 改写为中文单行 ≤500 字符（含触发场景与英文对照） |
| 各 `SKILL.md` 正文 | 中文为主翻译 + 保留英文术语与代码块/表格原样；标题带英文原名对照；顶部增加「DSH 移植注记」（上游版本、未收录关联技能、`.agents/product-marketing.md` 惯例、Claude 专有机制说明）；`pricing` 中 `../emails/references/price-change-sequence.md` 相对链接在本包内失效，改为指向上游仓库绝对链接并注明 |
| 各 `references/`（共 29 个英文文件） | **原样复制**。参考库是技能按需加载的数据，含表格、字段标记、证据链接与文件间交叉引用，翻译会破坏一致性与保真；主 SKILL.md 已提供中文路由 |
| `cro/scripts/screen-counts.mjs` | 原样复制（保留可执行位）。纯本地词数统计，Node 18+、零依赖；脚本头部自带 lodar/caveman-marketing 的 MIT 署名（Copyright (c) 2026 5dive），随包保留 |
| 各 `evals/evals.json` | 未随包分发（仓库内部评测夹具，非运行时技能内容） |
| Claude 专有内容 | 仅 `marketing-loops` 调度一节含 Claude Code 专有选项（`/loop`、ScheduleWakeup、CronCreate）：按原文翻译保留并注明为 Claude Code 宿主功能，同时在注记中说明 DSH 的对应做法（计划任务/loop 类技能，以会话可用工具为准）。其余技能无 hooks/斜杠命令/宿主安装脚本 |

## 安全审查结论（随包内容）

对 6 个技能目录全部文件做静态扫描（exec/网络/凭据/宿主配置目录写入）：

| 项目 | 命中 | 结论 |
|---|---|---|
| 脚本类文件 | 仅 `cro/scripts/screen-counts.mjs` 一个 | 纯本地：`readFileSync` 读用户指定文本文件、`console` 输出统计，无网络、无 exec、无环境变量凭据读取、不写任何宿主配置目录（`~/.claude`、`~/.codex` 等均无写入）；零依赖 |
| `references/*.md` | 若干 `https://` 链接 | 均为文档性来源链接与证据引用（Google/Schema.org 文档、上游仓库工具说明页），无自动执行的下载指令 |
| `seo-audit/SKILL.md` | `web_fetch`/`curl` 字样 | 是"这两个工具检测不到 JS 注入的 schema"的**能力警示**，不是下载/上传指令 |
| 凭据/密钥读取 | 无 | 未发现 `API_KEY`、`process.env`、密钥、token 读取 |
| `eval`/`exec` 远端执行 | 无 | 未发现 |
| 遥测上传 | 无 | 未发现 |

未发现遥测上传、凭据窃取、隐蔽下载或执行远端内容。全部随包内容可安全分发。

## 上游演进提示

上游为多宿主适配仓库（AGENTS.md/CLAUDE.md 双入口，48 技能互相路由），版本迭代快（tag v2.14.65）。本 bundle 采用 B 型「技能目录注入」路径（skillProvider）。如后续需要补充技能（如 `ab-testing`、`churn-prevention`、`product-marketing`），可按本模板同一流程增量移植；上游若调整 `skills/` 内参考文件结构，需同步核对本包内交叉引用。
