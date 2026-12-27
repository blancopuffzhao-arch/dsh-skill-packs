# 热门 Skill → DSH 插件 批量移植流水线（模板）

> 基于首个移植实例 `dsh-plugin-planning-with-files`（2026-12-28，DSH 0.3.0-rc.3）沉淀。
> 适用对象：A 型（纯 Markdown 单 skill）与 B 型（skill + 参考文件/脚本）候选；C 型（依赖 CLI/MCP/常驻服务）超出本模板范围，参考 dsh-doc 的 `templates/mcp` 与 `references/tool-design.md`。

## 标准步骤清单

### 步骤 0：候选评估（人工，30 分钟/个）

- [ ] 六维核查（沿用 github-sourcing 框架）：star ≥1k、近 6 个月活跃、LICENSE 明确、维护者信誉、issues 质量、文档/安装脚本安全。
- [ ] **LICENSE 判定（红线）**：
  - MIT/Apache-2.0/BSD → 可复制，保留 LICENSE 全文 + 署名；
  - 无 LICENSE → 只能重写实现，禁止复制内容；
  - CC-BY-SA-4.0 → 传染性，整包须同协议开源，Pro 收费版不可行。
- [ ] 类型判定：A 纯指令 / B 带参考+脚本 / C 带 CLI/MCP/服务。
- [ ] 记录：仓库 URL、star 数、license、维护者。
- [ ] 安全审查：skill 内有无网络上传、遥测、凭据读取；脚本型 skill 逐脚本过一遍（重点 curl/wget/eval/exec）。

### 步骤 1：获取上游并 pin 版本（可脚本化 ✅）

```sh
git clone --depth 1 <repo-url> /tmp/<name>-upstream
git -C /tmp/<name>-upstream log -1 --format='%H %ci'      # 记录 commit hash
git -C /tmp/<name>-upstream describe --tags               # 记录 tag
```

- 定位 canonical skill 目录：通常 `<repo>/skills/<name>/`，也常见 `.claude/skills/<name>/`、`.cursor/skills/<name>/`。仓库内多份拷贝（多宿主适配）时以仓库根 `skills/` 下为准，并把该决策写进 UPSTREAM.md。
- 核对 LICENSE 文件存在且条款与评估一致；复制到 bundle 根。

### 步骤 2：frontmatter 映射与内容处理（半自动 ⚠️）

frontmatter 规则（DSH 约束，见 `docs/subsystems/skills.md`）：

- `name`：**kebab-case**（`^[a-z0-9]+(?:-[a-z0-9]+)*$`），与目录名一致；
- `description`：**≤500 字符**（`catalogDescriptionMaxLength` 默认 500），只写路由性描述——上游长描述必须精炼，不能原样搬；
- 可选 `user-invocable` / `disable-model-invocation`（默认均 true）；
- **删除 Claude 专有 `hooks`、`allowed-tools` 等 frontmatter**（宿主元数据，非技能语义；DSH 不消费）；
- 正文中 Claude 斜杠命令、宿主钩子行为按原文翻译保留（它们是上游实质），在移植注记里说明哪些宿主能力 DSH 不具备。

内容翻译：

- 中文为主、保留英文术语（task_plan.md、phase、Next Step、PLAN_ID…），**不得改动语义**；
- 代码块、CLI 参数、环境变量、状态标记（`### Phase N: Name`、`**Status:** pending` 等）**原样保留**；
- 模板文件若被 checker 脚本按英文标记解析（如 check-complete），**不翻译**，原样复制；
- 脚本（.sh/.ps1/.py）原样复制并保留可执行位；README 注明执行前提（shell/Python 版本）。

### 步骤 3：打包（可脚本化 ✅，骨架生成器）

标准 bundle 结构（全部必填项见 dsh-doc `references/host-plugin.md`）：

```
<name>/                        # 目录名 = npm 包名
├── package.json               # dsh.bundle.patch 指向 cordis.patch.yml；engines.dsh ^<运行版本>
├── cordis.patch.yml           # - insert: [{ id: <kebab-id>, name: <包名> }]
├── index.js                   # export function apply(ctx)；export const inject = ['skills']
├── locale/en.json|zh.json     # meta.title/description/detail
├── docs/DETAIL.md             # 详情页（<1 MiB）
├── icon.svg                   # 原创图标 36×36，≤256 KiB（勿用上游 logo）
├── README.md                  # 上游链接 + commit hash + MIT 署名 + 安装 + 场景
├── UPSTREAM.md                # 溯源与加工记录（保真审计）
├── LICENSE                    # 上游 MIT 全文
└── skills/<name>/             # 技能目录（SKILL.md + 参考文件 + templates + scripts）
```

