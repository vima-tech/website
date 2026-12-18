---
title: Orca 调研：19 万星的多 agent 编程 IDE 强在哪，和我在做的 Deck 有什么不同
slug: orca-agent-ide-research
category: 灵感记录
publishedAt: 2026-12-18T21:30:00+08:00
excerpt: Orca 是最火的开源多 agent 编程 IDE：30 多个 agent、每任务一个 worktree，审阅、PR、手机遥控俱全，但“完成”只等于 agent 停下。梳理其功能、优势与争议，并对照我做的 Deck：一个管产能，一个管验收。
---

## 为什么要调研 Orca

我在做一个叫 Deck 的小工具：同时跑好几个 Claude Code 会话时，把进展、等我拍板的问题和验收证据收进一张任务清单。做到一半，绕不开同类里最火的那个——[Orca](https://orca.dev)。它在 GitHub 上半年多拿到约 19.2 万星，几乎每天发一个版本。

所以这篇想回答三个问题：Orca 到底做了什么，它为什么火，以及我还有没有必要继续做 Deck。

**先说结论**：Orca 强在“广”，管的是“让更多 agent 同时干活”；它判定一项工作完成，只看 agent 停没停。Deck 管的是“干完的活凭什么算数”，用验收条件、测试证据和人工验收把关。两者重叠的是外壳，分开的是目标，Deck 没必要去追 Orca 的广度。

文中 Orca 的数据截至 2026-12-17，星数、版本号、协议和建仓日期都用 GitHub API 核对过。

## Orca 是什么

Orca 是 Stably AI 出的开源“Agent IDE”：一个桌面应用，让你同时跑很多个 AI 编程 agent，每个 agent 在自己的 git worktree（同一仓库的另一份独立检出目录）里干活，改动互不打架。

| 项 | 情况 |
|---|---|
| 出品方 | Stably AI（YC W22，旧金山，约 25 人），另一款产品是 AI 测试平台 Stably |
| 协议 | MIT，仓库 [stablyai/orca](https://github.com/stablyai/orca) |
| 时间线 | 2026-03-17 建仓；最新桌面版 v1.4.313（2026-12-17），累计约 1000 个版本 |
| 技术栈 | Electron + TypeScript；终端 xterm.js + node-pty，另有 Rust 写的终端宿主；编辑器 Monaco；手机端 React Native |
| 平台 | 桌面 macOS / Windows / Linux；手机 iOS / Android（Beta） |
| 热度 | 约 19.2 万星、1.2 万 fork；星数半年从 2.7 万涨到 19 万，增速异常，真实性我没法核实 |
| 收费 | 软件免费；模型费用走你自己的 Claude Code / Codex 订阅；Slack 等连接器和手机中继要登录 Orca Cloud，目前没看到收费说明 |

一句话概括：Orca 想做“agent 时代的 VS Code”，把终端、编辑器、diff、浏览器、PR 和手机遥控都装进一个壳，而且不挑 agent。

## 主要功能

Orca 的功能围绕“一个任务 = 一个 worktree + 一个 agent”展开，再往外接审阅、PR、远程和手机。

- **Worktree 并行**：每个任务自动建一份独立检出，分支名可以从 PR 或 Linear/Jira issue 推导。`orca.yaml` 里写 setup 脚本和要共享的目录（比如 `node_modules`），`.worktreeinclude` 负责复制 `.env` 这类不入库的文件。（[文档](https://orca.dev/docs/model/worktrees)）
- **不挑 agent**：README 列了 30 多个 CLI agent，Claude Code、Codex、Gemini、Cursor、Copilot、OpenCode、Amp、Kimi、Qwen Code 都在。同一个 agent 可以在原生终端和 Orca 的聊天界面之间切换，上下文不丢。
- **Diff 审阅与批注返工**：每个 worktree 相对起点的完整改动，支持图片 diff 和三方合并冲突界面；在某几行上写批注，一键发回给 agent 去改。（[文档](https://orca.dev/docs/review/diff-viewer)）
- **PR 与 CI**：侧栏显示 PR 状态，在应用里看 checks、回复 review 评论；失败的 CI 和评论可以回传给 agent 修。支持 GitHub、GitLab、Bitbucket、Azure DevOps、Gitea。（[文档](https://orca.dev/docs/review/github)）
- **内嵌浏览器**：每个 worktree 一个 Chromium 预览，点页面元素就能把 HTML、样式和选择器贴给 agent；还能开 iOS / Android 模拟器让 agent 自测。
- **状态与通知**：图标区分工作中、等你回应、完成、失败、空闲；agent 从“工作中”变成“空闲”时弹系统通知，侧栏有“Needs You”计数。（[文档](https://orca.dev/docs/notifications)）
- **离开电脑也能管**：SSH 模式下 agent 跑在远端；常驻服务端让笔记本合盖后 agent 照跑；手机应用能看状态、回复 agent、提交代码；IM 机器人支持 Telegram、Slack、Discord，12-17 的版本说明里又加了飞书和 iMessage。（[运行方式](https://orca.dev/docs/ways-to-run)、[手机端](https://orca.dev/docs/mobile)、[机器人](https://orca.dev/docs/bots/connectors)）
- **订阅额度**：状态栏显示 Claude、Codex 等十几家的 5 小时和周额度，超过 80% 提醒，到限额可以自动换账号。（[文档](https://orca.dev/docs/agents/usage-tracking)）
- **编排**：Orca CLI 让 agent 自己建 worktree、派子 agent；有任务依赖、“决策门”（第一次裁决算数）和定时任务。（[文档](https://orca.dev/docs/cli/orchestration)）

## 它为什么火

Orca 靠的是覆盖面广、门槛低、迭代快，而不是某一项独门技术。

1. **什么 agent 都能接**。不用押注某一家模型，换模型不换工具。
2. **一个窗口走完全流程**。从 issue 建 worktree、看 agent 干活、审 diff、批注返工、看 CI 到开 PR，都不离开应用。[Better Stack 的评测](https://betterstack.com/community/guides/ai/orca-ai/)认为这是它最大的卖点。
3. **人不在电脑前也能推进**。有开发者写道，手机上派完活，“过一会儿听到提示音，PR 开好了，CI 也过了”，这是他最喜欢的功能（[原文](https://james-carr.org/posts/2026-09-30-current-agentic-development-setup-orca-oh-my-pi/)）。
4. **前端返工更准**。在预览里点元素、在 diff 行上写批注，比用文字描述“第三个按钮往左挪一点”准得多。
5. **免费、开源、三大桌面平台都有**，模型费用走自己现有的订阅。

## 代价与争议

批评最集中的是安全默认值，其次是性能。

- **默认全自治**。官方文档写明，agent 默认带“跳过权限确认”的参数启动（Claude Code 是 `--dangerously-skip-permissions`，Codex、Gemini 同理），理由是“worktree 就是沙箱”（[文档](https://orca.dev/docs/model/agents-sessions)）。现在设置里有 Manual / Auto / Yolo 三档可选。但 worktree 只隔离文件，不隔离网络、端口、数据库和主目录。
- **权限面过宽**。有开发者试用后卸载了，原因是任何 agent 都能通过 Orca CLI 列出并操控 IDE 里所有打开的终端（[原文](https://martintapia.com/blog/2026/i-tried-orca-and-vscode-agents-window-i-went-back-to-tmux-shortly-after)）。还有 issue 反映首次启动时未经告知就往其他 agent 的配置里写 hook、后台服务监听所有网卡，维护方回应“部分属实”。
- **性能与稳定性**。间歇卡死、终端滚动卡顿、内存和 CPU 偏高是评论最多的问题；中日韩输入法在终端里也反复出过错。
- **“完成”只是“停下来了”**。状态以 agent 从工作中变成空闲为准；编排里子 agent 回报 succeeded 就算完成，文档直接写了“结果不好也算 succeeded”（[文档](https://orca.dev/docs/cli/orchestration)）。没有验收条件和证据这层概念。
- **其他**。编辑器没有 LSP（跳转定义、补全这类语言服务）；PostHog 遥测默认开启，可用 `DO_NOT_TRACK=1` 关闭（[文档](https://orca.dev/docs/telemetry)）；几乎每天一版，评测普遍建议锁定版本。

## 我在做的 Deck

Deck 是 Claude Code 的桌面工作台，个人项目，还没有发布。它不关心“怎么写代码”，只关心三件事：这些活到哪一步了，哪里在等我，凭什么算做完。

- **只接 Claude Code，接得深**。状态全部来自 Claude Code 的 hooks（它在每个关键时刻调用外部命令的钩子），每次 hook 的耗时要求 p95 不超过 50 毫秒，不靠解析终端输出猜状态。
- **任务带验收条件**。agent 用 `deck verify` 包着跑测试，结果记为证据并标明覆盖哪几条验收条件；任务按规划、实现、验证、审核、合并、交付的阶段推进，最后由我 `deck accept` 验收或写明原因退回。
- **决策卡**。agent 需要我拍板时登记一张卡，写清选项和推荐；我可以逐条答、按推荐批量答，或者关掉不答。
- **交付台账**。上线了哪个版本、给哪家客户、交了哪些文件，都记一笔，之后能按客户查在用版本。
- **数据跟着仓库走**。任务、决策和证据存在仓库里一条独立的 `deck/state` 分支，不上云，没有遥测。
- **形态**。Rust 编写，命令行加桌面端，界面用 GPUI（Zed 编辑器的界面框架）原生绘制；目前只做 Linux，另有一个可选的飞书机器人，用来在手机上派活和回答决策卡。

## 逐项对照

两者在“多会话桌面端、内嵌终端、用 hook 取状态、手机和 IM 遥控”上重叠，在“支持多少 agent、管不管写代码、有没有验收”上分道。

| 维度 | Orca | Deck |
|---|---|---|
| 核心对象 | worktree（一个任务一份检出） | 任务（带验收条件和阶段） |
| 支持的 agent | 30 多个 CLI agent | 只有 Claude Code |
| 取状态的方式 | 各 agent 的 hook，加终端状态协议和解析终端标题兜底 | 只用 Claude Code hooks |
| “完成”怎么判定 | agent 从工作中变成空闲 | 测试证据覆盖验收条件，再由人验收 |
| 等人拍板 | “Needs You”计数、编排里的决策门 | 决策卡：选项、推荐、批量作答，可追溯哪条证据体现了这个决定 |
| 交付之后 | 到开 PR 为止 | 记上线、记交付物、按客户查版本 |
| worktree | 一等功能，自动建、删、共享依赖 | 只能查看，托管排在后面 |
| 审阅、PR、CI | 完整 diff、行级批注、PR 和 CI 集成 | 分支 diff 和代码状态页，不接 PR |
| 编辑器、浏览器 | Monaco、内嵌 Chromium、手机模拟器 | 无 |
| 远程与手机 | SSH、常驻服务端、云主机、手机应用、多种 IM | 只在本机，加一个飞书机器人 |
| 权限默认值 | 默认跳过权限确认（可改三档） | 不改 agent 权限；作答、验收、改阶段只能由人执行，agent 调用直接拒绝 |
| 数据与遥测 | 应用目录 + Orca Cloud；遥测默认开 | 仓库分支 + 本机；无遥测 |
| 技术栈与平台 | Electron；三大桌面平台 + 手机 | Rust + GPUI；Linux |

## 根本区别：一个管产能，一个管把关

**管的范围不同。** Orca 覆盖从派活到开 PR 这一段，并且做得很宽。Deck 几乎不碰写代码本身，力气花在两头：前头把我说过的每句委派记账，后头把验收、上线和交付物记账。

<figure style="margin:1.6em 0"><svg viewBox="0 0 760 220" role="img" aria-label="Orca 管从派活到开 PR，Deck 管委派记账、验收和交付" style="width:100%;height:auto;display:block;font-family:inherit"><text x="24" y="30" font-size="15" font-weight="700" text-anchor="start" style="fill:var(--ink)">Orca 管从派活到开 PR，Deck 管委派记账、验收和交付</text><rect x="130" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="176.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">派活</text><rect x="231" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="277.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">写代码</text><rect x="332" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="378.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">审阅改动</text><rect x="433" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="479.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">PR 与 CI</text><rect x="534" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="580.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">验收</text><rect x="635" y="50" width="93" height="40" rx="8" style="fill:none;stroke:var(--rule);stroke-width:1.25"/><text x="681.5" y="74" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">上线与交付</text><text x="24" y="136" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink)">Orca</text><rect x="130" y="114" width="396" height="36" rx="8" style="fill:var(--paper-2);stroke:var(--ink-3);stroke-width:2"/><text x="328" y="136" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">派活、写代码、审 diff、开 PR、看 CI</text><text x="631" y="136" font-size="12" font-weight="400" text-anchor="middle" style="fill:var(--ink-3)">无：完成 = agent 停下</text><text x="24" y="192" font-size="13" font-weight="700" text-anchor="start" style="fill:var(--ink)">Deck</text><rect x="130" y="170" width="93" height="36" rx="8" style="fill:var(--accent);fill-opacity:.16;stroke:var(--accent);stroke-width:2"/><text x="176.5" y="192" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">派活 + 记账</text><rect x="231" y="170" width="194" height="36" rx="8" style="fill:none;stroke:var(--ink-3);stroke-width:1.25;stroke-dasharray:4 4"/><text x="328" y="192" font-size="12" font-weight="400" text-anchor="middle" style="fill:var(--ink-3)">只看：内嵌终端与分支 diff</text><rect x="534" y="170" width="194" height="36" rx="8" style="fill:var(--accent);fill-opacity:.16;stroke:var(--accent);stroke-width:2"/><text x="631" y="192" font-size="13" font-weight="400" text-anchor="middle" style="fill:var(--ink)">验收证据 · 交付台账</text></svg><figcaption style="text-align:center;color:var(--ink-3);font-size:var(--fs-xs);margin-top:.4em">任务生命周期上的覆盖：Orca 在中段做宽，Deck 在两头做深，“验收”这一格只有 Deck 有。</figcaption></figure>

**对“完成”的理解不同。** Orca 里完成就是 agent 停了，结果好不好要人自己审 diff。Deck 里完成要有验收条件、有跑过的测试证据、有人点头。前者适合“我盯着看”，后者适合“我没空盯，但要知道哪些真的做完了”。

**对 agent 的信任不同。** Orca 默认放开权限，把安全寄托在 worktree 隔离上。Deck 反过来，不动 agent 的权限设置，而是划出一批只有人能执行的命令，在 agent 会话里直接拒绝。

**广度与深度的取舍不同。** Orca 以 30 多个 agent、三大平台和云端为卖点，代价是每家 agent 只能接到较浅的一层。Deck 只接一家，但接得深，设置文件也只改自己加的条目，卸载时精确摘除。

## 我从 Orca 学到的

不打算跟的：30 多个 agent、编辑器、内嵌浏览器、PR 和 CI 全套、云主机、三平台。这些不是 Deck 要解决的问题，跟了就是一个人去拼一支 25 人、每天发版的团队。

打算借鉴的，都落在已经排上的工作里：

1. **做 worktree 托管时**，照着 Orca 补齐三件事：建好后自动跑 setup 脚本、共享 `node_modules` 这类大目录、复制 `.env` 这类不入库的文件；同时提前处理它用户的痛点——端口和数据库会撞。
2. **验收内嵌终端时**，把中文输入法当重点测：拼音候选框、选词后回车、粘贴中文。Orca 在这里反复出过错。
3. **做问题信号时**，可以参考终端状态协议。新版 Claude Code 会往终端写“在等权限、在等回答”这类状态码，Deck 的内嵌终端本来就经手这条输出，可以拿来和 hook 对照。
4. **飞书方向是对的**。Orca 刚加了飞书连接器，说明在手机和 IM 里派活、拍板是真需求。

要坚持的：验收条件加证据加人验收；人用的命令只由人执行；数据留在仓库和本机。前两条恰好是 Orca 收到批评最多的地方。

## 常见问题

**Orca 收费吗？** 软件免费、MIT 开源，模型费用走你自己的订阅。Slack 等连接器和手机中继要登录 Orca Cloud，目前没看到收费说明，以后会不会收费不清楚。

**Orca 安全吗？** 取决于你怎么配。默认是全自治模式，建议先在设置里改成 Manual 或 Auto，并记住 worktree 只隔离文件，不隔离网络和数据库。

**Orca 和 Deck 能一起用吗？** 理论上可以：两者都把 hook 装进 `~/.claude/settings.json`，在 Orca 里跑的 Claude Code 会话也会触发 Deck 的 hook，相当于 Orca 管干活、Deck 管记账。但我还没实测过，两家 hook 会不会互相干扰也不知道。

**同类工具还有哪些？** Conductor（闭源 Mac 应用）、Claude Squad（基于 tmux 的终端工具）、Crystal（已改名 Nimbalyst）、Emdash 等，思路都是“并行 worktree + 多 agent”。Vibe Kanban 已宣布停止运营。

## 资料来源

- [Orca 官网](https://orca.dev) · [GitHub 仓库](https://github.com/stablyai/orca) · [Stably AI 的 YC 页面](https://www.ycombinator.com/companies/stably-ai-orca)
- Orca 文档：[Worktrees](https://orca.dev/docs/model/worktrees) · [Agents 与会话状态](https://orca.dev/docs/model/agents-sessions) · [Diff](https://orca.dev/docs/review/diff-viewer) · [GitHub 集成](https://orca.dev/docs/review/github) · [通知](https://orca.dev/docs/notifications) · [运行方式](https://orca.dev/docs/ways-to-run) · [手机端](https://orca.dev/docs/mobile) · [机器人](https://orca.dev/docs/bots/connectors) · [用量](https://orca.dev/docs/agents/usage-tracking) · [编排](https://orca.dev/docs/cli/orchestration) · [遥测](https://orca.dev/docs/telemetry)
- 评测与博客：[Better Stack](https://betterstack.com/community/guides/ai/orca-ai/) · [James Carr](https://james-carr.org/posts/2026-09-30-current-agentic-development-setup-orca-oh-my-pi/) · [Martin Tapia](https://martintapia.com/blog/2026/i-tried-orca-and-vscode-agents-window-i-went-back-to-tmux-shortly-after) · [VibecodingHub](https://vibecodinghub.org/blog/orca-review) · [AgentConn](https://agentconn.com/blog/orca-ade-agent-fleet-parallel-coding-agents-2026)
