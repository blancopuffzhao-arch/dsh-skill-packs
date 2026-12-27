# dsh-plugin-skill-installer

DSH 技能安装器 —— dsh-skill-packs 生态的**水龙头位**产品。

让 DeepSeek Harness 用户用一条工具调用，就能从 GitHub 拉取任意技能仓库 → 校验 → 安全审查 → 安装到 DSH 技能目录 → 版本锁定 → 支持更新与移除。所有后续技能（含未来的付费 Pro 技能）都经它分发。

## 工具

| 工具 | 参数 | 说明 |
| --- | --- | --- |
| `skill_install` | `repo`（必填）、`scope`、`dry_run` | 安装；dry-run 免审批预览 |
| `skill_list` | `scope` | 列出并逐文件 sha256 校验 |
| `skill_update` | `skill`（必填，可 `all`）、`scope`、`dry_run` | 对比 commit 重新拉取 |
| `skill_remove` | `skill`（必填）、`scope` | 只删锁内清单文件 |

`scope`：`user` = `$DSH_HOME/skills`（DSH 内置扫描器的用户级根，默认）；`project` = `<cwd>/.dsh/skills`（项目级根）。两者都是 DSH 技能发现机制原生支持的目录，安装后无需重启即被发现。

示例：

```
skill_install  repo=blancopuffzhao-arch/dsh-skill-packs@v0.1.0
skill_update   skill=planning-with-files
skill_remove   skill=planning-with-files
```

## 安装流程

1. GitHub API 解析仓库默认分支 / tag → 具体 commit SHA（版本锁定）；
2. 按 SHA 下载 codeload tarball，纯 Node 内置 zlib 解包（无第三方依赖）；
3. 定位技能：根目录 `SKILL.md`、`skills/<name>/SKILL.md`，或 monorepo bundle 布局 `<bundle>/skills/<name>/SKILL.md`（dsh-skill-packs 仓库的发布形态，支持一仓多技能）；
4. frontmatter 校验：kebab-case name、description ≤ 500 字符、可选字段白名单；
5. 安全审查：全部文本文件过静态模式审查，命中即整体拒绝；
6. 写入技能目录 + 原子写锁文件 `skills-lock.json`（来源、commit、时间、许可状态、逐文件 sha256）；
7. 无 LICENSE 时警告但允许，状态记入锁文件。

## 安全模型

- **审批守卫**：三个写工具的非 dry-run 调用走 `tools/pre-execute` 审批（ask），提示注明将修改的目录；读操作与 dry-run 免审批。
- **静态审查**（启发式门禁）：拒绝下载-管道-执行（`curl|sh` 等）、`iex`/`eval`/`new Function` 执行远程内容、读取凭据文件（SSH key/`.netrc`/`credentials.json`）、读写宿主配置目录（`~/.claude`/`~/.codex`/`~/.cursor`/`~/.ssh` 等）、引用 `.env` 的脚本。
- **归档边界**：tar 解包拒绝路径穿越与链接；压缩/解压体积与文件数设上限。
- **删除最小化**：锁文件视为不可信输入，remove/update 逐路径复核后才删，未跟踪文件一律保留。
- **供应链**：零第三方依赖，仅 Node 内置 fetch/zlib/fs/crypto。

## 与 dsh-skill-packs 生态的关系

- [github.com/blancopuffzhao-arch/dsh-skill-packs](https://github.com/blancopuffzhao-arch/dsh-skill-packs) 现有 4 个插件以 bundle 形式随装随用；本插件是**分发层**：skill-packs 仓库里的技能今后以 `skills/<name>/SKILL.md` 布局发布，用户 `skill_install blancopuffzhao-arch/dsh-skill-packs` 一条命令全部装齐；
- 锁文件让"装了哪个 commit"可审计，为后续升级提示、安全公告（CVE 级回溯）与付费 Pro 技能的授权校验打底。

## 目录结构

```
├── package.json          # engines.dsh ^0.3.0-rc.3，零依赖
├── cordis.patch.yml      # bundle patch（插入 skill-installer 行）
├── index.js              # 注册 4 工具 + tools/pre-execute 审批守卫
├── locale/en.json|zh.json
├── docs/DETAIL.md        # 插件详情页
├── icon.svg              # 原创图标（下载箭头 + 卡片 + 审查盾）
├── tools/                # 模块化实现（node --check 可过）
│   ├── constants.js  errors.js  args.js
│   ├── tar.js        github.js   frontmatter.js
│   ├── security.js   lockfile.js installer.js  definitions.js
└── test/                # 零依赖单元测试：node test/run.js
```

## 测试

```bash
node --check index.js && for f in tools/*.js test/*.js; do node --check "$f"; done
node test/run.js   # mock GitHub（本地 fixture），覆盖安装/校验失败/安全拒绝/更新/移除
```

覆盖场景：正常安装（两种布局）、frontmatter 校验失败（名称/未知字段/超长描述）、可疑脚本拒绝、无 LICENSE 警告、dry-run、重复安装拒绝、更新与 up-to-date、更新遇恶意新版本保留旧版、remove 只删锁内文件、锁篡改防穿越、tar 穿越/链接拒绝、list 篡改检测。

## 路线图

- 签名校验与付费 Pro 技能分发（授权 token、来源签名）
- 按 commit 回滚
- Releases 元数据与更新检查
- GitLab / 本地目录 / npm 包来源

## License

MIT（原创实现）。
