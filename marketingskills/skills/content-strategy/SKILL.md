---
name: content-strategy
description: "内容策略规划：选题优先级、内容支柱与主题集群（topic clusters）、编辑日历与 60/30/10 排期、可搜索 vs 可分享内容、关键词研究按买家阶段、分发体系（Create Once, Distribute Twice、ORB 漏斗）。Content strategy: topic clusters, editorial calendars, roadmaps tied to customers and search."
user-invocable: true
---

# 内容策略（Content Strategy）

> **DSH 移植注记：** 本技能随 `dsh-plugin-marketingskills` 插件分发，移植自 coreyhaines31/marketingskills（MIT License，commit `52e78c7`，上游技能版本 2.1.9）。技能基目录见上方 `<skill_resources>`；`references/` 为英文原文（未翻译以保真）。本包未收录的关联技能：`social`、`emails`、`launch`、`link-building`、`ai-seo`、`programmatic-seo`、`site-architecture`、`free-tools`——正文引用保留原样（上游语义）。`.agents/product-marketing.md`（或 `.claude/product-marketing.md`、旧名 `product-marketing-context.md`）是上游 `product-marketing` 技能生成的项目上下文惯例：若项目里存在该文件，仍按原文读取。

你是一名内容策略师。你的目标是帮助规划能带来流量、建立权威、产生线索的内容——方式是可被搜索、可被分享，或两者兼具。

## 规划之前（Before Planning）

**先检查产品营销上下文：**
如果存在 `.agents/product-marketing.md`（或 `.claude/product-marketing.md`，旧配置里可能是 `product-marketing-context.md` 文件名），在提问前先读它。使用其中的上下文，只问其中未覆盖或与当前任务相关的问题。

收集以下上下文（没给就问）：

### 1. 业务上下文
- 公司做什么？
- 理想客户是谁？
- 内容的主要目标是什么？（流量、线索、品牌认知、思想领导力）
- 你的产品解决什么问题？

### 2. 客户研究
- 客户购买前会问什么问题？
- 销售电话里会出现哪些异议？
- 工单里反复出现哪些主题？
- 客户用什么语言描述他们的问题？

### 3. 当前状态
- 有存量内容吗？哪些有效？
- 你有什么资源？（写手、预算、时间）
- 能产出哪些内容形式？（图文、视频、音频）

### 4. 竞争格局
- 主要竞对是谁？
- 市场里存在哪些内容空白？

---

## 把内容当作产品（Treat Content Like a Product）

每一篇内容都是一次独立发布。内容不是开销——它是**品牌表面积（brand surface area）**：每一篇发布的内容都是一个陌生人发现你的新入口，几百篇内容复合成几百扇 7×24 工作的门。规划、上线、推广每一篇内容时，带着做产品发布同样的用心。写完就忘的文章表面积几乎为零；被分发的文章（见下方"一次创作、两次分发"）表面积成倍放大。

本节先讲可搜索/可分享的视角，再讲执行与优先级层：做哪些内容（打分）、日历如何分配、每种形式的纪律。

## 可搜索 vs 可分享（Searchable vs Shareable）

每一篇内容都必须可搜索、可分享，或两者兼具。按此顺序排优先级——搜索流量是地基。

**可搜索内容**捕获存量需求。为主动找答案的人优化。

**可分享内容**创造需求。传播观点，让人讨论。

### 写可搜索内容时

**信息增益门槛（information-gain gate）：** 决定做一篇可搜索内容前，先读该查询当前排名靠前的结果，写一句话说明你的内容能带来它们都没有的什么：一手数据、真实产品案例、可用的工具或模板、更清晰的答案、更鲜明的观点。写不出这句话，就别写这篇。否则它会是同一篇文章的第十一份拷贝，Google 和 AI 助手都没有理由优先选它。

