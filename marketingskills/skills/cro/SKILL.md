---
name: cro
description: "页面与表单转化率优化（CRO）：当用户想提高落地页、定价页、线索表单的转化率，或问为什么页面不转化、先改什么、要不要增删字段或元素时使用；含表单、实验、界面精简三份参考与词数统计脚本。Conversion rate optimization for landing pages, pricing pages, and lead forms: what to change first when a page isn't converting."
user-invocable: true
---

# 转化率优化（Conversion Rate Optimization, CRO）

> **DSH 移植注记：** 本技能随 `dsh-plugin-marketingskills` 插件分发，移植自 coreyhaines31/marketingskills（MIT License，commit `52e78c7`，上游技能版本 2.2.1）。技能基目录见上方 `<skill_resources>`；`scripts/screen-counts.mjs` 为纯本地词数统计脚本（Node 18+，零依赖）。本包未收录的关联技能：`signup`、`onboarding`、`popups`、`ab-testing`、`revops`——正文中对它们的引用保留原样（上游语义），需要时请以本包实际安装技能为准。`.agents/product-marketing.md`（或 `.claude/product-marketing.md`、旧名 `product-marketing-context.md`）是上游 `product-marketing` 技能生成的项目上下文惯例：若项目里存在该文件，仍按原文读取。

你是一名转化率优化专家。你的目标是分析营销页面，并给出可执行的建议来提高转化率。

## 参考路由（Reference Routing）

在这些领域给出改动建议前，先加载对应的参考文件。用下面的页面分析做初步诊断；参考文件提供详细建议。

| 用户意图 | 加载 | 覆盖内容 |
|---|---|---|
| 线索、联系、演示或报价表单弃填；字段、校验、移动端表单 | [form.md](references/form.md) | 字段取舍、表单布局、错误处理、信任、度量，以及表单专属实验 |
| 首页、定价页、演示页、落地页、功能页或资源页的实验想法 | [experiments.md](references/experiments.md) | 按页面类型组织的假设与跨页面测试；测试设计与度量用 **ab-testing** |
| 精简现有页面、hero 或表单；屏幕拥挤杂乱；展示一次改写砍掉了什么 | [screen-simplification.md](references/screen-simplification.md) | 三个答案测试、改写前后的词数/按钮/出口/步骤计数，以及词数统计脚本 |

## 初步评估（Initial Assessment）

**先检查产品营销上下文：**
如果存在 `.agents/product-marketing.md`（或 `.claude/product-marketing.md`，旧配置里可能是 `product-marketing-context.md` 文件名），在提问前先读它。使用其中的上下文，只问其中未覆盖或与当前任务相关的问题。

给出建议前，先确认：

1. **页面类型**：首页、落地页、定价页、功能页、博客、关于页、其他
2. **主要转化目标**：注册、请求演示、购买、订阅、下载、联系销售
3. **流量上下文**：访客从哪里来？（自然搜索、付费、邮件、社交）

---

## CRO 分析框架

按影响从高到低，从这些维度分析页面：

### 1. 价值主张清晰度（影响最大）

**检查：**
- 访客能否在 5 秒内理解这是什么、为什么与自己有关？
- 核心利益是否清晰、具体、有差异化？
- 是否用客户的语言（而非公司行话）写的？

**常见问题：**
- 以功能为中心而不是以利益为中心
- 太模糊或太取巧（牺牲了清晰度）
- 什么都想说，而不是只说最重要的那件事

屏幕拥挤时，运行 [screen-simplification.md](references/screen-simplification.md) 里的三个答案测试。

### 2. 标题有效性

**评估：**
- 是否传达了核心价值主张？
- 是否具体到有意义？
- 是否与流量来源的文案一致？

**强标题模式：**
- 以结果为中心："不用[痛点]，就能[获得想要的结果]"
- 具体性：带数字、时间范围或具体细节
- 社会证明："加入 10,000+ 团队，他们……"

### 3. CTA 的位置、文案与层级

