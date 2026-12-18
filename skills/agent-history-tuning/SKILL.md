---
name: agent-history-tuning
description: 从本机各 AI agent（Claude Code、Codex、Kimi、opencode、Gemini、Trae）的全部历史对话里，总结用户的工作习惯、对项目和系统的要求、反复出现的任务与踩坑，再落到某个项目的 AGENTS.md / CLAUDE.md、规范文档、memory 和 skill 里，让 agent 更合用户心意、少返工，同时不让常驻规则变胖。流程：转储脱敏 → 试点估成本 → 分批抽证据卡 → 汇总对账 → 分层落地。当用户说“分析我的历史对话／聊天记录”“从对话里学习我的习惯”“总结我对项目的要求”“让 agent 更懂我、更契合”“根据历史优化 CLAUDE.md／AGENTS.md／memory”“复盘一下我和 AI 的协作”“再跑一次对话复盘”时使用。
---

# 从历史对话调优 agent

把散在各 agent 里的对话变成三样东西：**用户画像**（怎么工作、要什么）、**规则补丁**（落进项目）、**可复用产物**（memory、skill、踩坑卡）。
脚本在 `scripts/`，细则在 `references/`。下文 `<S>` 指本 skill 目录，`<A>` 指档案目录（默认 `~/agent-history`，可用 `--out` 或环境变量 `AGENT_HISTORY_DIR` 改）。

## 底线（不讨论）

- **只在本机**：档案里有客户资料、账号、内部地址。不上传、不联网检索、不发给任何外部服务；分析用的子任务也照此约束。
- **源数据只读**：只读各 agent 的存储，绝不写回。
- **先脱敏再分析**：转储时已脱敏；分析前、抽卡后各跑一次 `check.py leaks`。
- **花钱先问**：全量分析前先拿一个项目试点，给出实测成本和全量估算，用户点头再扩大。
- **草案不等于生效**：Reduce 产物只写在 `<A>/analysis/` 下；改真实规则文件前要用户确认落点，改完停在未提交状态。

## 流程

### 0. 先给设计，审过再动（首次运行）

向用户确认四件事，各带推荐值：读哪些 agent（推荐：全部，含子 agent 会话）、丢不丢 AI 的思考过程（推荐：丢）、档案放哪（推荐 `~/agent-history`）、先试点哪个项目（推荐：对话量最大的）。再次运行时跳过，直接问“从哪天起”。

### 1. 转储

```bash
python3 -I <S>/scripts/dump.py                 # 全部来源，约 1 分钟；--only claude,codex  --project 名称 可缩小范围
python3 -I <S>/scripts/check.py leaks <A>/digest
```

产出三层：`data/*.jsonl`（统一格式）、`md/<项目>/*.md`（每会话一份，给人和 AI 查原文）、`digest/<项目>/<来源>.md`（**对话骨架**：用户全部原话、用户开口前 AI 的最后一段、打断/拒绝/拦截标记——分析只读这个，体积约为全文的 1/10）。另有 `INDEX.md`、`index.csv` 总索引。

核对：每个来源的会话数是否合理（来源格式与坑见 `references/sources.md`）；随机打开 2～3 个 md 对照原应用；`leaks` 命中不为 0 就补 `dump.py` 的 `SECRET_RES` 后重跑，直到 0。

### 2. 试点并估成本

1. 看 `INDEX.md`，选试点项目，量它的骨架字数（`wc -m <A>/digest/<项目>/*.md`），算它占全部骨架的比例。
2. 切批：`python3 -I <S>/scripts/batch.py <项目> <批数>`，每批约 17 万字（批数 = 字数 ÷ 17 万，向上取整）。
3. 跑完第 3、4 步后记录实际 token 与耗时，按骨架字数比例推全量成本，**交用户决定**是否扩大到其他项目。

参考（2026-12 实测，Opus 级模型）：1.0M 字骨架 → 6 个抽取子任务约 $20 + 1 个汇总约 $5，墙钟约 23 分钟；即每 100 万字骨架约 $25。价格会变，以当次实测为准。

### 3. Map：分批抽证据卡

每批交给一个独立子任务并行处理（支持子 agent 的就并行派发，不支持就每批开一个新会话顺序做），派工说明：

> 按 `<S>/references/map-spec.md` 处理 `<A>/analysis/<项目>/batches/batch-NN.md`，卡片写到 `<A>/analysis/<项目>/cards/batch-NN.jsonl`。只写这一个文件，不改别的，不联网。完整读完整批再写；回报卡片数、各类数量、最重要的 5 条。