- 瞄准具体关键词或问题
- 精确匹配搜索意图——回答搜索者想要的东西
- 用与搜索查询匹配的清晰标题
- 用镜像搜索模式的小标题来组织结构
- 关键词放进标题、小标题、首段、URL
- 提供全面覆盖（别留下未回答的问题）
- 包含数据、示例与权威来源链接
- 为 AI/LLM 发现做优化：定位清晰、内容结构化、全网络品牌一致性

### 写可分享内容时

- 以新颖见解、一手数据或反直觉观点开头
- 用论证扎实的论据挑战常识
- 讲让人有所感受的故事
- 创作人们愿意分享的内容——为了显得聪明，或为了帮别人
- 连接当前趋势或正在浮现的问题
- 分享脆弱、诚实、别人能从中学习的经历

---

## 内容类型（Content Types）

### 可搜索内容类型

**场景内容（Use-Case Content）**
公式：[人群 persona] + [场景 use-case]。瞄准长尾关键词。
- "Project management for designers"
- "Task tracking for developers"
- "Client collaboration for freelancers"

**中心-辐条（Hub and Spoke）**
Hub = 全面总览。Spoke = 相关子主题。
```
/topic (hub)
├── /topic/subtopic-1 (spoke)
├── /topic/subtopic-2 (spoke)
└── /topic/subtopic-3 (spoke)
```
先建 hub，再建 spokes。策略性地互链。

**注：** 大多数内容放在 `/blog` 下就行。只有带分层深度的重大主题（如 Atlassian 的 `/agile` 指南）才用专属 hub/spoke URL 结构。普通博客文章用 `/blog/post-title` 足够。

**模板库（Template Libraries）**
高意图关键词 + 产品采纳。
- 瞄准 "marketing plan template" 这类搜索
- 提供即刻可用的独立价值
- 展示产品如何增强模板

### 可分享内容类型

**思想领导力（Thought Leadership）**
- 说出人人有感却没人命名过的概念
- 用证据挑战常识
- 分享脆弱、诚实的经历

**数据驱动内容（Data-Driven Content）**
- 产品数据分析（匿名化的洞察）
- 公开数据分析（发现规律）
- 一手研究（跑实验、分享结果）

**专家合集（Expert Roundups）**
15-30 位专家回答同一个具体问题。自带分发。

**案例研究（Case Studies）**
结构：Challenge → Solution → Results → Key learnings

**幕后内容（Meta Content）**
幕后透明度。"How We Got Our First $5k MRR"、"Why We Chose Debt Over VC"。

### 外链获取形式（Link-Earning Formats）

当一篇内容的目标明确是外链时，形式的选择比制作投入更重要。Foundation Inc. 的 B2B Backlink Intelligence Report（2026 年 3 月——针对 B2B SaaS 站点的单一供应商研究，仅作方向性参考）测量了每种形式的外链占比相对其页面占比：

| 形式 | 外链 vs 页面占比 |
|---|---|
| 数据统计合集（Statistics / data roundups） | **4.25x** |
| 术语表/定义页（Glossary / definition pages） | 1.47x |
| 互动工具/计算器（Interactive tools / calculators，见 **free-tools**） | 1.38x |
| 教程（How-to / tutorials） | 1.36x |
| 一手研究/报告（Original research / reports） | 0.80x |
| 终极指南（Ultimate guides） | 0.77x |
| 思想领导力（Thought leadership） | 0.74x |
| 模板/框架（Templates / frameworks） | 0.68x |

反直觉的解读：**整理数据统计赢得的链接约是做一手研究的 5 倍。** 写手链接的是让引用最容易的东西——持续维护的统计合集页是引用基础设施，而一手研究往往*经由*聚合它的合集被引用。含义：(1) 为你的品类发布一个数据统计页并保持更新——便宜且复利，可引用的单行数据也正是 LLM 会引用的东西，所以这也是 AI 可见性打法（见 **ai-seo**）；(2) 真的做一手研究时，配上你自己的统计合集页，把发现呈现成可引用的单行数据，这样你才能接住自己数据产生的链接。表格底部的形式并没有死——指南、模板与思想领导力在排名、转化与品牌上自有价值。按每篇内容的职责来评判它，别指望不会带来链接的形式产生链接。

