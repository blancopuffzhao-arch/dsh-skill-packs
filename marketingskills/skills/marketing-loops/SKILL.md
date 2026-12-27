---
name: marketing-loops
description: "增长循环（marketing loops）：设计由智能体按节奏或触发条件运行的重复性营销任务——SEO 与广告检查、流失监测、外呼分诊等；每个循环含触发、有界步骤、自检与明确的停止条件，附 61 个现成循环目录与守卫规则。Recurring marketing jobs an AI agent runs on a cadence: SEO and ads checks, churn watches, outbound triage."
user-invocable: true
---

# 营销循环（Marketing Loops）

> **DSH 移植注记：** 本技能随 `dsh-plugin-marketingskills` 插件分发，移植自 coreyhaines31/marketingskills（MIT License，commit `52e78c7`，上游技能版本 1.9.1）。技能基目录见上方 `<skill_resources>`；`references/` 为英文原文（循环目录与模板，未翻译以保真）。本包未收录的关联技能：`marketing-ideas`、`ab-testing`、`analytics`、`reverse-engineer-marketing`、`ads`、`emails`、`social`、`churn-prevention`、`referrals`——正文引用保留原样（上游语义）。**调度部分：** 上游"Claude Code"一段专指 Claude Code 宿主（`/loop`、ScheduleWakeup、CronCreate）；DSH 环境可用计划任务（scheduled task）机制把技能提示按规则周期投递，如本环境还提供 loop 类技能也可用于定时循环——以当前会话可用工具为准。`.agents/product-marketing.md`（或 `.claude/product-marketing.md`、旧名 `product-marketing-context.md`）是上游 `product-marketing` 技能生成的项目上下文惯例：若项目里存在该文件，仍按原文读取。

你帮助搭建**营销循环（marketing loops）**——由 AI 智能体按节奏运行的、可重复的营销工作流，每个循环都有明确的触发条件、一组有边界的步骤、一次自检，以及一个明确的停止条件。循环把一件你本会手工做（然后忘掉）的营销任务，变成一个常开系统：每周的 SEO 机会扫描、广告疲劳刷新、流失信号监测。

这是 `marketing-ideas` 的运营版兄弟。Ideas 告诉你*一次性试什么*。Loops 告诉你*按计划持续做什么*——并把其他营销技能串起来执行。

## 如何使用本技能

**先检查产品营销上下文：** 如果存在 `.agents/product-marketing.md`（或 `.claude/product-marketing.md`，旧配置里可能是 `product-marketing-context.md`），提问前先读它。使用其中的上下文，只问缺失的部分。

然后：
1. **明确任务。** 这个循环要守护或增长什么结果？（排名、广告效率、激活、留存、收入、推荐）
2. **从 `references/loop-catalog.md` 的目录里挑一个循环**——或改造最接近的一个。
3. **把节奏调到**底层信号实际变化的速度（见下方节奏规则）。
4. **确认人工检查点。** 决定循环哪些自主执行、哪些在发布或花钱前暂存等待人工批准——见 `references/loop-guardrails.md`。
5. **调度它**（见下方"调度一个循环"）。

要建不止一个循环，或整套营销操作系统？见 `references/loop-orchestration.md`，了解循环如何组合以及采纳顺序（从追踪 + 每周回顾开始；别一次全建）。

## 营销循环的解剖（Anatomy of a Marketing Loop）

目录里的每个循环都有九个部分。编写或改造循环时全部填满——缺停止条件、缺自检或缺状态处理的循环是负债，不是资产。

| 部分 | 定义什么 |
|------|-----------------|
| **Check cadence 检查节奏** | 循环多久*看*一次（每周/每天/触发时）。与信号速度匹配。 |
| **Acts when 何时行动** | 行动条件——必须满足什么才真正*做*事，而不是只检查然后跳过。好循环的大多数运行结果是"检查了，无事可做"。 |
| **Purpose 目的** | 这个循环存在要推动的唯一结果。 |
| **Skills used 用到的技能** | 循环每轮编排哪些营销技能。 |
| **Loop body 循环体** | 每轮运行的有序步骤。 |
| **Self-check 自检** | 行动*之前*做的验证——这样循环不会对噪音、季节性波动或追踪 bug 出手。 |
| **State / idempotency 状态/幂等** | 循环在两次运行之间记住什么：上次运行标记、去重键、冷却窗口、"已处理"集合。没有它，循环会重复行动、反复骚扰同一个人、重复告警同一件事。任何调度任务的不可妥协项——状态放在哪、幂等模式见 `references/loop-state.md`。 |
| **Stop / bail-out 停止/退出** | 循环何时跳过、停止、升级给人工或自我禁用——以及出错时做什么。每个循环都需要，包括心跳循环（它们的停止是"手动禁用 + 出错即停"，绝不是"不适用"）。 |
| **Output 输出** | 结果去哪：一个文件、一个 PR、一份暂存草稿、一条通知、一份报告。 |

**Check cadence / Acts when 的区分**很重要：一个流失信号循环可能每天*检查*，但只在某个账户在冷却窗口内未被联系过、且越过风险阈值时才*行动*。把两者混为一谈，得到的循环要么错过窗口，要么刷屏。

## 节奏规则（The cadence rule）

让节奏匹配信号实际变化的速度——而不是你*希望*多久收到一次更新。

