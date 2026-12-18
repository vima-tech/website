# 汇总与对账规范（Reduce 阶段）

## 你的任务

把 Map 阶段抽出的证据卡汇总成可审阅的产物草案，并和用户现有的规则体系对账。
**所有产物都是草案，写在 `<档案目录>/analysis/<项目>/out/` 下；不要修改任何真实的规则文件、memory 或 skill。**
不要联网，不要把内容发给外部服务。用中文写。

## 输入

1. 证据卡：`~/agent-history/analysis/<项目>/cards/*.jsonl`（格式见 `MAP-SPEC.md`）
2. 现有规则，用来对账（存在的都要读，清单由主会话在派工时给出）：
   - 全局：`~/.claude/CLAUDE.md`、`~/.codex/AGENTS.md`、`~/.gemini/GEMINI.md`、`~/.config/opencode/AGENTS.md` 等各 agent 的用户级规则
   - 项目：项目根的 `AGENTS.md`、`CLAUDE.md`、`GEMINI.md` 及它们引入或链接的规范文档（很长，可分段读）
   - memory：如 `~/.claude/projects/<项目路径转横线>/memory/*.md`（先读 `MEMORY.md` 索引，相关的再读正文）
   - skill：`~/.claude/skills/*/SKILL.md`、`~/.agents/skills/*/SKILL.md` 等，**只读开头的 frontmatter（name + description）**判断覆盖范围
3. 需要核实原话时，可以按卡片里的 `file` 字段翻档案目录下的完整档案，只读相关片段。

## 汇总规则

- **合并**：同一意思的卡合成一条，累计 count，保留 2～3 条最清楚的原话作证据（带日期与 file）。
- **成为规则的门槛**：满足其一才进规则草案——①在 2 个及以上会话出现；②用户明说过一次长期规则（explicit_rule）；③是纠正/打断/拒绝且原因清楚。达不到的放进画像报告的「观察」段，不进规则。
- **定层级**：global（跨项目，进全局 CLAUDE.md / AGENTS.md）、project（进项目 CLAUDE.md/AGENTS.md）、domain（适合写成 skill 或某类项目的共用规范）。
- **对账**，每条结论标一个状态：
  - `新增`：现有规则里没有
  - `已覆盖`：现有规则已写明（注明在哪个文件哪一节），不重复提议
  - `冲突`：和现有规则矛盾（两边原文都列出，交给用户裁定）
  - `过时`：现有规则写了，但历史显示用户后来改了主意（给出时间线证据）
  - `加强`：现有规则写了但 AI 仍反复违反 → 建议改写得更醒目或加判据
- 遵守用户的反过度设计原则：每条草案都要能反查到证据；不确定的宁可不提。

## 出稿方式：模板 + 占位符（防止引用走样）

先把产物写成**模板**放到 `<档案目录>/analysis/<项目>/tpl/`，证据一律写占位符，不手抄原话：
`{{ev:03-17}}`（原话+日期+来源+档案路径）、`{{claim:03-17}}`、`{{n:03-17,05-02}}`（次数合计）、`{{ids:...}}`。
卡片编号 NN-MM = `cards/batch-NN.jsonl` 第 MM 行。然后跑
`python3 -I <skill>/scripts/render.py --cards <cards> --tpl <tpl> --out <out>`，
它会报告引用了不存在的卡（必须修）和没被引用的卡（检查漏项）。

## 产物（写到 out/ 下）

1. `profile.md`：**个人工作画像**。分「工作习惯 / 交流偏好 / 对系统与交付的要求 / AI 常犯的错」四节，每条带证据（原话 + 日期 + file）。末尾一节「观察（证据不足，暂不成规则）」。
2. `rules-patch.md`：**规则补丁草案**。按目标文件分组（全局 CLAUDE.md、Codex AGENTS.md、项目 CLAUDE.md/AGENTS.md），每条写：状态（新增/冲突/过时/加强）、建议写入的原文（可直接粘贴的规则文字，简洁，延续目标文件现有风格）、证据。「已覆盖」的只列一张表，说明覆盖在哪。
3. `memory-drafts.md`：**memory 条目草案**，按用户现有的 memory 格式（frontmatter：name/description/metadata.type；正文含 **Why:** / **How to apply:**）。只写 feedback 与 user 类型，并标明和现有哪条 memory 重复或冲突。
4. `skill-candidates.md`：**候选 skill**。列出出现 ≥3 次的任务类型：次数、典型原话、现有 skill 是否已覆盖（覆盖了就写"建议修订哪里"）。对次数最多且未被覆盖的前 2 个，附一份 SKILL.md 草稿（frontmatter + 步骤 + 自检）。
5. `pitfalls.md`：**踩坑卡**，每条「场景 → 现象 → 原因 → 做法 → 验证」，标出适合进哪里（memory / innate / 项目文档）。

## 回报（≤300 字）

各产物的条目数；「新增」「冲突」「过时」「加强」各多少；你认为最值得用户先看的 5 条。
