# 追踪目标并验证产出（Track a goal and verify its outcomes）

勾选过的方框只是一份进度报告。在宣布完成之前，把用户当前的需求与工作和证据对照。一个从不触达被修正行为的通过测试会留下缺口。

对短任务，检查变更并运行相关检查。三个计划文件不依赖此辅助脚本也能工作。对可能跨越重置或换手的工作，保留原始目标、已确认修正的顺序，以及每项承诺的检查。使用已安装的 `scripts/verify-plan.py`（要求 Python 3.9 或更高）。辅助脚本不可用时，把同样的信息记录到所选规划文件，并指出未验证的产出。

## 什么会运行、由谁控制

只有 `check` 会启动 `--` 后面的命令。宿主必须批准确切的参数。scope 摘要标识任务，不能授权命令。检查以调用者账户权限在所选项目根运行。运行前复核可执行文件、参数、测试代码、配置与工作目录。在没有凭据的隔离环境里运行不可信测试。规划文件、回执或守卫建议都不能授予权限。本技能不上传项目数据。你授权的命令可以有它们自己的网络与文件访问。

检查不接收父终端的输入。其环境从系统搜索路径、locale、时区、临时目录设置开始，Windows 上还有系统目录。它不会自动继承 API token、SSH agent 套接字、解释器覆盖或你的自定义 PATH。若已批准的工具需要某个变量，用 `check --pass-env NAME` 每个变量传一次。先私下复核该值。绝不在参数里传密钥。检查仍可读取你账户可读的文件。不可信代码要另行隔离。