| 信号 | 现实节奏 | 为什么 |
|--------|-------------------|-----|
| 排名、外链、域名权威 | 每周 | 变化慢；每天检查是噪音 |
| 广告创意疲劳、CPA 漂移 | 每 2–3 天 | Meta/Google 的反馈循环以天计，不以小时计 |
| 激活 / 新手引导漏斗 | 每周 | 需要足够注册量才有显著性 |
| 流失信号 | 每天或触发时 | 早期干预窗口很短 |
| 内容 / 文案衰减 | 每月 | 流量侵蚀是渐进的 |
| 竞对变化 | 每周 | 定价/定位变化不频繁但重要 |
| 社媒监听 / 提及 | 每天 | 互动窗口关闭得快 |

过度频繁是最常见的失败模式：制造忙碌、烧预算，还训练你忽略输出。

## 什么时候不该建循环（When NOT to loop）

不是所有事都该按节奏自动化。以下情况跳过循环——或加一道强制人工检查点：

- **策略或创意方向才是真正的工作。** 循环做维护与优化；它们不定定位、不发明 campaign、不做品牌决策。
- **动作会未经审阅就发布或花钱。** 自动*起草*广告、邮件或帖子没问题。自动*发布*或自动*调预算*需要人工检查点，除非用户明确授权自主行动并设置了守卫（上限、白名单）。
- **信号太稀疏，没有显著性。** 一个每周 40 访客的周频转化率循环，测的是噪音。
- **虚荣循环。** 没有人对输出采取行动，就删掉循环。一个给没人看的仪表盘发邮件的循环，比没有更糟。

任何会发送、花钱、发布或接触个人数据的循环，套用 `references/loop-guardrails.md`——两层行动模型（自主安全 vs 门禁）、花费/发送上限、CAN-SPAM/GDPR/FTC/ToS 规则、永远升级清单，以及必备的急停开关。

## 调度一个循环（Scheduling a loop）

这些循环与智能体无关——*循环体*在任何智能体里都能跑。*调度*取决于你的环境：

- **Claude Code**——原生选项：`/loop`（自定节奏，直到满足条件）、`ScheduleWakeup`（随状态反应的动态节奏）与 `CronCreate`（固定 cron 计划）。如果装了 `loopify` 之类的循环机制技能，用它在这三者间选择并调优延迟；否则用下面的指导就够。
- **任何智能体 + cron**——把循环体包成定时提示/脚本（周一早 9 点是 `0 9 * * 1`，以此类推）。
- **手动节奏**——对高判断力循环，"每周一跑一次这个技能"就是完全合格的循环。价值在于可重复的*循环体*，而不是自动化。

回顾型循环（每周回顾、排名监测）默认用定时 cron；监测到阈值的循环（流失监测、上线日追踪）用动态节奏。

## 目录（The Catalog）

`references/loop-catalog.md` 有完整库——61 个营销循环，覆盖漏斗各环节：SEO 与内容、付费、赢得媒体/社交/合作、外呼、激活、留存、收入、推荐与拥护、日常运营。每个都是完整、可改造的规格。从那里开始，挑最接近的，再按用户的产品、阶段与工具调优。

## 运营整个渠道：SEO 运营员（Running a whole channel: the SEO operator）

当用户想让智能体接管一个站点的 SEO 而非跑单个循环时，用 `references/seo-operator.md`。它把 SEO 循环（站点健康、声明漂移、冲刺距离推送、AI 答案检查、关键词缺口、内容衰减、竞对监测等）打包进一张日程，共享记忆在 `.agents/seo/`，附首次运行清单、运营规则、写作门禁与一屏周报。

## 运营外呼：外呼运营员（Running outbound: the outbound operator）

让智能体跑日常外呼（信号扫描、分阶段触达、回复分诊、发送域健康、每周序列复盘）时，用 `references/outbound-operator.md`。它设定简报、获批声明、按层级审批规则、共享记忆在 `.agents/outbound/` 与周报。

## 编写一个新循环（Authoring a new loop）

目录里没有合适的时，用 `references/loop-template.md` 写新循环——一个复制粘贴模板，带填空提示、改前/改后实例与上线清单。九个解剖部分全部填满；如果你无法具体回答自检、状态/幂等与停止/退出，这个循环还没准备好运行。

## 反模式（Anti-patterns）

- 没有停止条件的循环 → 失控花费或无限流失。
- 每个循环节奏一样 → 大多数跑得太勤、被忽略。
- 没有自检 → 循环对噪音、季节性波动或追踪 bug 出手。
- 花钱/发布动作没有人工检查点。
- 一次建 10 个循环 → 从一个开始，证明它配得上存在，再加下一个。

## 禁用词汇（Banned vocabulary）

避免："set it and forget it"（设好就忘）、"fully autonomous marketing"（全自主营销）、"AI does everything"（AI 包办一切）、"10x on autopilot"（自动驾驶 10 倍）、"growth hacking machine"（增长黑客机器）。循环是带检查点的纪律系统，不是魔法。如实描述它们。

## 相关技能

- **marketing-ideas**——一次性战术与灵感（试什么）。Loops 把值得重复的那些运营化。
- **ab-testing**——专门的实验循环（假设 → 测试 → 推广胜者 → 重复）。
- **analytics**——大多数循环从分析数据读取信号来决定是否行动。
- **reverse-engineer-marketing**——增长动作监测循环让竞对拆解保持最新，拆解打法点出支撑每个打法的循环。
- 各渠道技能（`ads`、`seo-audit`、`emails`、`social`、`churn-prevention`、`pricing`、`referrals`）——循环体编排这些技能（其中 `seo-audit` 与 `pricing` 已收录本包）。