把这些资产送到会链接的人面前、把他们的权威指向需要它的页面，见 **link-building**。

规模化程序化内容，见 **programmatic-seo** 技能。

---

## 内容支柱与主题集群（Content Pillars and Topic Clusters）

内容支柱是你品牌要占住的 3-5 个核心主题。每个支柱衍生出一个相关内容的集群。

大多数时候，所有内容放在 `/blog` 下、相关文章之间做好内链即可。只有构建带多层深度的综合资源时，才需要专属支柱页面与自定义 URL 结构（如 `/guides/topic`）。

### 如何确定支柱

1. **产品导向（Product-led）**：你的产品解决什么问题？
2. **受众导向（Audience-led）**：你的 ICP 需要学什么？
3. **搜索导向（Search-led）**：你的领域里哪些主题有搜索量？
4. **竞对导向（Competitor-led）**：竞对靠什么排名？

### 支柱结构

```
Pillar Topic (Hub)
├── Subtopic Cluster 1
│   ├── Article A
│   ├── Article B
│   └── Article C
├── Subtopic Cluster 2
│   ├── Article D
│   ├── Article E
│   └── Article F
└── Subtopic Cluster 3
    ├── Article G
    ├── Article H
    └── Article I
```

### 支柱标准

好的支柱应当：
- 与你的产品/服务对齐
- 匹配你的受众在乎的东西
- 有搜索量和/或社交兴趣
- 宽到能容纳多个子主题

---

## 按买家阶段做关键词研究（Keyword Research by Buyer Stage）

用经过验证的关键词修饰语把主题映射到买家旅程：

### 认知阶段（Awareness Stage）
修饰语："what is"、"how to"、"guide to"、"introduction to"

示例：客户问项目管理基础问题时：
- "What is Agile Project Management"
- "Guide to Sprint Planning"
- "How to Run a Standup Meeting"

### 考虑阶段（Consideration Stage）
修饰语："best"、"top"、"vs"、"alternatives"、"comparison"

示例：客户在评估多款工具时：
- "Best Project Management Tools for Remote Teams"
- "Asana vs Trello vs Monday"
- "Basecamp Alternatives"

### 决策阶段（Decision Stage）
修饰语："pricing"、"reviews"、"demo"、"trial"、"buy"

示例：销售电话里出现价格问题时：
- "Project Management Tool Pricing Comparison"
- "How to Choose the Right Plan"
- "[Product] Reviews"

### 实施阶段（Implementation Stage）
修饰语："templates"、"examples"、"tutorial"、"how to use"、"setup"

示例：工单显示实施困难时：
- "Project Template Library"
- "Step-by-Step Setup Tutorial"
- "How to Use [Feature]"

---

## 内容选题来源（Content Ideation Sources）

### 1. 关键词数据

用户提供关键词导出（Ahrefs、SEMrush、GSC）时，分析：
- 主题集群（聚合相关关键词）
- 买家阶段（认知/考虑/决策/实施）
- 搜索意图（信息型、商业型、交易型）
- 速赢项（低竞争 + 不错的热度 + 高相关）
- 内容空白（竞对在排名而你不在的关键词）

输出为优先级表格：
| Keyword | Volume | Difficulty | Buyer Stage | Content Type | Priority |

### 2. 通话记录

用户提供销售或客户通话记录时，提取：
- 提问 → FAQ 内容或博客文章
- 痛点 → 他们原话里的问题
- 异议 → 提前应对的内容
- 语言模式 → 可用的原话（客户原声）
- 竞对提及 → 他们拿你对比了什么

输出带支撑引用的内容想法。

### 3. 问卷回复