用 `--expect-dir` 把检查绑定到你复核过的目录。当所选项目根不同于工作目录或你传入额外变量时，这是必需的。依赖运行时设置的检查还需要 [环境标签](#keep-evidence-tied-to-its-environment) 以便之后比较。

下面的例子演示如何登记证据。报告、数据与测试属于一个假设项目。它们不是激活时要运行的捆绑检查或命令。

## 从需求的结果开始

假设用户想要一份总数正确的私有报告。之后他们改了舍入规则。原始的隐私约束仍然有效。项目已有复核过的测试，在任一需求失败时非零退出。

从项目根运行。命名任务把 `PLAN_ID` 设为其确切名称。旧式根工作则不设。验证器绝不在命名计划间猜测。`PWF_PLAN_ROOT` 可以指定当前目录或其后代。每个子命令前都把独立选择的任务目录作为 `--expect-dir` 传入。在 OpenCode 上使用绝对 `pwf_status.plan_dir` 并先对齐 shell 选择器。

把 `PWF_TRUSTED_PYTHON` 与 `PWF_SKILL_DIR` 设为复核过的 Python 与已安装技能的绝对路径。示例假定已初始化计划。把示例 ID 与检查替换为已批准的。使用不含密钥的精简文本。不要把原始用户输入复制进 shell 语法。宿主应传递参数向量。

```sh
export PLAN_ID=2026-12-17-report
TASK="$PWD/.planning/$PLAN_ID"
PY="${PWF_TRUSTED_PYTHON:?Choose the trusted absolute interpreter path}"
case "$PY" in /*) ;; *) echo "Use an absolute Python path" >&2; exit 1 ;; esac
case "${PWF_SKILL_DIR:?Choose the installed skill directory}" in /*) ;; *) echo "Use an absolute skill path" >&2; exit 1 ;; esac

"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json init totals privacy --goal "Private report with accurate totals"
```

把返回的 `scope` 摘要与预期产出 ID 保存在控制宿主或可信会话状态里——在智能体可编辑工作区之外。示例中 `SCOPE` 就是那个独立保留的值。恢复时不要悄悄采用不同的摘要。摘要标识该任务及其已接受的历史。它不能认证写入者。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" check privacy --scope "$SCOPE" --input report.html --input tests/privacy.py -- "$PY" -I tests/privacy.py
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" check totals --scope "$SCOPE" --input report.html --input data.csv --input tests/totals.py -- "$PY" -I tests/totals.py
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy
```

## 继续之前记录修正

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json correct totals --scope "$SCOPE" --text "Round each line to cents before summing."
```

复核返回的历史并保留新摘要。旧的 totals 检查仍描述它测试过的字节。它无法覆盖新的舍入规则。给修正一个可区分的示例。两笔 1.004 各自舍入到 1.00，所以期望总和是 2.00。对合并金额舍入会得到 2.01。检查新产出前把该用例加进已授权的测试。保留 privacy 测试。若其任何输入变化，也重跑它。

- `correct links --add --text "All internal links must resolve" --scope "$SCOPE"` 添加新的必需产出。
- `retire links --text "User dropped link validation" --scope "$SCOPE"` 显式退役一个。保留原始内容与原因。绝不要只因为检查失败就退役工作。至少保留一个产出。退役的 ID 不能复用。
- `brief` 读取原始目标与按序变更，不运行检查、不读测试输入。按顺序应用变更。较新的指示只替换它改变的部分。行动前把冲突的笔记与实时需求对齐。任务或 scope pin 不一致时停止。
- `--json status` 显示每个产出的证据。对追踪目标，`checks` 汇总最近的软件检查，`pending` 列出失败、过期或未覆盖当前规则的检查。仅计划编辑会置 `plan_changed`，不使未变化的软件检查失效。用户想要的变更必须用 `correct` 或 `retire` 记录。已保存的批准绝不授权新动作。

结果可以同时是 `checks: passed` 与 `verified: false`。例如早前的 totals 测试通过，但新舍入规则仍需检查。看 `pending`、每个产出的 `status` 与 `revision_matches`。旧字段 `covers_current_rule` 仍是版本匹配的别名。匹配表示该尝试属于该版本。它仍可能失败、过期或缺用例。

自动恢复可以在受支持的 Claude 与 Codex 路径上把有界目标记录纳入所选规划上下文。恢复重要工作前重读三个规划文件与 `brief`。若记录的尝试失败、被中断或尚未覆盖某修正，提醒会标出该缺口而不打开项目输入。它绝不认证通过。其他宿主可以调用同一 CLI。辅助脚本不查阅聊天历史。

## 处理追加的需求

假设用户还要一份可下载副本。检查私有下载是否已经可用。仅隐私并不禁止下载。把决策记录进现有计划或进度日志。

- 若接受，用 `correct download --add`、描述与已接受 scope 添加产出。保留新 scope，并要求下载文件的检查以及 privacy 与 totals。
- 若用户推迟，记录原因并保持原始工作活动。
- 若访问权限不明且影响交付内容，问清谁能下载。保持该部分开放。

决策未决时，宿主在**每次** guard 调用上传标志，即使每个现有检查都通过。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy --unresolved
```

这个只读调用返回 `action: handoff`、`verified: false` 与 exit 1。它保留现有证据。标志不会被保存。未来的宿主必须再次查阅笔记。清除挂起前添加已接受的产出。不要只因为之前的测试通过就清除它。

`declared_checks_passed` 描述各当前版本已注册检查的情况。`request_coverage` 带标志时为 `unresolved`，否则 `unassessed`。辅助脚本无法发现宿主从未注册的需求。交接时把用户需求与实际输出对照，并给每项需求指出一个检查。区分需要测试的既有功能与仍需实现的功能。

## 从一开始的独立检查

对重要工作，**实现之前**选择一个可区分的示例。从用户需求与公共接口预测结果。若授权了独立评审者，先把需求与已批准夹具交给他们。你也可以自己推导示例。运行前检查拟议的检查。不需要评审服务。

- 准确说出每个限制保护什么。把计数放在表格上方的需求可以保留每个行字段。在空表与有数据的表上测试计数，并比较行本身。只推迟真正的冲突。
- 把规则放在一起测试。若作业先按时间、再按优先级、最后按原始位置，选择前两个字段相同且 ID 逆序的作业。写下它们的确切期望顺序。即使测试通过也读完整断言。实现与测试犯同一错误时一并修正。
- 交接前确认任何未解决的失败与下一步已保存到所选笔记。写入失败时，在范围内重试正确路径。交接不完整时说明缺什么。

对使用该选项的新任务，初始化时包含单独的 review ID。在报告示例中，用以下内容**替代**上面的双 ID 设置。把返回的摘要保留为 `SCOPE`，然后用它运行普通的 totals 与 privacy 检查。既有负责人可以用 `correct review --add` 注册新同意的评审产出，并保留新摘要。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json init totals privacy review --goal "Private report with accurate totals"
# After retaining SCOPE and running both ordinary checks:
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" check review --scope "$SCOPE" --input report.html --input data.csv --input tests/user_examples.py -- "$PY" -I tests/user_examples.py
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy review --independent review
```

在初始工作上运行独立示例，变更后再运行。每次适用的 guard 调用都传 `--independent review`。ID 必须在可信的必需集合里。scope 变更、输入变更、检查被中断或没有 scope 的回执都要求新证据。失败的检查仍需修复。把检查代码、夹具、配置与相关输出作为输入包含进去。修正后再次复核示例。对已知缺口，让受影响的声明保持开放。

guard 拒绝重复命令，即使其追踪输入列表不同。改变 `--input` 影响新鲜度。它不改变实际运行的命令。它无法知道谁写了检查，也检测不出每个等价命令、弱断言或遗漏的承诺。宿主选择可信检查并保护其输入。JSON 在 independent 结果里报告 `independent.id`、`status` 与 `reason`。普通 `status` 与不带该选项的 guard 应用普通证据规则。

## 检查每个要求的修复

若用户要求两个修复与两个回归，在 `progress.md` 里保持两行。每行记录期望行为、实际跑了哪个测试与最近观察。第二个需求到来时保留第一行。代码能用时也要让缺失的测试保持开放。

1. 用有界示例复现每个缺陷。对读取上限，在第一次多余读取时失败，让坏实现无法永远运行。
2. 在最终文件上单独运行新测试。确认目标用例被收集且通过。然后运行聚焦套件。零收集测试、坏导入、超时或进程被杀都让受影响的检查未验证。
3. 当分开的回归证明重要时，使用授权的隔离副本。保持测试不动。只移除一个修复而保留另一个。确认对应测试以预测的原因失败。对另一个修复重复。若无法安全分开，描述限制。绝不要为了做此比较而在用户 checkout 里撤销工作。

对追踪任务，为每个修复注册单独的产出。既有宿主可以用 `correct ID --add` 添加。共享套件若能演示每个行为，可以覆盖多个产出。仅命令名不同证明不了什么。

要更强执行，让可信宿主在开始时注册 `proof` 并提供复核过的项目检查。它应当只在每个必需示例都在最终文件上通过且抓住自己的回归时零退出。此示例中项目拥有 `checks/proof.py` 与隔离比较。把每个相关源文件、测试、夹具与比较输入包含进去。使用已接受 scope，并同样运行 `first` 与 `second` 的普通检查。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" check proof --scope "$SCOPE" --input app.py --input tests/test_fixes.py --input checks/proof.py -- "$PY" -I checks/proof.py
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require first second proof --independent proof
```

guard 检查已声明的证据与其新鲜度。它无法推断测试是否检测特定缺陷。没有可信比较时，报告运行了什么与仍未证明什么。

## 决定是否继续

给 `guard` 可信目录、已接受 scope 与确切的活动产出集合。其结果有两部分。`verified` 描述已声明的证据。`action` 最多推荐一个下一步。不会自动重试或修复。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy \
  --allow fix --allow recheck --steps-left 1 --progress made
```

| 情形 | 动作 |
|---|---|
| 每个必需产出都有当前通过的检查 | 仅对已声明的产出 `finish`。声称完整交付前复核任何手动需求。 |
| 当前适用检查失败且修复获授权 | `fix` 一次，然后再次检查。 |
| 输入变化、规则被修正或检查缺失 | 授权时对适用行为 `recheck`。 |
| 工作被中断、选择不确定、权限或预算缺失、或反复尝试停摆 | `handoff` 并给出缺口、证据与下一个安全动作。重试前检查仍在运行的检查。 |
| 用户说停止 | 传 `--stop`。即使证据全绿它也覆盖续跑。 |

续跑需要正的 `--steps-left`、对该动作的授权与观察到的进展（`--progress made`）或真正不同的基于证据的方法（`--progress new`）。重复同一失败步骤时用 `--progress stalled`。宿主拥有这些事实。工作未完成时的默认行为是交接。

只有从成功的 guard 退出与对预期任务的有效响应才发布正面结果。Exit 0 表示已声明的产出通过。Exit 1 表示证据不完整或有 scope 决定仍开放。Exit 2、缺失响应、超时或数据畸形表示验证不可用。1 与 2 都不允许声称已验证。客户端应把可信裁决与模型行文分开显示。单靠技能无法拦截每个客户端的最终回答。

## 任务被阻塞时

在宿主环境设置 `PWF_GATE_PROGRESS=outcomes` 以忽略门禁计划上的重复报告。共享 shell 与 PowerShell 检查器、Hermes、OpenCode 与 DeepSeek Harness 使用同一规则。第一次续跑请求后，完成阶段或已勾选阶段任务的增加可以再次触发。向 `progress.md` 或工作者账本加行不行。把活动门禁从行计数切换到 outcomes 会在不消耗额外回合的情况下建立基线。阶段上限与宿主限制仍适用。已验证计划上的勾选框变更仍需负责人复核。

启用该选项时，所选计划旁的验证记录会让自动门禁让位——即使记录不可读。追踪工作使用下文显式 guard。静默的钩子不说明工作是否通过。未启用该选项时，通常门禁仍按报告行计数。

假设 totals 检查需要访问私有数据集。记录一次挂起并保留其返回的 `id`。使用[上文设置](#start-with-the-requested-result)中的解释器、技能目录、任务与已接受 scope。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json block totals --scope "$SCOPE" --state pending \
  --reason "Waiting for data access" --prerequisite "Host confirms read access"
```

原生审批用 `pending`、`denied` 或 `expired`，其他前提用 `dependency`。原因里不放凭据与个人信息。每个产出有一个当前挂起。重复同一报告保留其 ID。要替换它，用 `block --blocker ID` 传当前 ID 并记录更新状态。持旧 ID 的工作者不能改变更新的挂起。

挂起开放期间，`check` 拒绝启动该产出。`status` 与 `guard` 都报告阻塞者。别动宿主的审批请求。若单独的 privacy 检查能在公共夹具上运行，先确认其独立性与权限。真实进展后，请求一个下一步。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy \
  --ready privacy --allow recheck --steps-left 1 --progress made
```

guard 可以把 `privacy` 指为 `next_outcome`，同时保持 `totals` 开放。任务停摆时省略 `--progress made`。挂起期间没有就绪产出时，guard 交接。绝不要从计划推断独立性或同意。

只有宿主确认前提后，把 `HOLD` 设为复核过的阻塞者 ID，然后运行

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" resolve totals --scope "$SCOPE" --blocker "$HOLD" --confirmed
```

解决不授予权限，也不能复活早先的通过。再次检查该产出。其他当前结果仍可用。记录阻塞者或绑定环境会把这个任务的验证记录升级到格式 3。共享该记录的所有人使用 3.36.0 或更高版本。较旧的辅助脚本会拒绝它。

### 让证据与其环境绑定

对依赖特定环境的检查，从宿主提供其标识符。包含相关运行时、目标与夹具版本。合成数据与生产数据使用不同标签。

```sh
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" check privacy --scope "$SCOPE" --environment fixture-v2 \
  --input report.html --input tests/privacy.py -- "$PY" -I tests/privacy.py
"${PY:?}" -I -B "${PWF_SKILL_DIR:?}/scripts/verify-plan.py" --expect-dir "${TASK:?}" --json guard --scope "$SCOPE" --require totals privacy --environment privacy=fixture-v2
```

每次 `guard` 或 `status` 调用为每个绑定产出传一个 `--environment ID=LABEL`。缺失或变化的标签让该产出的通过过期。辅助脚本存储所供标签的摘要。它检测不到未声明的环境变化。源文件、夹具与测试继续用 `--input`。可选 Stop 提醒无法提供环境标签，所以验证这些检查要用显式 guard。

### 报告阶段预算

若宿主提供当前阶段的累计 token 数，在 guard 调用上加 `--phase build --measured-tokens 9100 --token-budget 10000`。估算用 `--estimated-tokens`。没有计数时 usage 为 `unavailable`。guard 在 90% 与到达预算时警告。这是调用方提供的快照。它不调用模型，执行留给宿主。

## PowerShell

```powershell
$env:PLAN_ID = "2026-12-17-report"
$py = $env:PWF_TRUSTED_PYTHON
$absolute = if ([IO.Path]::DirectorySeparatorChar -eq '\') { '^[A-Za-z]:[\\/]' } else { '^/' }
if ($py -notmatch $absolute -or $env:PWF_SKILL_DIR -notmatch $absolute) {
    throw "Choose absolute interpreter and skill paths"
}
$root = & $py -I -c "from pathlib import Path; print(Path.cwd().resolve())"
$task = Join-Path $root ".planning/$env:PLAN_ID"
$v = Join-Path $env:PWF_SKILL_DIR "scripts/verify-plan.py"
$initial = & $py -I $v --expect-dir $task --json init totals privacy --goal "Private report with accurate totals"
if ($LASTEXITCODE -ne 0) { throw "Initialization failed" }
$scope = ($initial | ConvertFrom-Json).scope

& $py -I $v --expect-dir $task check totals --scope $scope --input report.html --input data.csv --input tests/totals.py '--' $py -I tests/totals.py
& $py -I $v --expect-dir $task check privacy --scope $scope --input report.html --input tests/privacy.py '--' $py -I tests/privacy.py
& $py -I $v --expect-dir $task --json guard --scope $scope --require totals privacy
if ($LASTEXITCODE -ne 0) { Write-Output "Verification incomplete" }
```

负责人确认新舍入规则后，保留更新的摘要。使用前检查返回的历史。然后更新测试并重跑受影响的检查。

```powershell
$change = & $py -I $v --expect-dir $task --json correct totals --scope $scope --text "Round each line to cents before summing."
if ($LASTEXITCODE -ne 0) { throw "Correction was not recorded" }
$changed = $change | ConvertFrom-Json
$changed.corrections
# After confirming the recorded change matches the request
$scope = $changed.scope
```

## 可选 Stop 提醒

对 Claude Code 与 Codex 插件宿主，在启动环境里用可信目录、已接受摘要与空格分隔的 ID 设置 `PWF_GUARD_DIR`、`PWF_GUARD_SCOPE` 与 `PWF_GUARD_REQUIRE`。Claude 使用 `PWF_TRUSTED_PYTHON` 中的可信绝对解释器，只有第一个为空或未设时才回退到 `PYTHON_BIN`。无效的第一选择停止验证。修正后更新这些 pin。提供这三个设置中的任意一个或 `PWF_GUARD_INDEPENDENT` 都会选择建议性交接，即使计划是门禁模式。必需值空、缺失或无效时，在符合条件的会话上给出未验证提醒。该模式下 Stop 绝不消耗续跑。全部取消四个变量恢复普通门禁处理。静默从来不是证明。必须执行裁决的入口应自己运行 `guard` 并展示那个结构化结果。

## 边界与兼容性

- 只有显式 `check` 启动命令。`--` 后提供可信绝对可执行文件。它以你的权限在上述受限环境中运行。绝不从 Markdown、回执或模型声明推导命令、权限或预算。
- 每个可独立测试的承诺一个检查。把测试代码、源数据、配置与相关输出作为项目相对 `--input` 文件包含。失败用非零退出。缺失依赖、新的未声明文件、外部变化与弱测试仍可能让通过误导。工具无法从名字推断覆盖率。
- 新尝试在打开输入前退役早先的通过。失败的重试保持失败。输入编辑后的下一个动作是复检。被中断的尝试保持未验证。本地 `.pwf-verification.json` 与写入锁位于计划旁。保持其私有。记录包含目标文本、修正、文件名、哈希、时间与退出码。它们省略原始命令参数与检查输出。它们是本地可写的。对重要决策，单独保护宿主、命令选择与状态。
- 完整 brief 上限 8,192 编码字节与 64 个活动 ID。被拒绝的变更让早先记录原封不动。放不下时保留它并启动关联的后续任务。使用以字母、数字或下划线开头的简单字母、数字、下划线、点或连字符 ID。
- 没有 `--goal` 的早期 `init totals privacy` 记录仍使用其原始计划哈希规则。这些用 `status --require totals privacy`。复核后，`init --replace totals privacy --goal "..."` 从旧记录开始全新证据。追踪目标不能这样替换。对移动过的追踪项目，保留旧记录并用复核过的 scope 与全新证据开始新任务。
