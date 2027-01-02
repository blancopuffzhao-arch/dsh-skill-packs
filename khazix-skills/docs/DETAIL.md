# 卡兹克技能集（dsh-plugin-khazix-skills）

> **来源**：移植自 [KKKKhazix/khazix-skills](https://github.com/KKKKhazix/khazix-skills)（作者数字生命卡兹克，MIT License，约 25k 星）；移植基准 commit `ccc441b85914c02d72455ab00bbe0e79b755dcb3`（2026-12-26）。上游 LICENSE 全文保留在本包根目录与 `skills/aihot/LICENSE`；加工记录见 [UPSTREAM.md](UPSTREAM.md)。

七个技能覆盖「多模型协作 → 资讯 → 研究 → 写作 → 委派 → 知识收尾 → 系统体检」：

| 技能 | 一句话 | 形态 |
|---|---|---|
| `agent-cast` | 让本机其他 AI 助手（Codex/Claude/Gemini 等）出方案、审改动；DSH 也可作为成员被调度 | 指令 + `cast.py`（Python 3.9+ 零依赖）+ 场景 |
| `aihot` | 实时查询 aihot.news 的中文 AI 资讯（匿名只读、无 API Key） | 指令 + 外部服务 |
| `hv-analysis` | 横纵分析法深度研究：纵轴历史因果 × 横轴竞品对比 → 交汇判断，默认交付 PDF 报告 | 指令 + `md_to_pdf.py` + 取证清单 |
| `khazix-writer` | 卡兹克公众号长文写作方法：HKR 选题质检、五原型、风格内核、四层质检 | 纯指令 + 三份风格参考 |
| `leader` | 把一句话想法拆成 agent 能独立跑完的目标任务书（DSH 对应 `create_goal`） | 纯指令 + 任务书写法参考 |
| `neat-freak` | 洁癖式知识收尾：文档/规则/记忆对齐到代码与线上现状 | 指令 + 只读盘点脚本 + 平台路径速查 |
| `storage-analyzer` | macOS/Windows/Linux 只读存储分析，三级分类 + 交互式 HTML 清理报告 | 指令 + Python 3 标准库脚本 |

## 用法 / Usage

安装后七个技能进入会话技能目录，模型按需调用 `skill({ name: "..." })`，用户也可显式点名。`agent-cast`、`hv-analysis`、`storage-analyzer` 会运行随包脚本：脚本均无网络上传、无 shell 注入，`storage-analyzer` 的删除服务只绑定 127.0.0.1 + 随机 token，且需用户逐项授权。

## 安全与取舍 / Security notes

- 上游 7 个技能全部通过 skill-installer 七类安全审查（无管道执行、无远程代码加载、无 eval+URL、无凭据读取、无宿主配置目录写入、无 .env 引用、无路径穿越/符号链接缺陷）。
- 未随包分发：`aihot/install.sh`（宿主安装器，写 `~/.claude`/`~/.agents` 软链）、`aihot/agents/openai.yaml`（Codex 宿主元数据）、各技能 README 中的宿主安装说明、`.claude-plugin/marketplace.json`。
- `~/.claude` 等引用仅保留在 `neat-freak/references/agent-paths.md` 的跨平台路径速查中（文档性质，已追加 DSH 条目）。