全部回来后：

```bash
python3 -I <S>/scripts/check.py quotes <A>/analysis/<项目>/cards   # 原话是否逐字存在；missing 的必须修或删
python3 -I <S>/scripts/check.py leaks --fix <A>/analysis/<项目>/cards
```

子任务回报里提到“骨架中有没脱敏的东西”时，先补脱敏规则、重跑第 1 步，再继续。

### 4. Reduce：汇总、对账、出草案

交给一个子任务（或本会话亲自做），说明：按 `<S>/references/reduce-spec.md` 处理，并列出要对账的现有规则文件（全局、项目、memory 目录、skill 目录）。它先写带占位符的模板到 `tpl/`，再用 `render.py` 出稿到 `out/`，保证引用的原话一字不差：

```bash
python3 -I <S>/scripts/render.py --cards <A>/analysis/<项目>/cards --tpl <A>/analysis/<项目>/tpl --out <A>/analysis/<项目>/out
```

五份产物：`profile.md`（画像）、`rules-patch.md`（规则补丁，每条标 新增/已覆盖/冲突/过时/加强）、`memory-drafts.md`、`skill-candidates.md`（含前 2 个 SKILL.md 草稿）、`pitfalls.md`。
给用户看时先报数字和最值得看的 5 条，冲突项单列等裁定。

### 5. 落地

按 `references/apply-guide.md` 做，要点：

1. **确认落点项目**（不一定是当前目录）和全局文件动不动；备份要改的文件与 memory 目录。
2. 每条草案按加载成本分层：常驻规则（只放几乎每个任务都碰到的）／按需规范（专题文档，常驻规则一行链接）／memory（事实与决定）／skill（重复 ≥3 次的多步骤任务）／不落。
3. 并进已有章节，一条一行；冲突经用户裁定后把旧条目改写成“已作废 + 仍有效的经验”。
4. 用迁出大表、删重复来抵消新增，**改后常驻体积不大于改前**；迁移前 grep 有没有脚本在解析这个文件。
5. 量体积、校验链接、`git diff --stat`，不提交；汇报落了什么、没落什么及原因、待裁定什么。

最后写一条指针型 memory：档案位置、重跑命令、本次复盘截至哪天。

## 再次运行

`dump.py` 全量重跑（覆盖旧结果，约 1 分钟）→ `batch.py <项目> <批数> --since <上次截至日>` → 第 3～5 步。对账时现有规则已包含上次的成果，“已覆盖”会变多，这是正常的。

## 踩过的坑

| 现象 | 原因 | 做法 |
|---|---|---|
| Codex 会话标题和原话全是文件列表 | Codex 把“# Files mentioned by the user … ## My request:”包在用户消息外面 | `strip_injected` 剥掉包装（已实现） |
| JWT、明文口令漏到骨架里 | JWT 被换行切断；“账号 x 密码 y”用空格分隔，不带冒号 | 多行 JWT 规则、空格分隔口令规则（已实现）；新格式靠 Map 子任务回报发现 |
| 重读 `index.csv` 报 field larger than field limit | 某个会话标题超长 | `csv.field_size_limit` + 标题截断 120 字（已实现） |
| 子任务把临时文件写到 `/tmp` | 子任务不知道档案目录 | 派工说明写死输出路径，结束后检查 `/tmp` 有无残留 |
| 规则全落到了错的项目 | 默认当前目录就是目标 | 第 5 步第 1 条：先确认落点 |
| memory 里的旧授权和规则打架（如“自动推送”） | 授权写进 memory 后规则没改，后来用户也没再按它做 | Reduce 对账必须读 memory；按冲突交裁定 |

## 文件

- `scripts/dump.py`：六个来源的转储与脱敏（加新来源见 `references/sources.md`）
- `scripts/batch.py`：骨架混排切批，`--since` 增量
- `scripts/check.py`：`leaks` 泄漏扫描与就地脱敏，`quotes` 原话逐字核对
- `scripts/render.py`：模板占位符 → 原文证据
- `references/sources.md`：各 agent 的存储位置与格式
- `references/map-spec.md`：证据卡抽取规范（五类 A～E、信号强度、JSONL 字段）
- `references/reduce-spec.md`：汇总规则、成规则门槛、对账状态、五份产物
- `references/apply-guide.md`：分层落地、写法、抵消体积、实例