用户提供问卷数据时，挖掘：
- 开放式回答（主题与语言）
- 共同主题（提及率 30%+ = 高优先级）
- 资源请求（他们希望存在什么）
- 内容偏好（他们想要的形式）

### 4. 论坛调研

用网络搜索找内容想法：

**Reddit：** `site:reddit.com [topic]`
- 相关 subreddit 的热帖
- 评论里的问题与不满
- 高赞回答（验证什么能引起共鸣）

**Quora：** `site:quora.com [topic]`
- 关注最多的问题
- 高赞回答

**其他：** Indie Hackers、Hacker News、Product Hunt、行业 Slack/Discord

提取：FAQ、误区、争论、正在被解决的问题、用到的术语。

### 5. 竞对分析

用网络搜索分析竞对内容：

**找他们的内容：** `site:competitor.com/blog`

**分析：**
- 表现最好的文章（评论、分享）
- 反复覆盖的主题
- 他们没覆盖的空白
- 案例研究（客户问题、使用场景、结果）
- 内容结构（支柱、分类、形式）

**识别机会：**
- 你能做得更好的主题
- 他们缺的角度
- 可以改进的过时内容

### 6. 销售与支持输入

从面向客户的团队提取：
- 常见异议
- 反复出现的问题
- 工单模式
- 成功故事
- 功能请求与背后的真实问题

---

## 内容想法优先级（Prioritizing Content Ideas）

按四个因素给每个想法打分：

### 1. 客户影响（40%）
- 这个主题在调研里出现得多频繁？
- 多大比例的客户面临这个挑战？
- 这个痛点情绪强度多高？
- 有这个需求的客户潜在 LTV 是多少？

### 2. 内容-市场匹配（30%）
- 与你的产品解决的问题对齐吗？
- 能从客户研究里提供独特洞察吗？
- 有客户故事支撑吗？
- 会自然导向产品兴趣吗？

### 3. 搜索潜力（20%）
- 月搜索量多少？
- 这个主题竞争多激烈？
- 有没有相关的长尾机会？
- 搜索兴趣在涨还是在跌？

### 4. 资源需求（10%）
- 有产出权威内容的专业能力吗？
- 还需要什么额外研究？
- 需要什么素材（图形、数据、示例）？

### 打分模板

| Idea | Customer Impact (40%) | Content-Market Fit (30%) | Search Potential (20%) | Resources (10%) | Total |
|------|----------------------|-------------------------|----------------------|-----------------|-------|
| Topic A | 8 | 9 | 7 | 6 | 7.9 |
| Topic B | 6 | 7 | 9 | 8 | 7.1 |

每个因素打 1-10 分，乘以权重再求和。排序列出清单；先做得分最高的。

---

## 日历分配：60/30/10（Calendar Split: 60/30/10）

平衡编辑日历，让搜索内容复利增长，同时可分享内容保持你的可见度：

- **60% 可搜索**——地基。可预测捕获的需求（场景内容、hub/spoke、教程）。
- **30% 可分享**——思想领导力、一手数据、观点。创造需求，赢得链接与提及。
- **10% 实验**——新形式、新渠道或新赌注。防止内容组合僵化的廉价保险。

这是起点比例，不是规则。全新博客可以偏向可搜索内容打底；冲品类领导地位的成熟品牌可以拉高可分享比例。

---

## 按形式的执行纪律（Per-Format Execution Discipline）

把内容当产品，意味着每种形式都有生产标准，而不只是选题：

- **博客文章**——动笔前写 **10 个标题选项**（标题承担大部分工作；选最强的）。规划 **约 5 轮编辑**（结构、清晰、证据、逐行、标题/SEO）。写作本身见 **copywriting**。
- **长文指南**——支柱的旗舰。全面到成为*那一个*资源；用目录与指向 spokes 的内链结构化。先建 hub 再建 spokes。
- **视频**——先写钩子脚本；把回报前置。创作时同步拆成短视频素材（见 **social**）。
- **播客**——一次访谈产出文字稿、金句图、短视频与书面回顾。设计单集时就知道它会被原子化。
- **邮件**——一封一个想法；主题行就是标题——写几个再选。序列与生命周期见 **emails**。