- 运行版本获取：`cordis_inspect Runtime.getVersion`（0.3.0-rc.3 → `"engines": {"dsh": "^0.3.0-rc.3"}`，prerelease 必须精确复制）。
- `index.js` 模板要点（零依赖，参照 dsh-skill-office 实现）：
  - `rank: 600`（= `BUNDLED_SKILL_RANK`，硬编码避免引入依赖）；
  - `source: 'bundled'`；`resourceBase: { kind: 'directory', path: <技能目录> }`；
  - `list()` 返回候选数组（complete 简写）；`get()` 剥掉 rank/locator 后返回 `{...summary, content}`；
  - 读失败按 ENOENT（持久）→ 空目录 + 一次告警；其他错误 → 让观察不完整（或 omit）。
- 打包校验（步骤 4 前）：`node --check index.js`、JSON.parse 各 locale、frontmatter name/description 校验、icon 尺寸、`files` 覆盖运行时文件。

### 步骤 4：安装验证（可脚本化 ✅）

1. `plugin_manager list_plugins` 记录当前 profile 基线。
2. `plugin_manager install_bundle`（target = bundle 目录绝对路径）。记录返回的 **`application` 字段与 `nextStep`**：
   - `applied` → 生效，无需重启；
   - `restart-required` → 记录原因，按 nextStep 处理；
   - `already-installed` → 不重载；改文件后对插件行 `set_plugin enabled: true` 触发重组合；
   - `failed`/`incompatible-version` → 修正（版本范围写错就改 engines.dsh，不要申请版本豁免）。
3. 用 `cordis_inspect` 确认插件行已挂载；确认 skills catalog 中出现技能名。
4. 恢复测试期间改动的用户状态；安装失败重试 ≤2 次，如实记录。

### 步骤 5：发布（人工）

- README 顶部「移植自 <上游仓库>（原仓库链接）」+ MIT 署名；UPSTREAM.md 含 commit/tag/加工记录。
- 发布渠道：仓库目录 → GitHub（star-history 徽章）→ awesome 目录收录（JackyST0/awesome-agent-skills 门槛 512 ⭐）。
- 同步更新本模板的「坑点」小节。

## 自动化空间

| 步骤 | 可脚本化 | 说明 |
|---|---|---|
| clone + pin | ✅ | 纯 git 命令；输出 commit/tag 到 UPSTREAM.md 头部 |
| license 检查 | ✅ | 本地 LICENSE 文本探测 + GitHub API license 字段 |
| frontmatter 校验 | ✅ | 小型 node 脚本：kebab-case、description 1..500、YAML 可解析 |
| 骨架生成 | ✅ | scaffold 脚本按模板渲染 package.json/cordis.patch.yml/index.js/locale/icon 占位 |
| 内容翻译 | ⚠️ 半自动 | LLM 翻译 + 人工复核；代码块/命令/状态标记用围栏保护，翻译后 diff 校验非代码行数一致 |
| 打包校验 | ✅ | node --check、JSON.parse、文件清单核对、icon 尺寸 |
| 安装验证 | ✅ | plugin_manager + cordis_inspect 序列脚本化，输出 application/nextStep 报告 |
| 安全审查 | ⚠️ 半自动 | 脚本静态扫描（网络/凭据/exec）+ 人工复核 |
| 发布 | ❌ | 人工（合规署名、社区渠道） |

## 首个实例（planning-with-files）实测坑点

1. **"纯 Markdown"假设会过期**：上游 v3.36.3 已是多宿主适配仓库，SKILL.md 依赖 scripts/，frontmatter 带 Claude hooks 大段命令。对策：技能目录整体搬运 + hooks 剥离 + 文档翻译、脚本模板原样；UPSTREAM.md 记录"上游自带原生 DSH 插件"这一事实，避免重复造轮子。
2. **DSH 无生命周期钩子注入**：A 型 skill 包不会自动把计划上下文注入会话。SKILL.md 里显式加「移植注记」要求模型主动读文件；若产品需要自动注入/命令/工具，那是 C 型深集成（参考上游 `.dsh/packages/dsh-planning-with-files` 实现）。
3. **description 上限 500 字符**：上游描述多为 3 段长文，必须精炼；同时仍要保留路由触发词。
4. **模板文件别翻译**：checker 脚本按英文 `### Phase N` / `**Status:**` 标记解析，翻译模板 = 破坏校验。
5. **本地目录安装是链接**：`files` 不过滤链接目录；改 bundle 后 `set_plugin enabled: true` 重载（HMR）。
6. **engines.dsh 用 prerelease**：`^0.3.0-rc.3` 而非 `^0.3.0`（后者拒绝 0.3.0-rc.3）。
7. **rank=600（BUNDLED_SKILL_RANK）**：用户本地同名 skill（rank 400/500）会优先于 bundle——这是设计行为，README 说明即可。

## 移植前必读

- dsh-doc 技能：`references/plugin-development.md`、`references/host-plugin.md`、`references/dsh-version.md`、`references/artwork.md`
- DSH 源码参考实现：`packages/skill/skill-office/src/index.ts`（打包技能 provider 范本）
- 项目调研：`docs/research/skills-to-plugins.md`（候选表、A/B/C 型判定、法律红线）