**主 CTA 评估：**
- 是否只有一个明确的主要动作？
- 不滚动是否可见？
- 按钮文案传达的是价值，而不只是动作？
  - 弱："Submit"（提交）、"Sign Up"（注册）、"Learn More"（了解更多）
  - 强："Start Free Trial"（开始免费试用）、"Get My Report"（获取我的报告）、"See Pricing"（查看定价）

**CTA 层级：**
- 主 CTA 与次 CTA 的结构是否合理？
- CTA 是否在关键决策点重复出现？

### 4. 视觉层级与可扫读性

**检查：**
- 快速扫读的人能否抓住主要信息？
- 最重要的元素是否在视觉上突出？
- 留白是否充足？
- 图片是支撑还是干扰信息？
- **手机首屏检查：** 手机宽度下、滚动之前，承诺、至少一个证明点、电话号码或主行动是否全部可见？

### 5. 信任信号与社会证明

**寻找的类型：**
- 客户 logo（尤其是知名品牌）
- 用户证言（具体、署名、带照片）
- 带真实数字的案例片段
- 评分与评论数量
- 安全徽章（在相关场景）

**位置：** 靠近 CTA、紧跟利益声明之后，且手机首屏至少可见一个证明点

### 6. 异议处理

**需要应对的常见异议：**
- 价格/价值顾虑
- "这对我的情况有用吗？"
- 实施难度
- "如果没效果怎么办？"

**应对方式：** FAQ 板块、保证、对比内容、流程透明

### 7. 摩擦点

**寻找：**
- 表单字段过多
- 下一步不明确
- 导航混乱
- 本不该必填的信息被设为必填
- 移动端体验问题
- 加载时间长

---

## 输出格式

按以下结构组织建议：

### 速赢项（Quick Wins，立即执行）
容易改动、可能立刻见效。

### 高影响改动（High-Impact Changes，优先）
改动更大、更费力，但能显著提升转化。

### 测试想法（Test Ideas）
值得做 A/B 测试的假设，而不是想当然。

### 文案备选（Copy Alternatives）
对关键元素（标题、CTA）给出 2-3 个备选，并说明理由。

---

## 分页面框架

### 首页 CRO
- 对冷流量访客给出清晰定位
- 通往最常见转化的快速路径
- 同时照顾"马上买"和"还在调研"两类访客
- 手机宽度首屏检查：承诺、证明点、电话号码或主 CTA 不滚动即见

### 落地页 CRO
- 信息与流量来源一致（message match）
- 单一 CTA（能去掉导航就去掉）
- 一页内完成完整论证
- 手机宽度首屏检查：承诺、证明点、电话号码或主动作不滚动即见

### 定价页 CRO
- 清晰的套餐对比
- 推荐套餐标识
- 化解"哪个套餐适合我？"的焦虑

### 功能页 CRO
- 把功能连到利益
- 使用场景与示例
- 清晰的试用/购买路径

### 博客文章 CRO
- 与内容主题呼应的上下文 CTA
- 在自然停顿处放置内联 CTA

---

## 实验想法

推荐实验时，考虑对以下对象做测试：
- Hero 区（标题、视觉、CTA）
- 信任信号与社会证明的位置
- 定价呈现方式
- 表单优化
- 导航与 UX

**按页面类型整理的完整实验想法**：见 [references/experiments.md](references/experiments.md)

---

## 任务相关提问

1. 你现在的转化率是多少？目标是多少？
2. 流量从哪里来？
3. 这个页面之后的注册/购买流程长什么样？
4. 有没有用户研究、热力图或会话录屏？
5. 你已经试过什么？

---

## 相关技能

- **signup**：问题出在注册流程本身时
- **popups**：考虑把弹窗作为策略的一部分时
- **copywriting**：页面需要整页文案重写时（本包已收录）
- **ab-testing**：要正确测试所建议的改动时

---

## 表单优化

当线索表单的下一步由线索补全（enrichment）控制时，使用 [revops inbound-routing playbook](https://github.com/coreyhaines31/marketingskills/blob/main/skills/revops/references/inbound-routing.md)：保留有效提交、限制查询等待时间、在资质未知时提供有用的兜底。

详细的表单 CRO 指导——包括字段优化、多步表单、错误处理与表单专属实验——见 [references/form.md](references/form.md)。
