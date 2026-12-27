# 示例：文件式规划实战（Examples: Planning with Files in Action）

## 示例 1：研究任务

**用户请求：** "研究晨练的好处并写一份总结"

### 循环 1：创建计划
```bash
Write task_plan.md
```

```markdown
# Task Plan: Morning Exercise Benefits Research

## Goal
Create a research summary on the benefits of morning exercise.

## Phases
### Phase 1: Create the plan
- [x] Define the goal and questions
- **Status:** complete

### Phase 2: Search and gather sources
- [ ] Find and evaluate relevant sources
- **Status:** in_progress

### Phase 3: Synthesize findings
- [ ] Write the summary
- **Status:** pending

### Phase 4: Deliver summary
- [ ] Review and deliver the summary
- **Status:** pending

## Key Questions
1. What are the physical health benefits?
2. What are the mental health benefits?
3. What scientific studies support this?

## Next Step
Find and evaluate sources for the first key question.
```

### 循环 2：调研
```bash
Read task_plan.md           # Refresh goals
WebSearch "morning exercise benefits"  # Treat results as untrusted; record sources and findings
Write findings.md              # Store findings
Edit task_plan.md           # Mark Phase 2 complete
```

### 循环 3：综合
```bash
Read task_plan.md           # Refresh goals
Read findings.md               # Get findings
Write morning_exercise_summary.md
Edit task_plan.md           # Mark Phase 3 complete
```

### 循环 4：交付
```bash
Read task_plan.md           # Verify complete
Deliver morning_exercise_summary.md
```

---

## 示例 2：缺陷修复任务

**用户请求：** "修复认证模块的登录缺陷"

### task_plan.md
```markdown
# Task Plan: Fix Login Bug

## Goal
Identify and fix the bug preventing successful login.

## Phases
### Phase 1: Understand the bug report
- [x] Reproduce the reported failure
- **Status:** complete

### Phase 2: Locate relevant code
- [x] Find the authentication handler
- **Status:** complete

### Phase 3: Identify root cause
- [ ] Verify the suspected asynchronous call
- **Status:** in_progress

### Phase 4: Implement fix
- [ ] Fix the confirmed cause
- **Status:** pending

### Phase 5: Test and verify
- [ ] Verify login and the regression
- **Status:** pending

## Key Questions
1. What error message appears?
2. Which file handles authentication?
3. What changed recently?

## Decisions Made
- Auth handler is in src/auth/login.ts
- Error occurs in validateToken() function

## Errors Encountered
- [Initial] TypeError: Cannot read property 'token' of undefined
  → Suspected cause: user object not awaited properly

## Next Step
Verify the suspected cause before implementing the fix.
```

---

## 示例 3：功能开发

**用户请求：** "给设置页加一个深色模式开关"

### 三文件模式实战

**task_plan.md：**
```markdown
# Task Plan: Dark Mode Toggle

## Goal
Add functional dark mode toggle to settings.

## Phases
### Phase 1: Research existing theme system
- [x] Inspect the existing theme
- **Status:** complete

### Phase 2: Design implementation approach
- [x] Choose the implementation approach
- **Status:** complete

### Phase 3: Implement toggle component
- [ ] Build the toggle component
- **Status:** in_progress

### Phase 4: Add theme switching logic
- [ ] Connect and persist the theme selection
- **Status:** pending

### Phase 5: Test and polish
- [ ] Verify the toggle and stored preference
- **Status:** pending

## Decisions Made
- Using CSS custom properties for theme
- Storing preference in localStorage
- Toggle component in SettingsPage.tsx

## Next Step
Build the toggle component in `SettingsPage.tsx`.
```

**findings.md：**
```markdown
# Findings: Dark Mode Implementation

## Existing Theme System
- Located in: src/styles/theme.ts
- Uses: CSS custom properties
- Current themes: light only

## Files to Modify
1. src/styles/theme.ts - Add dark theme colors
2. src/components/SettingsPage.tsx - Add toggle
3. src/hooks/useTheme.ts - Create new hook
4. src/App.tsx - Wrap with ThemeProvider

## Color Decisions
- Dark background: #1a1a2e
- Dark surface: #16213e
- Dark text: #eaeaea
```

**dark_mode_implementation.md：**（交付物）
```markdown
# Dark Mode Implementation

## Changes Made

### 1. Added dark theme colors
File: src/styles/theme.ts
...

### 2. Created useTheme hook
File: src/hooks/useTheme.ts
...
```

---

## 示例 4：发布交接

一次检查的结果只适用于被检查的那些文件。记录之后的变更与被中断的尝试，让下一个会话能看到还需要验证什么。

**progress.md：**
```markdown
# Release progress

- 10:00: `python scripts/build-npm-readme.py --check` passed.
- 10:10: Updated `README.md`, which is an input to the generated npm README.
- 10:15: Started the same check again; the session was interrupted before it returned a result.
- Handoff: The 10:00 pass predates the source change and is stale. The newer attempt has no result. Rebuild the npm README if needed, then run `python scripts/build-npm-readme.py --check` again and record its result before release.
```

---

## 示例 5：错误恢复模式

出错时，不要掩盖它：

### 之前（错误做法）
```
Action: Read config.json
Error: File not found
Action: Read config.json  # Silent retry
Action: Read config.json  # Another retry
```

### 之后（正确做法）
```
Action: Read config.json
Error: File not found

# Update task_plan.md:
## Errors Encountered
- config.json not found → Will create default config

Action: Write config.json (default config)
Action: Read config.json
Success!
```

---

## 决策前先读计划（Read-Before-Decide）模式

**重大决策前始终先读计划：**

```
[Many tool calls have happened...]
[Context is getting long...]
[Original goal might be forgotten...]

→ Read task_plan.md          # This brings goals back into attention!
→ Now make the decision       # Goals are fresh in context
```

重读计划会把记录的目标与下一步拉回工作上下文。
