# Skill installer（技能安装器）

把 GitHub 上的 DSH 技能仓库安全地装进本机，并全程锁版本、可审计、可回退。

## 功能

插件在智能体的工具目录里注册四个工具（均输出结构化 JSON + 人类可读摘要）：

| 工具 | 作用 |
| --- | --- |
| `skill_install` | 从 `owner/repo[@tag]` 或完整 GitHub URL 安装技能；`dry_run: true` 时只预览不落盘 |
| `skill_list` | 按 scope 列出已装技能，逐文件校验 sha256，报告 untracked/被篡改/缺失 |
| `skill_update` | 对指定技能或 `all` 重新解析锁定的 ref，拉到新 commit 前重新校验与审查 |
| `skill_remove` | 只删除 `skills-lock.json` 中记录的清单文件，清空目录后移除锁条目 |

参数 `scope`：`user`（默认，写入 `$DSH_HOME/skills`，DSH 自身技能扫描器的 user-dsh 根）或 `project`（写入当前工作目录 `.dsh/skills`，project-dsh 根）。安装后无需重启，DSH 的技能目录监视器会自动发现新技能。

## 安装流程（每次安装/更新）

1. **锁版本**：先通过 GitHub API 把 tag/分支解析到具体 commit SHA，再按 SHA 下载 codeload tarball；
2. **定位技能**：接受仓库根 `SKILL.md`、`skills/<name>/SKILL.md`，或 monorepo bundle 布局 `<bundle>/skills/<name>/SKILL.md`（一个仓库可装多个技能）；
3. **frontmatter 校验**：name 必须 kebab-case，description 1..500 字符，可选字段白名单（`whenToUse`、`disable-model-invocation`、`user-invocable`、`metadata`），DSH 已弃用的旧字段直接报错；
4. **安全审查**：所有文本文件过一遍静态模式审查，命中即整体拒绝（详见下文安全模型）；
5. **落盘**：写入技能目录，逐文件记录 sha256 到锁文件 `skills-lock.json`（含来源、commit、时间戳、许可状态、文件清单）；
6. **无 LICENSE**：警告但允许，许可缺失状态记入锁文件。

## 安全模型

- **审批守卫**：`skill_install` / `skill_update` / `skill_remove` 的任何非 dry-run 调用都会经过 `tools/pre-execute` 审批（ask），提示文本标明将修改的目录；`skill_list` 与 dry-run 只读、免审批。
- **静态审查**（启发式，不是沙箱）：拒绝包含以下模式的脚本——下载远程内容并管道进 shell/解释器（`curl|sh` 等）、`iex`/`eval`/`new Function` 执行远程内容、读取凭据文件（`id_rsa`、`.netrc`、`credentials.json` 等）、读取或写入宿主配置目录（`~/.claude`、`~/.codex`、`~/.cursor`、`~/.ssh` 等）、引用 `.env` 文件。
- **归档边界**：tar 解包拒绝绝对路径、`..` 穿越、符号/硬链接；压缩包与解压体积设上限。
- **删除最小化**：remove/update 只删除锁清单内的文件且逐路径复核（锁文件视为不可信输入），额外文件一律保留并在结果中警告。
- **零依赖**：只用 Node 内置 fetch/zlib/fs/crypto，无第三方包，供应链面最小。

## 已知限制

- 静态审查是启发式：可以通过改写绕过，技能脚本真正执行时仍受 DSH 自身的审批与沙箱约束；
- 只支持 GitHub 公开仓库（API + codeload）；私有仓库、其他托管平台不在 MVP 内；
- 网络直连 `api.github.com` / `codeload.github.com`，未走代理配置。

## 路线图

- 付费/私有 Pro 技能的签名校验与分发通道（dsh-skill-packs 生态的"水龙头"位）
- 按 commit 回滚（`skill_install` 指定历史 ref 重装）
- GitHub Releases 元数据（stars、更新检查）与锁文件 diff 视图
- 多来源支持（GitLab、本地目录、npm 包）

详见仓库 README 与 `test/` 下的单元测试。
