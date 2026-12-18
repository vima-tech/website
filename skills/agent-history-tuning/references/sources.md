# 各 agent 的对话存在哪、怎么读

`scripts/dump.py` 已实现下表六个来源，全部**只读**打开（SQLite 用 `mode=ro`）。
路径以 Linux 为准；macOS 的 `~/.config/...` 多在 `~/Library/Application Support/...`，Windows 在 `%APPDATA%`——换机器先 `ls` 确认再跑。

| 来源 | 位置 | 格式要点 | 坑 |
|---|---|---|---|
| Claude Code | `~/.claude/projects/<路径转横线>/*.jsonl`；子 agent 在 `<会话id>/subagents/agent-*.jsonl` | 一行一事件。**人类消息**认 `origin.kind=human`（promptSource 为 typed/queued/suggestion_accepted）；`isMeta`、`isCompactSummary` 不是人说的；`ai-title` 行是标题。AskUserQuestion 的回答在 tool_result 里 | 拒绝的标记是 tool_result 含 “The user doesn't want to proceed”；打断是 “[Request interrupted by user”。正文里混着 `<system-reminder>` 等注入，要剥掉 |
| Codex | `~/.codex/state_5.sqlite`（threads：cwd/title/thread_source；thread_spawn_edges 记父子）、`~/.codex/thread_history_1.sqlite`（thread_items 的 item_type/item_json；thread_turns.status=interrupted 是打断） | item_type：userMessage、agentMessage、commandExecution、fileChange、mcpToolCall、webSearch… | `~/.codex/sessions/*.jsonl` 不全，以 SQLite 为准。跳过 `guardian_review` 线程（审查器自己的）。用户消息外面包着 “# Files mentioned by the user … ## My request:”，要剥掉，否则标题和原话全被污染 |
| Kimi Code | `~/.kimi-code/sessions/wd_*/session_*/agents/*/wire.jsonl`；`~/.kimi-code/workspaces.json` 把工作区映射到目录 | 新版事件 `agent.message.appended`，旧版 `context.append_message`，两种都要认 | 有大量空会话（两种事件都没有），直接跳过 |
| opencode | `~/.local/share/opencode/opencode.db` | session / message / part 三表，part 里是文本与工具调用 | — |
| Gemini（antigravity CLI） | `~/.gemini/antigravity-cli/conversations/*.db` | 每步一条 protobuf，无 schema。step_type 14=用户（字段 .19.2），15=助手（.20.1 正文，.20.3 思考，.20.7.2/.3 工具名/参数）。dump.py 用无 schema 的 protobuf 遍历器解 | 字段号是实测出来的，升级后可能变；解出来全空先怀疑这里 |
| Trae | `~/.config/Trae*/User/workspaceStorage/*/state.vscdb` 的键 `icube-ai-agent-storage-input-history`；`~/.trae/memory/projects/*/*/*.jsonl` | 只有**用户输入**和 Trae 自己写的记忆摘要 | 主对话库是加密的，读不到 AI 回复；这类来源只能当“用户说过什么”的旁证 |

## 统一后的样子

每个会话是一个 `Session`（`src, sid, project, cwd, title, parent, branch, label`），事件为 `(ts, role, kind, text, extra)`：

- role：`human` / `assistant` / `tool`
- kind：`text`、`answer`（用户回答 AI 的提问）、`interrupt`、`denied`、`blocked`（自动审查拦下）、`tool`、`thinking`（默认丢弃）……
- `children`：子 agent 会话，挂在父会话下，递归写出

项目归属 `project_of(cwd)`：取 `/projects/<名>/`，Codex 工作树取 `/.codex/worktrees/*/<名>`，否则取目录名。你的代码不在 `~/projects` 下时改这个函数。

## 加一个新来源

1. 先找到它**能只读解析**的存储（`ls -la` 应用数据目录、`sqlite3 x.db .tables`、看 jsonl 头几行）。加密的或只有云端的就放弃，别去破解。
2. 写 `collect_xxx(project=None) -> list[Session]`：至少分出人类原话、AI 正文、打断/拒绝；工具调用只要名字和一行参数。
3. 登记进 `COLLECTORS`，`--only xxx` 单独跑，抽 2～3 个会话的 md 人工对照原应用里的样子。
4. 原话里有应用自己注入的包装文字（文件列表、系统提醒），在 `strip_injected` 里剥掉——否则下游会把它当成用户的话。
