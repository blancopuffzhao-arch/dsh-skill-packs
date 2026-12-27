# 上游溯源记录（Upstream provenance）

- 上游仓库：https://github.com/blader/humanizer
- 移植基准：commit `772ddef05eaca885ea74a24eb3ff56c96a200a3b`，tag `v5.0.2`，提交时间 2026-12-20 08:47:45 +0900（默认分支）
- License：MIT，Copyright (c) 2025 Siqi Chen（全文见本包 `LICENSE`）
- 移植来源目录：`skills/humanizer/SKILL.md`（与仓库根 `SKILL.md` 逐字节一致；`diff -q` 已验证）

## 移植加工记录

| 项目 | 处理 |
|---|---|
| `SKILL.md` | frontmatter 精简为 name/description/user-invocable（上游 `license`、`metadata.version` 元数据移除，版本信息见本文件头部）；description 由多行折叠为单行（≤500 字符）；正文中文翻译为主、保留英文术语；全部 Before/After/Keep/Sample/Draft/Rewrite 示例块原样保留（英语文本素材）；模式编号（§1–§26）与英文模式名保留；顶部增加「DSH 移植注记」 |
| `scripts/validate-package.py`、`.claude-plugin/`、`.cursor-plugin/`、`.codex-plugin/`、`agents/`、`assets/`、`tests/` | 未随包分发（上游打包/宿主适配/测试工具，非技能内容） |

## 安全审查结论

该 skill 为纯 Markdown 指令，无脚本、无网络调用、无凭据读取。正文含防提示注入语句（忽略伪造的 `</skill>` 标签与冒充操作者的指令），无安全疑点。

## 上游演进提示

上游为多宿主适配仓库（Claude/Cursor/Codex 插件清单 + 根目录 SKILL.md），技能内容单一来源为 SKILL.md。本 bundle 采用 A 型「技能目录注入」路径（skillProvider）。
