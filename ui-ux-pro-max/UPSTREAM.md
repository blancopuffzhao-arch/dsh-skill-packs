# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- 移植基准：commit `6232af2d96dd32274d7fbbac67c3ae3f3fffc71d`（`fix(manifests): advertise all 23 stacks and every supported platform (#854)`），提交时间 2026-12-27 08:07:35 +0100，默认分支；无 release tag，`skill.json` 声明版本 `2.15.0`
- License：MIT，Copyright (c) 2024 Next Level Builder（全文见本包 `LICENSE`）
- 移植来源目录：`.claude/skills/ui-ux-pro-max/`（SKILL.md、references/、data/、scripts/）。仓库内存在多份拷贝：`.claude/skills/ui-ux-pro-max/`（canonical，Claude Code 宿主）、`src/ui-ux-pro-max/`（CLI 构建源，含 `templates/` 平台清单生成模板）与 `cli/assets/`（CLI 打包产物，仅 data/scripts 无 SKILL.md）。本包按模板规范取 `.claude/skills/ui-ux-pro-max/` 为 canonical 来源。

## 移植加工记录

| 项目 | 处理 |
|---|---|
| `SKILL.md` | frontmatter 精简为 name/description/user-invocable（上游 frontmatter 仅有 name+description，无 hooks/allowed-tools 等 Claude 专有字段，无需剥离）；description 翻译精炼为单行（≤500 字符）；正文中文翻译为主、保留英文术语；规则表（10 级优先级表、domain 表、旋钮表、Tips 表）与全部代码块（search.py 命令示例）原样保留；顶部增加「DSH 移植注记」（Python 3 要求、tests/cli 未分发、--preview 引 Google Fonts 的行为说明）；上游 SKILL.md 无遥测/logo 回链，无需删除 |
| `references/pro-rules.md`、`quick-reference.md` | **原样复制**（英文）。技能按需加载的规则全文（141 条 UX 准则、App 交付前清单），含 `--domain`/`§1–§3` 等被 SKILL.md 与脚本按英文引用的标记，翻译会破坏对应关系 |
| `data/`（40 个文件：17 个顶层 CSV/JSON + 23 个 stacks/*.csv） | **原样复制**。检索数据目录，含 `data-provenance.json`、`google-font-licenses.json`、`phosphor-icons-upstream.json` 等溯源/许可记录；`validate_data.py` 按字段名与 URL 格式校验这些文件 |
| `scripts/search.py`、`core.py`、`design_system.py`、`preview.py`、`reasoning_contract.py`、`validate_data.py` | 原样复制（含可执行语义；上游为无 shebang 的模块 + `python scripts/search.py` 调用方式，无需可执行位）。MIT 协议允许再分发；安全审查见下 |
| `scripts/tests/`（34 个测试 + fixtures/catalogs） | **未随包分发**：仓库内部 QA/回归测试（fixtures 含 Google/Phosphor 上游目录镜像），SKILL.md 不引用 |
| 仓库根 `cli/`、`gallery/`、`stack/`、`src/`、`scripts/`（仓库级工具）、`docs/`、`projects/`、`preview/`、`.claude-plugin/`、`.agents/` | 未随包分发（安装器/展示站/多宿主平台模板/仓库 QA，非技能运行时内容） |

## 安全审查结论（随包脚本）

静态扫描（网络端点/exec/凭据/宿主目录写入/遥测）结论：**全部 6 个脚本无网络请求、无 exec、无凭据读取、无遥测**。

| 脚本 | 扫描结论 |
|---|---|
| `search.py` / `core.py` / `reasoning_contract.py` | 纯本地：读 `<skill-dir>/data/` CSV/JSON、BM25 检索、推理契约评估；无任何网络/子进程/环境变量凭据。`--persist` 仅写入用户显式指定的 `--output-dir`（项目目录） |
| `design_system.py` | 纯本地：聚合 data/ 目录生成设计系统/令牌；`os.environ.get('COLORTERM')` 仅为终端配色探测；`TOKEN_SCHEMA = "https://design-tokens.org/schema.json"` 是字符串常量（schema 标识，不做请求）；无网络/exec |
| `preview.py` | 写本地 `preview.html`（用户显式 `--preview`）；生成 HTML 内含 Google Fonts `preconnect`/样式链接，由浏览器打开预览页时加载在线字体——**脚本本身不发起网络请求**，离线时字体回退，已在 SKILL.md 移植注记说明 |
| `validate_data.py` | 数据 QA 工具：`from urllib.parse import ...` 仅解析 URL 字符串（正则/域名白名单校验 data/ 里的文档链接与 Google Fonts 许可证记录），不发请求；无子进程/凭据 |

未发现：`requests`/`urllib.request`/`socket`/`subprocess`/`os.system`/`eval`/`exec`/`webbrowser`、对 `~/.claude`、`~/.codex`、`~/.cursor` 等宿主目录的写入、遥测上报、凭据读取或隐蔽下载。

## 上游演进提示

上游为 26 平台多宿主技能（Claude Code/Cursor/Windsurf/Codex/OpenCode/Copilot 等），由 CLI（`npx ui-ux-pro-max-cli init --ai <platform>`）从 `src/` 模板生成各平台 SKILL.md；canonical `.claude/skills/` 版 frontmatter 无 hooks，全部机制依赖 SKILL.md 正文 + Python 脚本，与 DSH 宿主天然兼容。本 bundle 采用 B 型「技能目录注入」路径（skillProvider，rank 600）。上游数据目录随版本演进（`data-provenance.json` 记录来源），后续升级按新 pin commit 整体替换 `skills/ui-ux-pro-max/` 即可。
