# Humanizer（人味润色）

> DSH 插件 `dsh-plugin-humanizer` 详情页（bilingual detail）。

## 这是什么 / What it is

一个按需加载的 **DSH 技能（skill）**，移植自开源项目 [blader/humanizer](https://github.com/blader/humanizer)（MIT License，commit `772ddef`，tag `v5.0.2`）。

核心方法：以「对读者的作用」为判据改写英语散文，让它听起来像作者本人写的，同时不改变原意。技能给出 26 类 AI 痕迹的识别与改写规则（A 铺垫代替陈述、B 规则化节奏、C 夸大与借势、D 格式、E 聊天残留、F 错误读者），并区分「要保护的内容」（引语、论断、数字、结论力度）与四种返回模式。

A skill that rewrites AI-sounding prose so it reads like the writer, without changing the meaning. Twenty-six patterns of AI tells with before/after examples, an explicit list of protected content, and four response modes (rewrite, show edits, review only, edit files).

## 适用场景 / When to use

- 改写邮件、公告、说明、博客、回复等带 AI 腔的文字
- 审校已有文本中的 AI 痕迹（not-X-but-Y、单行收尾、强行三段式、破折号滥用等）
- 触发词：去 AI 味、润色、人味、humanize、改写得更自然

## 用法 / Usage

1. 安装后技能名 `humanizer` 会出现在会话技能目录中，模型可按需调用 `skill({ name: "humanizer" })`。
2. 直接粘贴文本或指定文件即可；技能要求「读完整文件、只改散文、保留代码/命令/路径/数据」。
3. 纯指令技能，不依赖脚本、网络或外部服务。

## 限制 / Limitations

- 技能正文与示例以英语文本为对象；对中文写作按同一套原则类比执行。
- 上游 frontmatter 的 `license`/`metadata` 元数据在移植时移除（版本信息见 UPSTREAM.md）；技能语义未改动。

## 署名 / Attribution

上游：blader/humanizer，MIT License，Copyright (c) 2025 Siqi Chen。完整文本见 [LICENSE](../LICENSE)，溯源与加工记录见 [UPSTREAM.md](../UPSTREAM.md)。
