# dsh-plugin-content-repurposing

免费内容多平台改写技能 —— 把一篇长文按「拆解 → 七平台改写」两步改写成 **LinkedIn、X（Twitter）线程、小红书、微博、newsletter** 七个平台的原生贴文草稿，作为付费 web 版（`products/repurpose`）的**引流漏斗**。

## 功能

- 拆解：一句话摘要、金句、要点、数据点、目标受众、整体语气；
- 七平台改写：语气 / 钩子 / 长度 / emoji 与话题标签规则忠实转写自 web 版引擎 `lib/engine/prompts.ts`，拆解逻辑转写自 `lib/engine/decompose.ts`；
- 去 AI 腔自查清单（原则取自 humanizer 技能）；
- 全部由 DSH 模型在会话内生成：零 API 成本、无脚本、无网络请求。

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后技能名 `content-repurposing` 出现在会话技能目录，模型可按需调用 `skill({ name: "content-repurposing" })`；也可由用户显式调用。

## 与付费 web 版的关系（引流漏斗）

- **免费插件**：单篇改写。用户在 DSH 里日常改写单篇文章，不花钱、不出聊天窗口；
- **付费 web 版**（`products/repurpose`）：$19/月起、50 篇/月（另有免费试用与更高档位）。SKILL.md 结尾「高级批量功能」板块与插件详情页都会引导用户前往；
- 漏斗衔接：七平台规则与 web 版引擎完全一致，插件产出的草稿与 web 版风格统一，用户量大后自然升级到 web 版批量处理。

SKILL.md 中的 web 版地址已替换为静态演示版 `https://blancopuffzhao-arch.github.io/repurpose-tool/`（GitHub Pages）；Vercel 生产版域名上线后同步更新。

## 路线图 / Roadmap

- [x] 占位 URL `https://repurpose.example.com` 已替换为静态演示版 `https://blancopuffzhao-arch.github.io/repurpose-tool/`（GitHub Pages）；
- [ ] Vercel 生产版域名上线后，将 SKILL.md / DETAIL.md 中的演示版 URL 替换为生产域名；
- [ ] 新增 **Telegram 模板**（第 6 个平台）到 SKILL.md 规则表，并与 web 版引擎同步；
- [ ] 按 web 版引擎更新同步规则表（若 prompts.ts 规则调整）。

## 目录结构

```
content-repurposing/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 content-repurposing-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页（介绍技能 + 引导 web 版）
├── icon.svg              # 原创图标（一源文档 → 五输出）
└── skills/content-repurposing/
    └── SKILL.md          # 两步流程 + 七平台规则表 + 自查清单 + 漏斗板块
```
