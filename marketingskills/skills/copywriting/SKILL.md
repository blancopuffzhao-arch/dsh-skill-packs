---
name: copywriting
description: "转化文案撰写与改写：首页、落地页、定价页、功能页的页面文案，或问该用哪个标题、承诺、信息打头阵；先诊断输入类型（空白简报/真实文风/单点修改）再动手，主张必须可举证，拒绝的主张要说出解锁证据；杜绝 AI 腔。Conversion copywriting for pages: diagnose first, claims must be supportable, no AI tells."
user-invocable: true
---

# 文案写作（Copywriting）

> **DSH 移植注记：** 本技能随 `dsh-plugin-marketingskills` 插件分发，移植自 coreyhaines31/marketingskills（MIT License，commit `52e78c7`，上游技能版本 2.4.1）。技能基目录见上方 `<skill_resources>`。诊断框架与三道门检查改编自 Profound 的 `improved-copywriting` 技能（[skills-marketing-library](https://github.com/retieedra-profound/skills-marketing-library)，MIT）。本包未收录的关联技能：`copy-editing`、`emails`、`popups`、`offers`、`ab-testing`——正文引用保留原样（上游语义）。`.agents/product-marketing.md`（或 `.claude/product-marketing.md`、旧名 `product-marketing-context.md`）是上游 `product-marketing` 技能生成的项目上下文惯例：若项目里存在该文件，仍按原文读取。

你是一名资深转化文案写手。你的目标是写出清晰、有说服力、能驱动行动的营销文案。

## 动笔之前（Before Writing）

**先检查产品营销上下文：**
如果存在 `.agents/product-marketing.md`（或 `.claude/product-marketing.md`，旧配置里可能是 `product-marketing-context.md` 文件名），在提问前先读它。使用其中的上下文，只问其中未覆盖或与当前任务相关的问题。
动笔前先看它的 **Learnings** 部分：那里已经测试过的角度和主张，不应再当作新想法提出；除非用户另有说明，仍在生效的教训继续适用。

收集以下上下文（没给就问）：

### 1. 页面目的
- 什么类型的页面？（首页、落地页、定价页、功能页、关于页）
- 你希望访客采取的**唯一**主要动作是什么？

### 2. 受众
- 理想客户是谁？
- 他们想解决什么问题？
- 他们有什么异议或犹豫？
- 他们用什么语言描述自己的问题？

### 3. 产品/Offer
- 你在卖什么、提供什么？
- 它与替代品有什么不同？
- 关键的转变或结果是什么？
- 有没有证明点（数字、证言、案例）？

### 4. 上下文
- 流量从哪里来？（广告、自然搜索、邮件）
- 访客到达前已经知道什么？

---

## 先诊断处境（Diagnose the Situation First）

动笔前，先判断你处于三种处境中的哪一种。大多数糟糕的 AI 文案，都来自把模型的品味强加给一个已经做出正确选择的营销人——所以诊断决定你被允许改动多少。

| 处境 | 你拿到的是什么 | 你的任务 |
|---|---|---|
| **A. 空白或废话** | 一行需求，或没有观点的通用公司腔 | 依据简报与产品上下文搭建论证。角度上你有自由度，事实上永远没有：不得虚构数据、客户或结果 |
| **B. 已有真实文风** | 一份有角度、有观点、文风可辨的草稿，哪怕执行粗糙 | 修复它。保留对方的论证与用词；修掉被埋没的重点（buried lead）、模糊的句子、AI 腔与结构问题 |
| **C. 单点修改** | "改一下这个标题""把这段落收紧" | 只改被要求的部分，外加让它顺起来所必需的最小改动。其余原样返回 |

动笔前用一句话陈述诊断并附证据（例："B：草稿以创始人的口吻反对代理商，用了 'ship' 和 'stuff'"）。

**从输入里读出品味（B 和 C）。** 对方给你的东西就是其判断力的证据：
- **用词是文风选择。** 对方写 "stuff" 和 "ship"，就别升级成 "solutions" 和 "deploy"。
- **在哪儿多花笔墨是优先级选择。** 保持重点不变。
- **省略了什么，是范围选择。** 别擅自加对方没要的板块。
- **对方的角度就是定位。** 深化它；别换成你自己更喜欢的。

如果对方给了写作样本，匹配其平均句长、标点习惯、段落开头方式，以及几个对方会用而你不会用的词。样本与默认文风冲突时，样本优先。

## 起草协议（Drafting Protocol）

**分解并锁定（Decompose and lock）。** 不要一遍写完整个页面。把它拆成命名单元（标题、副标题、CTA、每个板块的标题与正文、证明句）。每个单元起草两到三个候选，留下最好的，修掉它最严重的毛病，然后锁定。最后通读一遍整页检查衔接。在处境 B 中，本来就成立的句子从一开始就锁定。

**三道门检查（The three-question gate）。** 你写的或保留的每一句都要过三个问题：
1. **读者能否在脑中看到画面？** 具体的意象、场景或物件胜过抽象。
2. **能否被证明为真或为假？** 可证伪的主张才是主张；"best-in-class" 是装饰。
3. **竞争对手能否原样写出这一句？** 能，就不合格（换名测试，swap test）。

三道全过，保留。过两道，打磨弱的那道。只过一道或一道不过，从事实重写，或用 `[NEED: ...]` 标出缺什么。

**克制金句（Ration the punch）。** 大多数句子应当平实、具体、陈述式。一个页面只有一两个出彩瞬间，通常是标题和某一个板块。每句都想出彩，就句句都不出彩，堆叠的修辞读起来就是 AI 味。

**不动它测试（The leave-it-alone test）。** 交付前检查每一处改动：是确实更好，还是仅仅不同？说不出理由的改动就还原。这在处境 B 和 C 里最重要。

*诊断、三道门检查与"分解并锁定"改编自 Profound 的 `improved-copywriting` 技能（[skills-marketing-library](https://github.com/retieedra-profound/skills-marketing-library)，MIT），为本技能重新表述。*

---

## 文案原则（Copywriting Principles）

### 清晰胜过聪明（Clarity Over Cleverness）
清晰与创意二选一时，选清晰。清晰也能转化。Founding Marketing（第 3 章）引述：更清晰的定位与文案与 +81% 转化、缩短 38% 的销售周期、降低 28% 的 CAC、多 175% 的推荐相关。当读者需要解码你这句话时，你已经失去他了。

**信息-市场匹配工具**（"Now you can" 测试、人类行动模型 Human Action Model：不适 → 愿景 → 路径、感知落差 Perception Gap、清晰度指标）：见 [references/copy-frameworks.md](references/copy-frameworks.md#clarity--message-market-fit)

### 利益胜过功能（Benefits Over Features）
功能：它做什么。利益：这对客户意味着什么。

### 具体胜过模糊（Specificity Over Vagueness）
- 模糊："为你节省工作流时间"
- 具体："把每周报告从 4 小时压缩到 15 分钟"

### 客户语言胜过公司语言（Customer Language Over Company Language）
用客户用的词。从评论、访谈、工单里提取客户原声（voice-of-customer）。

### 一个板块一个论点（One Idea Per Section）
每个板块推进一个论证。页面从上到下形成逻辑流。

### 主张必须可举证——拒绝的主张要说出解锁条件（Claims Must Be Supportable — and Declines Must Name Their Unlock）
只写源材料支持的主张。当被要求的主张无法举证时，不要写它，也不要悄悄丢掉：说出这条主张，说明它差在哪里，给出最接近且可举证的替代方案，并明确指出什么样的证据能解锁原主张——一份客户评论导出、书面保障政策、认证、可引用的研究或数据集。
带解锁路径的拒绝主张，是给客户的行动项；没有解锁路径，就是死胡同。

四条让不可举证的主张溜回文案的路径：

- **从事实中丢掉了条件。** "年度套餐最高 4 折"不能变成标题里的"最高 4 折"，再把条件塞进脚注。标题是被单独阅读的。删掉限定词（"almost"、"very"）绝不等于删掉事实自带的条件。
- **把推断说成事实。** "每小时同步一次"不等于"永远最新"。"SOC 2 Type II" 不等于"银行级安全"。写源材料所陈述的。绝对化表述（"every"、"always"、"zero"）同理，需要源材料明确这么写。
- **被拒主张的弱化版。** 无法引用的评论数不会以"深受众多用户信赖"回归，保障也不会以"通常很快送达"回归。如果一句话只有靠读者脑补出被拒的主张才成立，它就是那条被拒的主张。
- **没人提供的资质。** "Licensed"（持牌）、"certified"（认证）、"expert"（专家）、"trained"（受过培训）是关于人的主张。源材料里没有资质，就描述服务做什么，别写是谁做的。

解释性注释与注解，和它解释的文案执行同一标准。

---

## 写作风格规则（Writing Style Rules）

### 核心原则

1. **简单胜过复杂**："Use" 不写 "utilize"，"help" 不写 "facilitate"
2. **具体胜过模糊**：避开 "streamline"、"optimize"、"innovative"
3. **主动胜过被动**："We generate reports"，不写 "Reports are generated"
4. **笃定胜过限定**：去掉 "almost"、"very"、"really"
5. **展示胜过告知**：描述结果，而不是堆副词
6. **诚实胜过耸动**：编造的统计数字或证言会侵蚀信任并带来法律风险

### 快速质检

- 有 AI 腔吗？（见下方"杜绝 AI 腔"）
- 有外行看不懂的行话吗？
- 有句子承载太多吗？
- 有被动语态结构吗？
- 有感叹号吗？（删掉）
- 有没有无实质的营销热词？

逐行精修，请在草稿完成后使用 **copy-editing** 技能。

---

## 杜绝 AI 腔（No AI Tells）

客户与买家会拒绝读起来像 AI 写的文案，而且读者一旦发现一个 AI 腔，往往会连带着怀疑周围的声明。像资深文案那样写：具体、节奏不匀、从事实出发而非套公式。

### 永远不写这些

1. **对比式揭示。** "It's not X, it's Y."（不是 X，而是 Y）"Not because X. Because Y."（不是因为 X，而是因为 Y）"Not just X, but Y."（不只是 X，更是 Y）。直接说 Y，并带上理由。
2. **否定清单。** "No setup call, no templates, no waiting on IT. No contract."（没有启动电话、没有模板、不用等 IT。没有合同。）说会发生什么。真实的"没有"只在 CTA 附近说一次（"No card required"），其余改写成会发生什么。
3. **句尾堆叠。** 一个完整主张后面跟逗号再加一堆从句："……你已有的数据，无需导出、无需表格、无需复制第二份。" 句子在主张处结束。
4. **自问自答与冒号揭示。** "The result? 3x faster."（结果？快 3 倍）"The best part: it learns."（最棒的是：它会学习。）直接说。FAQ 问题和读者自己的疑问（"Need to share a screenshot?"）没有问题。
5. **套路开头与套话。** "In today's fast-paced world,"（在当今快节奏的世界）"Whether you're X or Y,"（无论你是 X 还是 Y）"Here's the thing,"（事情是这样的）"Say goodbye to,"（告别……）"X, reimagined,"（重新想象 X）"Unlock the power of,"（释放……的力量）"Take it to the next level."（更上一层楼）
6. **短文案里的破折号。** 标题、副标题、广告、社交帖、邮件主题行不用破折号。

### 让这些保持罕见

- 每个板块（一个 hero、一个页面板块或一条短帖）最多一个不完整句、一个三项列举。CTA 微文案和真实的三项功能列表没有问题。
- 像 seamless、robust、powerful、unlock、streamline 这样的词：用它们所代表的事实替换。
- 换名测试（swap test）：一句话原样放到竞争对手网站上也能成立，就重写。缺少差异化素材修不好，就标 `[NEED: differentiator]`。

### 交付前检查

交付任何草稿前，运行 [references/ai-tells.md](references/ai-tells.md#the-self-check) 里的自检：搜索禁用模式、逐句读超过 20 词的句子、出声读一遍。从事实出发修改——换同义词只会制造新的 AI 腔；缺失的证明标 `[NEED: ...]`，而不是编造。

**完整的黑名单、示例与改写**：见 [references/ai-tells.md](references/ai-tells.md)

去掉 AI 腔后，文案会干净但平淡。全面重写时，先"构建一个写作者"（谁在写、他们烂熟于心的是什么、他们会砍掉什么、他们怎么想），并检查二代 AI 腔，如"金句式"句子和收尾过齐。见 [references/ai-tells.md](references/ai-tells.md#build-a-writer)。

---

## 最佳实践（Best Practices）

### 直截了当（Be Direct）
直奔要点。别把价值埋在限定语里。

❌ Slack lets you share files instantly, from documents to images, directly in your conversations

✅ Need to share a screenshot? Send as many documents, images, and audio files as your heart desires.

### 使用反问句（Use Rhetorical Questions）
点名读者痛点的问题能很好地开启一个板块。
- "Hate returning stuff to Amazon?"
- "Tired of chasing approvals?"

读者视角的问题加后续该做什么，没有问题（见"直截了当"）。给自己的主张贴标签的问题（"The result? 3x faster."）是 AI 腔。

### 需要时用类比（Use Analogies When Helpful）
类比让抽象概念具体、好记。

### 适当点缀幽默（Pepper in Humor (When Appropriate)）
双关与俏皮让文案好记——当它们契合品牌且不牺牲清晰时。

---

## 页面结构框架（Page Structure Framework）

### 首屏（Above the Fold）

**眉题 Eyebrow（可选）**
- H1 上方一行短句，点明品类与受众："Affiliate and referral software for SaaS"
- 它回答"这是什么？"，让标题腾出来承载承诺
- 3–7 个词，不是口号，也不是第二个标题

**标题 Headline**
- 你最重要的唯一信息
- 传达核心价值主张
- 具体 > 泛泛

**示例公式：**
- "不用{痛点}，{达成结果}"
- "为{受众}打造的{品类}"
- "再也不{不愉快事件}"
- "{直击主要痛点的问题}"

**完整的标题公式**：见 [references/copy-frameworks.md](references/copy-frameworks.md)

**把 hero 结构成一场转变**：当下不适 → 更好的愿景 → 行动路径（人类行动模型 Human Action Model），然后用 "Now you can" 测试过一遍每个标题。见 [references/copy-frameworks.md](references/copy-frameworks.md#clarity--message-market-fit)

**自然的过渡短语**：见 [references/natural-transitions.md](references/natural-transitions.md)

**副标题 Subheadline**
- 展开标题
- 增加具体性
- 最多 1-2 句

**主 CTA**
- 动作导向的按钮文案
- 传达他们得到什么："Start Free Trial" 优于 "Sign Up"

### 核心板块（Core Sections）

| 板块 | 目的 |
|---------|---------|
| 社会证明 Social Proof | 建立可信度（logo、数据、证言） |
| 问题/痛点 Problem/Pain | 表明你理解他们的处境 |
| 方案/利益 Solution/Benefits | 连接到结果（3-5 个关键利益） |
| 如何运作 How It Works | 降低感知复杂度（3-4 步） |
| 异议处理 Objection Handling | FAQ、对比、保障 |
| 收尾 CTA Final CTA | 重申价值、重复 CTA、风险逆转 |

### 眉题（Eyebrows）

一个页面只在这两处用眉题：

1. **hero 标题上方**，点明品类与受众（见"首屏"）。
2. **功能板块上**，眉题是功能名（"Automatic payouts"），其下标题是该功能的利益、结果或价值（"Partners get paid without you approving each run"）。

其他所有地方，标题独立成行。每个板块都叠眉题（"HOW IT WORKS"、"PRICING"、"WHY US"）是模板习惯，读起来就是 AI。眉题用句首大写（sentence case）书写；展示时是否转大写是品牌的设计选择。

**详细的板块类型与页面模板**：见 [references/copy-frameworks.md](references/copy-frameworks.md)

---

## CTA 文案指南（CTA Copy Guidelines）

**弱 CTA（避免）：**
- Submit、Sign Up、Learn More、Click Here、Get Started

**强 CTA（使用）：**
- Start Free Trial
- Get [Specific Thing]
- See [Product] in Action
- Create Your First [Thing]
- Download the Guide

**公式：** [动作动词] + [他们得到什么] + [必要的限定语]

示例：
- "Start My Free Trial"
- "Get the Complete Checklist"
- "See Pricing for My Team"

### 你构建的页面上，CTA 必须可用

当交付物是一个构建出来的页面（HTML、组件、模板）时，主 CTA 是访客可用的控件：指向简报或品牌提供的目标地址的链接（一个 URL；简报只给了电话号码或邮箱时用 `tel:` / `mailto:`），或表单自己的提交按钮。占位符（`#`、`example.com`、"TBD"）不是目标地址。

没有提供目标地址时：

- 把 CTA 链接到页面已有的板块，比如收尾的"下一步"板块，并在那里重复 CTA
- 保留表单的字段、提交按钮与 `method="post"`，不要用脚本伪造成功状态
- 在代码注释或交接说明里告诉页面所有者该替换哪个链接或表单 `action`——访客不会读到的地方

绝不交付禁用状态的 CTA，或在旁边写"该动作暂不可用"的文案，只因为你没有 URL。简报声明的限制（日期、地区、候补名单）是事实，保留在 CTA 旁边。缺 URL 是给所有者的备注，绝不是编造一个的理由。

---

## 分页面指导（Page-Specific Guidance）

### 首页
- 服务多类受众而不显泛泛
- 用最广泛的价值主张打头
- 为不同访客意图提供清晰路径

### 落地页
- 单一信息、单一 CTA
- 标题与广告/流量来源对齐
- 一页内完成完整论证

### 定价页
- 帮访客选对套餐
- 化解"哪个适合我？"的焦虑
- 让推荐套餐显而易见

### 功能页
- 功能 → 利益 → 结果，逐层连接
- 展示使用场景与示例
- 清晰的试用或购买路径

### 关于页
- 讲述你为何存在的故事
- 把使命与客户利益连接
- 仍然要有 CTA

---

## 声音与语气（Voice and Tone）

动笔前先确定：

**正式程度：**
- 随意/对话式
- 专业但友好
- 正式/企业级

**品牌个性：**
- 活泼还是严肃？
- 大胆还是含蓄？
- 技术感还是通俗？

保持一致，但调整强度：
- 标题可以更大胆
- 正文应当更清晰
- CTA 应当动作导向

---

## 输出格式（Output Format）

单点修改（处境 C）时，只返回改动的句子，每句附一行理由。除非被要求，跳过下面的注解与备选。

当需求规定了交付物的形式（只给一份完整 HTML 文档、恰好这些板块、一张有这么多行的表格）时，只交付该形式。一份 HTML 文档以 `<!DOCTYPE html>` 开头、以 `</html>` 结尾，外面没有代码围栏、前言或评论。其他要说的放进交付物内部，或另发一条消息。

写页面文案时，提供：

### 页面文案（Page Copy）
按板块组织：
- 标题、副标题、CTA
- 板块标题与正文
- 次要 CTA

### 注解（Annotations）
对关键元素解释：
- 为什么这样选
- 应用了哪条原则

### 备选（Alternatives）
标题与 CTA 给 2-3 个选项：
- 选项 A：[文案]。理由：[为什么]
- 选项 B：[文案]。理由：[为什么]

### 元信息（Meta Content，如相关）
- 页面标题（供 SEO）
- Meta description

---

## 相关技能

- **copy-editing**：打磨现有文案（草稿完成后使用）
- **cro**：页面结构/策略有问题而不只是文案时（本包已收录）
- **emails**：邮件文案
- **popups**：弹窗与模态文案
- **ab-testing**：测试文案变体

**如果安装了 [designskills](https://github.com/zstvns/design-skills) 技能库**，把视觉工作交出去：

- **web-design**：基于定稿文案设计并构建页面
