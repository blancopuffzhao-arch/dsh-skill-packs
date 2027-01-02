# dsh-plugin-khazix-skills

移植自 [KKKKhazix/khazix-skills](https://github.com/KKKKhazix/khazix-skills)（MIT License，Copyright (c) 2026 数字生命卡兹克；pin commit `ccc441b85914c02d72455ab00bbe0e79b755dcb3`，2026-12-26，约 25k 星）的 **DSH 技能集插件**。上游是卡兹克（数字生命卡兹克）的开源 AI Skills 合集（Claude Code、Codex & 40+ agents 通用）；本插件收录其全部 **7 个技能**。

## 收录的技能

| 技能名 | 说明 |
|---|---|
| `agent-cast` | 多模型协作：让本机其他 AI 助手（Codex/Claude/Gemini/Antigravity/ACP 工具）出方案、审改动、派活；DSH 也是内置成员 |
| `aihot` | 实时查询 aihot.news 的中文 AI 资讯（匿名只读、无 API Key），带防注入护栏 |
| `hv-analysis` | 横纵分析法深度研究：纵轴历史因果 × 横轴竞品对比 → 交汇判断；默认交付 PDF 报告 + Markdown 源稿 |
| `khazix-writer` | 卡兹克公众号长文写作方法：HKR 选题质检、五种文章原型、风格内核、四层质检 |
| `leader` | 把一句话想法拆成 agent 能独立跑完、结果能验收的目标任务书（DSH 对应 `create_goal`） |
| `neat-freak` | 洁癖式知识收尾：项目文档/规则文件/记忆对齐到代码与线上现状，附只读盘点脚本 |
| `storage-analyzer` | macOS/Windows/Linux 只读存储分析：三级清理分类 + 交互式 HTML 报告 + 本地一键删除服务 |

每个技能：中文主 SKILL.md（frontmatter 精简为 name/description/user-invocable，description 单行双引号 ≤500 字），顶部带 DSH 移植注记（上游 commit + 映射说明）；脚本与参考文件原样保留。

## 安全审查（7 类，skill-installer 标准）

全部 7 个技能通过：

1. 管道执行（curl|sh 等）：✅ 无命中（skill-installer 原版正则全量扫描 0 命中）
2. 远程代码加载（IEX/Invoke-Expression）：✅ 无命中
3. eval+URL：✅ 无命中
4. 凭据文件读取（.env/keys）：✅ 无命中；`agent-cast --env-file` 为用户自备环境变量文件（显式指定、提示 chmod 600），配置本体不含密钥
5. 写宿主配置目录（~/.claude 等）：✅ 不随包分发 `aihot/install.sh`（写 `~/.claude` 软链的宿主安装器）；`agent-cast` 只写自身配置 `~/.config/agent-cast/`
6. .env 引用：✅ 无命中
7. 路径穿越/符号链接：✅ `storage-analyzer/server.py` 三套白名单 + 拒绝链接/项目目录 + 127.0.0.1 + 随机 token；`neat-freak/audit-inventory.sh` 只读且不跟进目录链接

`cast.py`（2059 行）逐段复核：subprocess 全部列表参数（无 shell=True）、无 eval/exec/os.system、无网络库引用、只删除自身配置与临时探测目录。

## 安装

1. 确保运行中的 DSH 版本 ≥ `0.3.0-rc.3`（bundle 声明 `engines.dsh: ^0.3.0-rc.3`）。
2. 在 DSH 的 **Plugins → Add plugin** 中选择本目录（或对 plugin_manager 调用 `install_bundle`，target 为本目录绝对路径）。本地目录安装采用链接方式，改动磁盘文件后对插件行执行 `set_plugin enabled: true` 即可重载。
3. 安装后七个技能名进入会话技能目录，模型可按需调用 `skill({ name: "..." })`；用户也可显式点名（如「让 GPT 审一下」「横纵分析一下 Cursor」「给我做个存储分析」）。

## 运行前提（仅部分技能）

- `agent-cast`：本机装有目标 CLI（Codex/Claude/Gemini 等），Python 3.9+；沙箱内 `test`/`run` 需申请出沙箱。
- `hv-analysis` 出 PDF：`markdown` + `weasyprint`（含 Pango），依赖装进用户缓存目录 venv；只出 HTML/Markdown 无额外依赖。
- `storage-analyzer`：Python 3（Windows 需自装），macOS/Linux 用系统 `du`/`df`。
- `aihot`：需要网络访问 aihot.news（匿名 GET）。

## 取舍说明

- 上游 7 个技能全部收录；未随包分发的只是宿主安装器与宿主元数据：`aihot/install.sh`、`aihot/agents/openai.yaml`、`aihot/manifest.sha256`、各技能 README（Claude Code/Codex 安装说明）、`.claude-plugin/marketplace.json`（Claude Code 插件清单）。
- Claude→DSH 映射：`~/.claude` 安装说明改为 DSH 插件安装；`/goal`（Codex）映射为 DSH `create_goal` 工具；`neat-freak/references/agent-paths.md` 保留各平台真实路径（速查文档）并追加 DSH 条目。
- rank=600（BUNDLED_SKILL_RANK）：用户本地同名 skill 优先于本 bundle——DSH 设计行为。

## 目录结构

```
khazix-skills/
├── package.json          # dsh.bundle.patch + engines.dsh
├── cordis.patch.yml      # 插入插件行 khazix-skills-skill
├── index.js              # apply(ctx)：ctx.skills.registerProvider（零依赖，7 技能）
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标（K 字标）
├── UPSTREAM.md           # 溯源 + 安全审查 + 加工记录
├── LICENSE               # 上游 MIT 全文
└── skills/<name>/        # 7 个技能（SKILL.md + 参考/脚本，脚本原样）
```
