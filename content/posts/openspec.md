---
title: OpenSpec 入门：让 AI 编码助手先对齐需求再写代码
slug: openspec
category: 操作手册
excerpt: OpenSpec 是给 AI 编码助手用的规格驱动开发工具：写代码前，先把要做什么写成 Markdown 规格和变更提案，人审过再让 AI 实现。这篇按官方文档整理安装、初始化、目录结构和提案到归档的工作流。
publishedAt: 2025-11-05T01:56:00.000Z
author: renmk
---

> **更正说明（2026-12-18 重写）**：本文旧版把 OpenSpec 写成了“API 接口规范格式”，这是错的。OpenSpec 是面向 AI 编码助手的规格驱动开发（Spec-Driven Development）工具，和 OpenAPI 无关。下文按官方 README 和 openspec.dev 文档重新整理，命令以官方文档为准。

## OpenSpec 解决什么问题

需求只存在于聊天记录里时，AI 编码助手每次理解的可能都不一样，结果难以预测。OpenSpec 的做法是：写代码之前，先让人和 AI 对“要做什么”达成一致，并把结论写成普通的 Markdown 规格，放在仓库里。

它是 MIT 许可的开源项目，仓库在 [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec)。

## 安装

任选一种（来自官方安装页）：

```bash
# macOS / Linux
curl -fsSL https://openspec.dev/cli/install.sh | sh

# Windows PowerShell
irm https://openspec.dev/cli/install.ps1 | iex

# npm（需要 Node.js 22.20.0 或更高）
npm install -g @fission-ai/openspec@latest

# Homebrew
brew install openspec
```

装完用 `openspec --version` 确认。独立安装包不依赖 Node.js；用 npm 等包管理器安装时才需要 Node 22.20.0+。

## 在项目里初始化

```bash
cd <你的项目>
openspec init
```

按提示选择你用的 AI 工具，项目里会多出一个 `openspec/` 目录：

| 路径 | 用途 |
| --- | --- |
| `config.yaml` | 项目设置，以及给 AI 的项目上下文 |
| `specs/` | 规格：系统现在是什么样，初始为空 |
| `changes/` | 进行中的变更，每个变更一个文件夹 |
| `changes/archive/` | 已完成并归档的变更 |

每个变更文件夹里通常有 `proposal.md`（为什么改、改什么）、`specs/`（这次对规格的增量）、`tasks.md`（实现清单），需要时还有 `design.md`。

OpenSpec 的技能默认装在本机的 `~/.agents/skills/`；想只装在当前项目，用 `openspec init --scope project`。

## 工作流：从提案到归档

官方快速开始把一次变更分成五步：

1. **探索**：`/openspec-explore`，先和 AI 把问题聊清楚。
2. **提案**：`/openspec-propose <要做的事>`，生成变更文件夹，这一步不写代码。
3. **人工审核**：自己改 `proposal.md`、`specs/` 和 `tasks.md`，直到满意。
4. **实现**：`/openspec-apply-change`，AI 按 `tasks.md` 逐项实现并勾选。
5. **归档**：`/openspec-archive-change`，把这次的规格增量合进 `specs/`，变更文件夹移到 `changes/archive/`。

关键在第 3 步：AI 动手之前，要改什么已经白纸黑字写在仓库里，审核的是文字，不是事后翻代码。

在 Codex 里斜杠命令写成 `$openspec-apply-change` 这样的形式。除了这四个默认命令，还有更新变更、同步规格、校验变更、批量归档等扩展命令，可以用 `openspec config profile` 选择后执行 `openspec update` 安装。

## 常用 CLI 命令

| 命令 | 作用 |
| --- | --- |
| `openspec list` | 列出变更（加 `--specs` 列出规格） |
| `openspec show` / `openspec view` | 查看变更或规格 |
| `openspec validate --all` | 校验全部规格和变更的格式 |
| `openspec status` | 查看当前状态 |
| `openspec archive` | 归档变更 |
| `openspec update` | 更新已安装的技能 |

## 支持哪些工具

官方支持列表里有 Claude Code、Codex、Cursor、GitHub Copilot、Gemini CLI、Kiro、OpenCode 等数十种工具，初始化时用 `--tools` 指定，例如 `openspec init --tools claude`。

## 和 Spec Kit、Kiro 有什么不同

按官方 README 的说法：GitHub 的 Spec Kit 很周全但偏重，有固定的阶段关卡，还需要 Python 环境；AWS 的 Kiro 绑定在它自己的 IDE 里。OpenSpec 更轻，允许自由迭代，也能直接用在你已经在用的工具里。这是官方的自我定位，选型时最好拿自己的项目各试一次。

## 参考

- 官方仓库：https://github.com/Fission-AI/OpenSpec
- 安装：https://openspec.dev/docs/installation
- 项目设置：https://openspec.dev/docs/setup
- 快速开始：https://openspec.dev/docs/quickstart
- CLI 参考：https://openspec.dev/docs/cli
