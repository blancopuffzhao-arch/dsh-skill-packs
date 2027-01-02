# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/KKKKhazix/khazix-skills
- 移植基准：commit `ccc441b85914c02d72455ab00bbe0e79b755dcb3`，提交时间 2026-12-26 08:48:21 +0000（默认分支 `main`，无 tag），提交说明 `按任务写目标、按语境校稿，盘点规则时识别软链接 (#120)`
- License：MIT，Copyright (c) 2026 数字生命卡兹克（全文见本包 `LICENSE`；`skills/aihot/LICENSE` 为同一上游 MIT 副本）
- 上游规模：7 个技能 + `.claude-plugin/marketplace.json`（Claude Code 插件清单）、仓库级 README（中/英）

## 安全审查（skill-installer 七类，逐文件）

用 skill-installer 的原版正则（`tools/security.js` 的 7 个 pattern）对上游全部文本文件扫描：**0 命中**。另做人工复核：

| 文件 | 复核结论 |
|---|---|
| `agent-cast/cast.py`（2059 行） | subprocess 全部列表参数、无 `shell=True`、无 eval/exec/os.system、无网络库引用；只写自身配置 `~/.config/agent-cast/`（不含密钥）、只删自身配置与临时探测目录 |
| `aihot/install.sh` | 宿主安装器：从 aihot.news 下载运行时包并写 `~/.agents/skills`、`~/.claude` 软链 —— **不随包分发**（宿主专有安装器红线） |
| `neat-freak/scripts/audit-inventory.sh` | 只读盘点（`GIT_OPTIONAL_LOCKS=0`），列路径不跟进目录链接，不写不删 |
| `hv-analysis/scripts/md_to_pdf.py` | 只读入 Markdown、写出 HTML/PDF；无 shell/eval/网络 |
| `storage-analyzer/scripts/scan.py` | 严格只读（du/df/os.scandir 统计），无任何写操作 |
| `storage-analyzer/scripts/build_report.py` | 注入 JSON 生成静态 HTML；`<` 转义防 XSS |
| `storage-analyzer/scripts/server.py` | 127.0.0.1 + 随机 token + Host 校验防 DNS-rebinding；三套白名单（rm/trash/open）；拒绝主目录、数据根目录、链接、`.git` 项目目录；osascript 参数经 `json.dumps` 引号转义；无网络上传 |
| `storage-analyzer/assets/report_template.html` | 前端仅向本地服务 POST（相对地址），无外联 |

结论：7 个技能全部通过，无剔除项。修改仅限「宿主安装器/元数据不随包分发 + frontmatter 精简」。

## 收录取舍（Subset selection）

上游 7 个技能**全部收录**（覆盖面完整、彼此互补：协作/资讯/研究/写作/委派/收尾/体检）。

不随包分发的文件（宿主适配层，非技能语义）：

| 排除项 | 理由 |
|---|---|
| `aihot/install.sh`、`aihot/manifest.sha256` | 宿主安装器与运行时包验签清单：写 `~/.claude`/`~/.agents` 软链、下载并替换 skill 目录。DSH 由插件管理器安装，不随包 |
| `aihot/agents/openai.yaml` | Codex CLI 宿主元数据（`interface.*`），DSH 不消费 |
| `aihot/README.md`、`agent-cast/README.md` | Claude Code/Codex 安装说明（含 `ln -s ~/.claude/skills` 命令） |
| `.claude-plugin/marketplace.json`、仓库 README | Claude Code 插件清单与仓库说明，不随包 |
| `aihot/.gitignore` | 上游仓库忽略项（`.aihot-actor-id` 等），无技能语义 |

## 移植加工记录

| 项目 | 处理 |
|---|---|
| 各 `SKILL.md` frontmatter | 统一精简为固定形状：`name`（与目录一致）、`description`（单行、双引号、≤500 字，由上游多行/折叠描述精炼）、`user-invocable: true`。上游 `aihot` 的 `license:`/`metadata:`、`neat-freak` 的 `metadata:`、`hv-analysis`/`khazix-writer` 的多行 `description: \|`、`storage-analyzer`/`neat-freak` 的折叠 `description: >` 全部剥离/改写 |
| 各 `SKILL.md` 正文 | 中文原文保留（上游本身就是中文），顶部增加「DSH 移植注记」（上游 commit + 宿主映射说明）；正文语义未改动 |
| 脚本与参考文件 | **原样复制**（含可执行位）：`cast.py`/`agents.json`/`scenes/`、`md_to_pdf.py`/`schema.json`、`audit-inventory.sh`、`scan.py`/`build_report.py`/`server.py`/`assets/`、各 references |
| Claude→DSH 映射 | ① `~/.claude` 安装命令不随包（见上表）；② `leader` 的 `/goal`（Codex）→ DSH `create_goal` 工具（移植注记说明）；③ `neat-freak/references/agent-paths.md` 保留各平台真实路径（跨平台速查文档性质，非安装指令），追加「DeepSeek Harness（DSH）」条目（`$DSH_HOME/skills`、`.dsh/skills`、插件 skills、AGENTS.md 约定）；④ 其余 `claude` 出现均为 agent-cast 的**编排目标成员名**（语义就是调度 Claude Code），不改写 |
| `agent-cast` 在 DSH 下 | 上游 `agents.json` 已内置 `dsh` 成员（`dsh --profile acp`），DSH 既是主助手也可被其他主助手调度；沙箱内 `test`/`run` 需申请出沙箱（原文保留） |

## 声明

- 上游 MIT 许可与署名完整保留（根 `LICENSE` + `skills/aihot/LICENSE`）。
- `aihot` 的数据来自 aihot.news 服务（MIT 只覆盖 skill 文件本身，服务条款见 aihot.news/terms）——按上游原文保留。
- 本包包装代码（bundle 元数据/icon/文档）为 MIT。
