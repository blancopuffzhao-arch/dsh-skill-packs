# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/Nutlope/hallmark
- 移植基准：commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`，无 release tag，提交时间 2026-11-11 11:56:04 +0000（默认分支）；SKILL.md 声明版本 `2.0.0`
- License：MIT，Copyright (c) 2026 Hallmark contributors（全文见本包 `LICENSE`）
- 移植来源目录：`skills/hallmark/`（SKILL.md、references/、scripts/）

## 移植加工记录

| 项目 | 处理 |
|---|---|
| `SKILL.md` | frontmatter 精简为 name/description/user-invocable（上游 `argument-hint`、`version`、`metadata.opencode/slash` 宿主元数据移除，版本信息见本文件头部）；description 精炼为单行（≤500 字符）；正文中文翻译为主、保留英文术语；全部代码块（deal 命令、Picks 块、Ask-once 消息模板）原样保留；顶部增加「DSH 移植注记」（斜杠命令与 PostToolUse 钩子在 DSH 不可用） |
| `references/`（22 + genres/4 + themes/102 + macrostructures/21 个文件） | **原样复制**。这些是技能按需加载的参考数据，含被工具按英文解析的标记（token 名、stamp 格式、门编号、`**Retired numbers…**` 等，`refcheck.mjs` 按英文解析），翻译会破坏校验；themes 图片（.jpg）一并保留 |
| `scripts/theme.mjs`、`sloplint.mjs`、`sloplint-render.mjs`、`capture.mjs`、`picture.mjs`、`imagegen.mjs` | 原样复制（含可执行位）。MIT 协议允许再分发；安全审查见下 |
| `scripts/install.mjs`、`install-hook.mjs`、`lint-hook.mjs` | **未随包分发**：面向 Claude Code/Codex/OpenCode 的宿主安装器与钩子脚本，会写入 `~/.claude/settings.json` 等宿主配置，DSH 无对应钩子机制 |
| `scripts/refcheck.mjs`、`*.test.mjs`、`scripts/fixtures/` | 未随包分发（仓库内部 QA/测试工具） |
| `agents/openai.yaml` | 未随包分发（OpenAI 宿主 agent 定义） |
| 仓库根 `site/`、`docs/`、`eval/` | 未随包分发（展示站、截图、评测夹具，非技能内容） |

## 安全审查结论（随包脚本）

静态扫描（网络端点/exec/凭据）结论，全部为可预期、可退出（opt-in）的行为：

| 脚本 | 网络/exec/凭据 | 结论 |
|---|---|---|
| `sloplint.mjs` / `sloplint-render.mjs` | 动态 `import` 同目录 `sloplint-render.mjs`；`--render` 经本机 Chrome DevTools（`127.0.0.1`）渲染本地文件 | 无外网；render 层为可选 |
| `theme.mjs` | `photos --save` 仅允许 `https://upload.wikimedia.org/` 域名（白名单校验），带 429 退避；其余子命令（deal/draw/scaffold/log/index/validate）纯本地 | 仅显式请求时下载 Wikimedia Commons 图片 |
| `capture.mjs` / `picture.mjs` | 连接本机 Chrome（`127.0.0.1` 或 `CHROME_PATH`）截图本地页面；`npm root -g` 查找 puppeteer | 无外网、无凭据 |
| `imagegen.mjs` | `fetch` `https://api.together.xyz/v1/images/generations`，使用用户自设环境变量 `TOGETHER_API_KEY`；未设置时优雅降级 | **网络+凭据项**：仅用户显式开启（signal 9/comp 步骤）时使用自己的 Together AI key，key 仅发往 Together API，无外泄路径；已在上方 DSH 注记中说明 |

未发现遥测上传、凭据窃取、隐蔽下载或 `eval` 执行远端内容。DSH 注记要求：缺失 render 依赖（Node 18+ / puppeteer-core / Chrome）时只跑静态检查并如实说明。

## 上游演进提示

上游为多宿主适配技能（Claude Code/Codex/OpenCode/Cursor + OpenAI agents.yaml），技能流程以 SKILL.md 为唯一标准（`flow.md` § Harnesses 只调执行方式、不改标准）。本 bundle 采用 B 型「技能目录注入」路径（skillProvider）；如后续需要 DSH 深集成（构建时钩子、预览面板），可参考上游 `flow.md` 的 Claude Code PostToolUse 钩子实现自行扩展。
