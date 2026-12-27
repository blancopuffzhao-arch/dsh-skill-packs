# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/OthmanAdi/planning-with-files
- 移植基准：commit `5a5c5ee6275ea64414b4bb51a2147157fdbb97bd`，tag `v3.36.3`，提交时间 2026-12-27 13:43:15 +0100（master 分支）
- License：MIT，Copyright (c) 2026 Ahmad Adi（全文见本包 `LICENSE`）
- 移植来源目录：`skills/planning-with-files/`（SKILL.md、examples.md、plan-inventory.md、reference.md、verification.md、templates/、scripts/）

## 移植加工记录

| 项目 | 处理 |
|---|---|
| `SKILL.md` | frontmatter 精简为 name/description/user-invocable（Claude 专有 `hooks`/`allowed-tools`/`metadata` 移除）；正文中文翻译，代码块、CLI 参数、环境变量、`### Phase N`/`**Status:**` 标记原样保留；顶部增加「DSH 移植注记」（钩子不注入、需主动读文件） |
| `examples.md` / `plan-inventory.md` / `reference.md` / `verification.md` | 中文翻译为主、保留英文术语；全部代码块与命令原样保留；标题锚点保留英文片段 |
| `templates/*.md`（7 个） | 原样复制。这些是 checker 脚本按英文标题/状态标记解析的格式文件，翻译会破坏 `check-complete` 校验 |
| `scripts/*`（23 个） | 原样复制（含可执行位）。MIT 协议允许再分发 |
| `evals/` | 未随包分发（测试夹具，非技能内容） |

## 上游演进提示

上游在 v3.36.3 已从"纯 Markdown 单 skill"演进为多宿主适配仓库（Claude/Cursor/Codex/OpenCode/Pi/Kiro/Hermes/Dsh 等），并自带一个原生 DSH 插件实现（`.dsh/packages/dsh-planning-with-files`，TypeScript 深度集成：pre-step 注入、write 提醒、compaction 恢复、/pwf 命令与工具）。本 bundle 采用 A 型「技能目录注入」路径（skillProvider），与该原生插件定位互补；批量移植时如目标仓库自带 harness 适配实现，可作为深集成参考。