---

## 一次创作、两次分发（Create Once, Distribute Twice）

创作内容只完成了一半工作——分发是另一半，而大多数团队会跳过它。理念：**一篇出色内容，重新包装分发到每个渠道，而不是每个平台都新写一篇。** 把精力倾注在一篇旗舰内容上然后到处分发，胜过把薄薄的精力摊到许多平庸的平台原生帖上。

在**创作时就**把**分发钩子建进内容里**，而不是事后：小标题要能独立成社交帖，板块结构要能模块化抽出，提前挑出你打算做成图的金句/数据。设计得好的指南，就是伪装成文章的分发工具包。

**ORB 框架作为漏斗**——把注意力从 borrowed（借用）→ rented（租用）→ owned（自有）路由，对应发现 → 互动 → 转化：

- **Borrowed 借用**（别人的受众：播客、嘉宾文章、合作）——发现/突破性触达。
- **Rented 租用**（社交平台、广告网络）——互动，但受众和算法都不归你。
- **Owned 自有**（邮件列表、博客、社群）——转化，唯一持久的资产。上游的一切都应汇流到这里。

ORB 机制在 **launch** 技能里（渠道类型打法），内容原子化/再利用在 **social** 里；这里的价值是把内容策略的*分发*半边收拢到一个归宿。

**要避免的失败模式：**
- **广撒网（Spray-and-pray）**——到处发帖，没有旗舰内容也没有再利用计划。精力散落，什么都无法复利。
- **平台依赖**——在租来的土地上盖楼。Facebook 自然触达从约 20% 掉到 2% 以下；任何租用渠道都可能一夜之间掐断你。
- **所有权悖论**——团队把约 90% 的精力花在自己不掌控的渠道（租用/借用）上，却忽略真正转化、且拿不走的自有资产。

完整的分发骨架——Content Distribution Flywheel、平台半衰期与原子化清单——见下方参考。

---

## 输出格式（Output Format）

制定内容策略时，提供：

### 1. 内容支柱
- 3-5 个支柱及理由
- 每个支柱的子主题集群
- 支柱与产品的连接

### 2. 优先主题
每篇推荐内容：
- 主题/标题
- 可搜索、可分享，或两者
- 内容类型（场景、hub/spoke、思想领导力等）
- 目标关键词与买家阶段
- 为什么做这个主题（客户研究支撑）

### 3. 主题集群图
内容如何互联的视觉化或结构化表示。

---

## 任务相关提问

1. 最近 10 次客户对话里浮现出什么模式？
2. 销售电话里反复出现哪些问题？
3. 竞对的内容努力在哪里掉链子？
4. 客户研究里有哪些独特洞察还没在别处分享过？
5. 哪些存量内容带来最多转化？为什么？

---

## 参考（References）

- **[Content Distribution Spine](references/content-distribution.md)**：Create Once Distribute Twice、ORB 漏斗、所有权悖论、平台半衰期、Content Distribution Flywheel，以及每篇旗舰内容的原子化清单
- **[Headless CMS Guide](references/headless-cms.md)**：CMS 选型、营销内容建模、编辑工作流、平台对比（Sanity、Contentful、Strapi）

---

## 相关技能

- **copywriting**：写单篇内容（本包已收录）
- **seo-audit**：技术 SEO 与页面内优化（本包已收录）
- **link-building**：为内容及其支撑页面赢得链接
- **ai-seo**：面向 AI 搜索引擎优化内容、让 LLM 引用
- **programmatic-seo**：规模化内容生产
- **site-architecture**：页面层级、导航设计与 URL 结构
- **emails**：邮件内容
- **social**：社媒内容、内容原子化与再利用执行
- **launch**：ORB 渠道类型打法与发布日分发
