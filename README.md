# DSH Skill Packs 🧰

![GitHub stars](https://img.shields.io/github/stars/blancopuffzhao-arch/dsh-skill-packs?style=social)

把生态里最受欢迎的 agent skills 移植成 **DeepSeek Harness (DSH)** 插件（Cordis bundles）。

Popular open-source agent skills, ported as installable [DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) (DSH) plugins.

## 已收录 / Included

| 插件 Plugin | 说明 | 上游 Upstream | 上游⭐ | License |
|---|---|---|---|---|
| `dsh-plugin-planning-with-files` | 文件式持久化规划：task_plan / progress / findings，长任务断点续跑 | [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files) | ~28.8k | MIT |
| `dsh-plugin-humanizer` | 去掉 AI 腔改写：不改变原意，读起来像本人写的 | [blader/humanizer](https://github.com/blader/humanizer) | ~84.9k | MIT |
| `dsh-plugin-hallmark` | 反 AI-slop 设计：让产出"设计过的"而非"AI 生成的" | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | ~73.1k | MIT |
| `dsh-plugin-content-repurposing` | 长文 → 7 平台贴文改写（LinkedIn/X/小红书/微博/newsletter/Telegram/公众号）+ 去 AI 腔自查 | 原创（与开源 web 版 [repurpose-tool](https://github.com/blancopuffzhao-arch/repurpose-tool) 联动，批量走 web 版） | — | MIT |
| `dsh-plugin-skill-installer` | 技能安装器：从 GitHub 拉取 → frontmatter 校验 → 安全审查 → 安装 → 版本锁定；支持 list/update/remove | 原创（本生态水龙头位） | — | MIT |
| `dsh-plugin-marketingskills` | 变现营销 6 技能：pricing / cro / copywriting / seo-audit / content-strategy / marketing-loops | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | ~68.8k | MIT |
| `dsh-plugin-mattpocock-skills` | 工程化研发 6 技能：tdd / code-review / pr / to-tickets / grilling / handoff | [mattpocock/skills](https://github.com/mattpocock/skills) | ~358k | MIT |
| `dsh-plugin-superpowers` | 完整开发方法论 7 技能：brainstorming / writing-plans / executing-plans / TDD / code-review / verification / finishing | [obra/superpowers](https://github.com/obra/superpowers) | ~344k | MIT |
| `dsh-plugin-ui-ux-pro-max` | UI/UX 设计智能：80 风格 / 194 配色 / 74 字体 / 141 UX 准则 / 23 技术栈（本地可检索） | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | ~174k | MIT |
| `dsh-plugin-khazix-skills` | 卡兹克技能集 7 技能：agent-cast 多模型协作 / aihot AI 资讯 / hv-analysis 横纵深度研究 / khazix-writer 公众号长文 / leader 目标任务书 / neat-freak 知识收尾 / storage-analyzer 存储分析 | [KKKKhazix/khazix-skills](https://github.com/KKKKhazix/khazix-skills) | ~25k | MIT |
| `dsh-plugin-x-ops` | X (Twitter) 运营四步日循环（计划→发布→互动→复盘），合规第一（不买粉/不刷量/不伪装）；与改写、发布规范、选题技能联动 | 原创（Heanexus AI 工具线） | — | MIT |

## 在线演示 / Live demo

[repurpose-tool](https://github.com/blancopuffzhao-arch/repurpose-tool)（content-repurposing 技能的付费 web 版）静态演示已上线，免费 3 篇、本地生成零成本：

👉 **<https://blancopuffzhao-arch.github.io/repurpose-tool/>**

## 安装 / Install

每个插件目录是独立 bundle。在 DSH 里：**Plugins → Add plugin → 选择本仓库对应插件目录**（链接安装，支持热更新），安装后技能即时出现在会话技能目录。

Each plugin directory is a standalone bundle: `Plugins → Add plugin → select the plugin directory`. Skills appear in the session skill catalog immediately.

## 移植流水线 / Porting Pipeline

- 标准步骤与验收清单：[planning-with-files/PORTING_TEMPLATE.md](planning-with-files/PORTING_TEMPLATE.md)
- 每个移植保留上游 LICENSE 与署名，README/UPSTREAM.md 记录来源 commit 与加工决策
- 安全红线：无 LICENSE 上游只借鉴重写；宿主专有安装器/钩子不随包分发

## 路线图 / Roadmap

- [x] 技能安装器插件（dsh-plugin-skill-installer：拉取→校验→审查→安装→版本锁定）
- [ ] 更多移植：mattpocock/skills、superpowers、marketing 等
- [ ] Pro 技能签名校验与分发（付费生态，远期）

## 许可 / License

各插件目录保留上游 LICENSE 与署名；本仓库包装代码（bundle 元数据/icon/文档）为 MIT。

Per-plugin licenses are preserved from upstream; the bundling code in this repo is MIT.

## 社区与入口 / Community

- X：[@HavenQuant](https://x.com/HavenQuant)（创始人，AI 工具与交易双线公开跑）
- 在线演示：[repurpose-tool 静态版](https://blancopuffzhao-arch.github.io/repurpose-tool/)（免费 3 篇，零配置）
- 国内购买：SkillPay 货架「[老赵的 AI 自赚技能铺](https://skillpay.alipay.com/public/laozhao-skills)」（提示词包 ¥29 买断 + 实操手册 ¥19/月订阅）
- TG 频道：https://t.me/+X4n_QyWwuUJiMzA1
