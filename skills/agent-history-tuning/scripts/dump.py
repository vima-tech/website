#!/usr/bin/env python3
"""把本机各 agent 的对话记录转储成 AI 好读的 Markdown（只读源数据，默认输出到 ~/agent-history）。

用法：python3 -I dump.py [--only 来源,...] [--project 名称] [--out 目录]
输出目录也可用环境变量 AGENT_HISTORY_DIR 指定。重跑是增量覆盖：只替换所选来源（及项目）的旧结果。
来源：claude codex kimi opencode gemini trae
三层输出：data/<src>.jsonl（统一格式）、md/<项目>/*.md（阅读层）、INDEX.md + index.csv（总索引）
"""
import argparse, collections, csv, datetime as dt, glob, hashlib, json, os, re, sqlite3, sys

HOME = os.path.expanduser('~')
OUT = os.environ.get('AGENT_HISTORY_DIR') or os.path.join(HOME, 'agent-history')
LONG_PASTE = 2000          # 你的消息超过这么多字：正文留首尾，全文进附件
TOOL_RUN = 8               # 连续工具调用超过这么多条就折叠

# ---------------------------------------------------------------- 通用工具
SECRET_RES = [
    (re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----'), '私钥'),
    (re.compile(r'\b(sk-(?:ant-)?[A-Za-z0-9_\-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[baprs]-[A-Za-z0-9\-]{10,}|AKIA[0-9A-Z]{16})'), 'token'),
    (re.compile(r'\beyJ(?:[A-Za-z0-9_\-]|\n[ \t]*){10,}\.(?:[A-Za-z0-9_\-]|\n[ \t]*){10,}\.(?:[A-Za-z0-9_\-]|\n[ \t]*)*[A-Za-z0-9_\-]'), 'jwt'),
    (re.compile(r'(?i)\bBearer\s+[A-Za-z0-9._\-]{16,}'), 'token'),
    (re.compile(r'(?i)((?:password|passwd|pwd|secret|api[_-]?key|apiv3key|access[_-]?token|token)\s*["\']?\s*[:=]\s*["\']?)([^\s"\',;]{4,})'), None),
    (re.compile(r'((?:密码|口令|密钥)\s*[:：=]\s*)(\S{4,})'), None),
    (re.compile(r'((?:密码|口令|密钥)\s*(?:是|为)?\s*)([A-Za-z0-9@#$%^&*!._\-+]{4,})'), None),
    (re.compile(r'[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}'), '邮箱'),
    (re.compile(r'(?<!\d)1[3-9]\d{9}(?!\d)'), '手机号'),
    (re.compile(r'(?<!\d)\d{17}[\dXx](?!\d)'), '身份证号'),
]

def redact(s):
    if not s:
        return s
    for rx, kind in SECRET_RES:
        if kind is None:
            s = rx.sub(lambda m: m.group(1) + '‹已脱敏›', s)
        else:
            s = rx.sub('‹已脱敏:%s›' % kind, s)
    return s

def tsfmt(t, fmt='%Y-%m-%d %H:%M'):
    """t: epoch 秒/毫秒 或 ISO 字符串 → 本地时间文本"""
    d = to_dt(t)
    return d.strftime(fmt) if d else ''

def to_dt(t):
    if t is None or t == '':
        return None
    try:
        if isinstance(t, (int, float)):
            if t > 1e12:
                t /= 1000
            return dt.datetime.fromtimestamp(t).astimezone()
        return dt.datetime.fromisoformat(str(t).replace('Z', '+00:00')).astimezone()
    except Exception:
        return None

def project_of(path):
    if not path:
        return '_unknown'
    p = path.replace('file://', '')
    m = re.search(r'/projects/([^/]+)', p)
    if m:
        return m.group(1)
    m = re.search(r'/\.codex/worktrees/[^/]+/([^/]+)', p)
    if m:
        return m.group(1)
    if '/.claude/jobs/' in p:
        return '_jobs'
    p = p.rstrip('/')
    if p in (HOME, ''):
        return '_home'
    return os.path.basename(p) or '_unknown'

def slug(s, n=40):
    s = re.sub(r'[\s/\\:*?"<>|#`\[\]{}()]+', '-', (s or '').strip())
    return s.strip('-')[:n] or 'untitled'

def short(s, n=160):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n] + '…'

CORRECTION_RX = re.compile(r'不对|不是这|不是我|别再|不要再|不要|错了|有误|为什么又|为什么没|为什么不|又出现|我说的是|我的意思|重新|还是不行|还是有|没有按|没按|不行|不准|禁止|回退|撤销|太丑|不好看|不满意')

# ---------------------------------------------------------------- 会话模型
class Session:
    def __init__(self, src, sid, project, cwd='', title='', parent=None, branch='', label=''):
        self.src, self.sid, self.project, self.cwd = src, sid, project, cwd
        self.title, self.parent, self.branch, self.label = title, parent, branch, label
        self.events = []      # (ts, role, kind, text, extra)
        self.children = []    # 子 agent Session

    def add(self, ts, role, kind, text='', **extra):
        self.events.append((ts, role, kind, text, extra))

    # 统计
    def count(self, kind=None, role=None):
        return sum(1 for e in self.events if (kind is None or e[2] == kind) and (role is None or e[1] == role))

    def times(self):
        ts = [to_dt(e[0]) for e in self.events if e[0]]
        ts = [t for t in ts if t]
        return (min(ts), max(ts)) if ts else (None, None)

# ---------------------------------------------------------------- Markdown 渲染
def render_events(sess, attach_dir, rel_attach):
    lines, run, last_role = [], [], None
    paste_n = 0

    def flush_run():
        if not run:
            return
        if len(run) <= TOOL_RUN:
            lines.extend(run)
        else:
            names = collections.Counter(re.match(r'▸ (\S+)', r).group(1) if re.match(r'▸ (\S+)', r) else '?' for r in run)
            errs = [r for r in run[3:-2] if '✗' in r]
            lines.extend(run[:3])
            lines.append('▸ …另有 %d 次工具调用（%s）' % (len(run) - 5, '、'.join('%s×%d' % kv for kv in names.most_common(6))))
            lines.extend(errs[:5])
            lines.extend(run[-2:])
        run.clear()

    for ts, role, kind, text, ex in sess.events:
        if kind in ('tool', 'tool_err'):
            if last_role != 'assistant':
                flush_run(); lines.append('\n### AI'); last_role = 'assistant'
            run.append(text)
            continue
        flush_run()
        if role == 'human':
            t = text
            if len(t) > LONG_PASTE:
                paste_n += 1
                os.makedirs(attach_dir, exist_ok=True)
                name = 'msg%02d.md' % paste_n
                with open(os.path.join(attach_dir, name), 'w') as f:
                    f.write(t)
                t = t[:700] + '\n\n…（中间省略 %d 字，全文见 [%s](%s/%s)）…\n\n' % (len(t) - 1000, name, rel_attach, name) + t[-300:]
            flag = ''
            if kind == 'answer':
                flag = '⚑回答 '
            elif last_role == 'assistant' and CORRECTION_RX.search(text[:600]):
                flag = '⚑可能纠正 '
            lines.append('\n## %s · 你 %s' % (tsfmt(ts, '%m-%d %H:%M'), flag))
            lines.append(t.strip())
            last_role = 'human'
        elif role == 'assistant':
            if last_role != 'assistant':
                lines.append('\n### AI')
            lines.append(text.strip())
            last_role = 'assistant'
        elif kind == 'interrupt':
            lines.append('\n> ⚑打断 %s' % short(text, 200)); last_role = 'mark'
        elif kind == 'denied':
            lines.append('\n> ⚑拒绝 %s' % short(text, 300)); last_role = 'mark'
        elif kind == 'blocked':
            lines.append('> ⚑拦截（自动审查）%s' % short(text, 200))
        elif kind == 'agent_prompt':
            lines.append('\n## 派工说明（主会话 → 子 agent）')
            lines.append(text.strip() if len(text) < 4000 else text[:3000] + '\n…（省略 %d 字）' % (len(text) - 3000))
            last_role = 'human'
        else:  # injected / notice / compact
            lines.append('> · %s' % short(text, 160))
    flush_run()
    return '\n'.join(lines)

def write_session(sess, md_root, rel_from_index):
    start, end = sess.times()
    date = start.strftime('%Y-%m-%d') if start else '0000-00-00'
    sub = sess.parent is not None
    pdir = os.path.join(md_root, slug(sess.project, 60), 'subagents' if sub else '')
    fname = '%s_%s_%s_%s.md' % (date, sess.src, slug(sess.title or sess.label), sess.sid[:8])
    path = os.path.join(pdir, fname)
    os.makedirs(pdir, exist_ok=True)
    attach_dir = os.path.join(md_root, slug(sess.project, 60), '_attachments', sess.sid[:8])
    rel_attach = os.path.relpath(attach_dir, pdir)
    body = render_events(sess, attach_dir, rel_attach)
    meta = {
        'src': sess.src, 'session': sess.sid, 'project': sess.project, 'cwd': sess.cwd,
        'branch': sess.branch, 'title': short(sess.title, 120), 'start': start.strftime('%Y-%m-%d %H:%M') if start else '',
        'end': end.strftime('%Y-%m-%d %H:%M') if end else '',
        'human_msgs': sess.count(role='human'), 'ai_msgs': sess.count(role='assistant'),
        'tool_calls': sess.count('tool') + sess.count('tool_err'), 'tool_errors': sess.count('tool_err'),
        'interrupts': sess.count('interrupt'), 'denials': sess.count('denied'), 'blocked': sess.count('blocked'),
    }
    if sub:
        meta['parent'] = sess.parent
        meta['agent'] = sess.label
    out = ['---'] + ['%s: %s' % (k, json.dumps(v, ensure_ascii=False)) for k, v in meta.items() if v not in ('', None)] + ['---', '']
    out.append('# %s' % (sess.title or sess.label or sess.sid))
    if sess.children:
        out.append('\n子 agent（%d 个）：' % len(sess.children))
        for c in sess.children:
            out.append('- [%s](%s)' % (short(c.label or c.title, 80), os.path.relpath(c._path, pdir)))
    out.append(body)
    with open(path, 'w') as f:
        f.write(redact('\n'.join(out)) + '\n')
    sess._path = path
    meta['file'] = os.path.relpath(path, OUT)
    meta['first'] = short(next((e[3] for e in sess.events if e[1] == 'human' or e[2] == 'agent_prompt'), ''), 80)
    return meta

def digest_session(sess, meta):
    """对话骨架：你的全部原话 + 你开口前 AI 的最后一段 + 标记。分析先读这个。"""
    out = ['\n=== [%s] %s · %s · 你%s句 · 工具%s(错%s) · 打断%s 拒绝%s 拦截%s · 子agent%d\nfile: %s' % (
        sess.src, meta['start'], short(sess.title, 60), meta['human_msgs'], meta['tool_calls'], meta['tool_errors'],
        meta['interrupts'], meta['denials'], meta['blocked'], len(sess.children), meta['file'])]
    last_ai = ''
    for ts, role, kind, text, ex in sess.events:
        if role == 'assistant' and kind == 'text':
            last_ai = text
        elif role == 'human':
            if last_ai and kind in ('text', 'answer'):
                out.append('  [AI 先说] ' + short(last_ai, 500))
            last_ai = ''
            tag = {'text': '你', 'answer': '你·回答', 'interrupt': '⚑打断', 'denied': '⚑拒绝'}.get(kind, kind)
            t = text if len(text) <= 1500 else text[:1200] + ' …（共 %d 字，全文见 file）… ' % len(text) + text[-200:]
            out.append('[%s %s] %s' % (tag, tsfmt(ts, '%m-%d %H:%M'), t.strip()))
        elif kind == 'blocked':
            out.append('  ⚑拦截 ' + short(text, 160))
    if last_ai:
        out.append('  [AI 收尾] ' + short(last_ai, 500))
    return redact('\n'.join(out))

def write_jsonl(sess, fh):
    for ts, role, kind, text, ex in sess.events:
        fh.write(json.dumps({'src': sess.src, 'session': sess.sid, 'parent': sess.parent, 'project': sess.project,
                             'ts': tsfmt(ts, '%Y-%m-%dT%H:%M:%S'), 'role': role, 'kind': kind,
                             'text': redact(text)}, ensure_ascii=False) + '\n')

# ---------------------------------------------------------------- 工具调用一行摘要
def tool_line(name, args, cwd=''):
    a = args if isinstance(args, dict) else {}
    if isinstance(args, str):
        try:
            a = json.loads(args)
        except Exception:
            a = {'_': args}
    def rel(p):
        p = str(p or '')
        return os.path.relpath(p, cwd) if cwd and p.startswith(cwd) else p.replace(HOME, '~')
    n = name or '?'
    if n.lower() in ('bash', 'shell', 'run_command', 'exec_command'):
        d = a.get('description') or a.get('toolSummary')
        c = a.get('command') or a.get('CommandLine') or a.get('cmd') or a.get('_')
        return '▸ Bash %s' % (short(d, 80) + ' `' + short(c, 90) + '`' if d else '`' + short(c, 160) + '`')
    for k in ('file_path', 'path', 'Path', 'filePath', 'notebook_path', 'TargetFile', 'AbsolutePath'):
        if a.get(k):
            return '▸ %s %s' % (n, rel(a[k]))
    for k in ('description', 'pattern', 'query', 'Query', 'url', 'skill', 'subject', 'prompt', 'Pattern', 'SearchPath'):
        if a.get(k):
            extra = ' (%s)' % a['subagent_type'] if a.get('subagent_type') else ''
            return '▸ %s %s%s' % (n, short(a[k], 140), extra)
    v = next((x for x in a.values() if isinstance(x, str)), '')
    return '▸ %s %s' % (n, short(v, 120))

def strip_injected(t):
    t = re.sub(r'<system-reminder>[\s\S]*?</system-reminder>', '', t)
    if t.lstrip().startswith('# Files mentioned by the user') and '## My request:' in t:
        files = re.findall(r'^## ([^\n:]+):', t.split('## My request:')[0], re.M)
        t = t.split('## My request:', 1)[1].strip() + ''.join('\n[附件 %s]' % f for f in files)
    m = re.search(r'<command-name>(.*?)</command-name>', t)
    if m:
        args = re.search(r'<command-args>([\s\S]*?)</command-args>', t)
        return (m.group(1) + ' ' + (args.group(1) if args else '')).strip()
    m = re.search(r'<bash-input>([\s\S]*?)</bash-input>', t)
    if m:
        return '! ' + m.group(1).strip()
    if re.match(r'\s*<(local-command-stdout|local-command-caveat|bash-stdout|bash-stderr)', t):
        return ''
    return t.strip()

# ================================================================= Claude Code
KEEP_PREFIX = ('{"type":"user"', '{"type":"assistant"', '{"type":"ai-title"', '{"type":"agent-name"')

def parse_claude_file(path, src='claude', parent=None, label=''):
    sid = os.path.basename(path)[:-6]
    s = Session(src, sid, '_unknown', parent=parent, label=label)
    tools = {}   # tool_use_id -> name
    first_user = True
    for l in open(path, errors='ignore'):
        if l.startswith('{"type":"') and not l.startswith(KEEP_PREFIX):
            continue
        if '"type":"user"' not in l and '"type":"assistant"' not in l and '"aiTitle"' not in l and '"agentName"' not in l:
            continue
        try:
            o = json.loads(l)
        except Exception:
            continue
        t = o.get('type')
        if t == 'ai-title':
            s.title = o.get('aiTitle') or s.title; continue
        if t == 'agent-name':
            s.title = s.title or o.get('agentName'); continue
        if t not in ('user', 'assistant'):
            continue
        if s.cwd == '' and o.get('cwd'):
            s.cwd = o['cwd']; s.project = project_of(o['cwd'])
        if o.get('gitBranch') and not s.branch:
            s.branch = o['gitBranch']
        if o.get('sessionId') and parent is None:
            s.sid = o['sessionId']
        ts = o.get('timestamp')
        m = o.get('message') or {}
        c = m.get('content')
        if t == 'assistant':
            for p in c if isinstance(c, list) else []:
                if p.get('type') == 'text' and p.get('text', '').strip():
                    s.add(ts, 'assistant', 'text', p['text'])
                elif p.get('type') == 'tool_use':
                    tools[p.get('id')] = p.get('name')
                    s.add(ts, 'assistant', 'tool', tool_line(p.get('name'), p.get('input'), s.cwd))
            continue
        # ---- user 行
        if o.get('isCompactSummary'):
            s.add(ts, 'system', 'compact', '[上下文已压缩]'); continue
        origin = (o.get('origin') or {}).get('kind')
        if isinstance(c, list) and any(isinstance(p, dict) and p.get('type') == 'tool_result' for p in c):
            for p in c:
                if not isinstance(p, dict) or p.get('type') != 'tool_result':
                    continue
                rc = p.get('content')
                txt = rc if isinstance(rc, str) else ' '.join(x.get('text', '') for x in rc if isinstance(x, dict)) if isinstance(rc, list) else ''
                name = tools.get(p.get('tool_use_id'))
                if "The user doesn't want to proceed" in txt or 'The user doesn\'t want to take this action' in txt:
                    why = re.search(r'the user said:\s*([\s\S]+)', txt)
                    s.add(ts, 'human', 'denied', '拒绝了 %s%s' % (name, ('：' + why.group(1).strip()) if why else ''))
                elif name in ('AskUserQuestion', 'ExitPlanMode') and not p.get('is_error'):
                    s.add(ts, 'human', 'answer', '[%s] %s' % (name, txt.strip()[:1500]))
                elif p.get('is_error'):
                    if re.search(r'denied|not allowed|blocked by', txt, re.I) and 'auto' in txt.lower():
                        s.add(ts, 'system', 'blocked', '%s：%s' % (name, short(txt, 200)))
                    elif s.events and s.events[-1][2] == 'tool':
                        e = s.events[-1]
                        s.events[-1] = (e[0], e[1], 'tool_err', e[3] + ' → ✗ ' + short(txt, 200), e[4])
            continue
        if isinstance(c, str):
            txt = c
        elif isinstance(c, list):
            txt = '\n'.join(p.get('text', '') if p.get('type') == 'text' else '[图片]' if p.get('type') == 'image' else '' for p in c if isinstance(p, dict))
        else:
            continue
        if '[Request interrupted by user' in txt:
            s.add(ts, 'human', 'interrupt', txt.strip()); continue
        if parent is not None and first_user and not o.get('isMeta'):
            first_user = False
            s.add(ts, 'system', 'agent_prompt', strip_injected(txt)); continue
        is_human = origin == 'human' or (origin is None and not o.get('isMeta') and not o.get('isSidechain') and parent is None)
        clean = strip_injected(txt)
        if not clean:
            continue
        if is_human and not clean.startswith(('<task-notification', '<cross-session', 'Caveat:')):
            s.add(ts, 'human', 'text', clean)
        else:
            if clean.startswith('Base directory for this skill'):
                clean = '[注入: skill %s]' % os.path.basename(clean.split('\n')[0].split(':', 1)[-1].strip())
            s.add(ts, 'system', 'notice', '[%s] %s' % (origin or 'meta', clean))
    return s

def claude_sources(project=None):
    root = os.path.join(HOME, '.claude/projects')
    for d in sorted(glob.glob(os.path.join(root, '*'))):
        for f in sorted(glob.glob(os.path.join(d, '*.jsonl'))):
            yield f

def collect_claude(project=None):
    out = []
    for f in claude_sources():
        s = parse_claude_file(f)
        if project and s.project.lower() != project.lower():
            continue
        subdir = f[:-6] + '/subagents'
        for sf in sorted(glob.glob(subdir + '/*.jsonl')):
            label = ''
            mf = sf[:-6] + '.meta.json'
            if os.path.exists(mf):
                try:
                    mj = json.load(open(mf)); label = mj.get('description') or mj.get('agentType') or ''
                except Exception:
                    pass
            c = parse_claude_file(sf, parent=s.sid, label=label or os.path.basename(sf)[:-6])
            c.project, c.cwd = s.project, c.cwd or s.cwd
            c.sid = os.path.basename(sf)[:-6].replace('agent-', '')
            if c.events:
                s.children.append(c)
        if s.events or s.children:
            out.append(s)
    return out

# ================================================================= Codex
def collect_codex(project=None):
    S = os.path.join(HOME, '.codex/state_5.sqlite')
    T = os.path.join(HOME, '.codex/thread_history_1.sqlite')
    st = sqlite3.connect('file:%s?mode=ro' % S, uri=True)
    th = sqlite3.connect('file:%s?mode=ro' % T, uri=True)
    edges = dict(st.execute('select child_thread_id,parent_thread_id from thread_spawn_edges'))
    rows = st.execute('select id,cwd,title,thread_source,source,git_branch,agent_path,agent_nickname,created_at_ms from threads').fetchall()
    turns = collections.defaultdict(dict)
    for tid, turn, status, started in th.execute('select thread_id,turn_id,status,started_at from thread_turns'):
        turns[tid][turn] = status
    sessions = {}
    for tid, cwd, title, tsrc, source, branch, apath, nick, cms in rows:
        if tsrc == 'guardian_review':
            continue
        parent = edges.get(tid)
        if not parent and tsrc == 'subagent':
            try:
                parent = json.loads(source)['subagent']['thread_spawn']['parent_thread_id']
            except Exception:
                pass
        s = Session('codex', tid, project_of(cwd), cwd, title, parent=parent, branch=branch or '',
                    label=('%s %s' % (nick or '', apath or '')).strip())
        if project and s.project.lower() != project.lower():
            continue
        seen_turns = []
        for turn, ms, js, itype in th.execute('select turn_id,created_at_ms,item_json,item_type from thread_items where thread_id=? order by rollout_ordinal', (tid,)):
            if turn not in seen_turns:
                if seen_turns and turns[tid].get(seen_turns[-1]) == 'interrupted':
                    s.add(ms, 'human', 'interrupt', '[本轮被打断]')
                seen_turns.append(turn)
            try:
                it = json.loads(js)
            except Exception:
                continue
            if itype == 'userMessage':
                parts = []
                for p in it.get('content', []):
                    if p.get('type') == 'text':
                        parts.append(p.get('text', ''))
                    elif 'image' in p.get('type', '').lower():
                        parts.append('[图片]')
                txt = strip_injected('\n'.join(parts))
                if not txt:
                    continue
                if parent and not any(e[2] == 'agent_prompt' for e in s.events):
                    s.add(ms, 'system', 'agent_prompt', txt)
                elif txt.startswith(('<environment_context', '# AGENTS.md', '<user_instructions', '<codex_internal', '<turn_aborted')):
                    s.add(ms, 'system', 'notice', '[注入] ' + txt.split('\n')[0])
                else:
                    s.add(ms, 'human', 'text', txt)
            elif itype == 'agentMessage':
                if it.get('text', '').strip():
                    s.add(ms, 'assistant', 'text', it['text'])
            elif itype == 'commandExecution':
                cmd = it.get('command', '')
                m = re.match(r"/bin/(?:ba)?sh -lc '([\s\S]*)'$", cmd)
                line = '▸ Bash `%s`' % short(m.group(1) if m else cmd, 160)
                if it.get('status') == 'failed' or (it.get('exitCode') not in (None, 0)):
                    s.add(ms, 'assistant', 'tool_err', line + ' → ✗ exit %s %s' % (it.get('exitCode'), short((it.get('aggregatedOutput') or '')[-200:], 160)))
                else:
                    s.add(ms, 'assistant', 'tool', line)
            elif itype == 'fileChange':
                ps = [os.path.relpath(c.get('path', ''), cwd) if cwd and c.get('path', '').startswith(cwd) else c.get('path', '') for c in it.get('changes', [])]
                s.add(ms, 'assistant', 'tool', '▸ Edit %s' % short(', '.join(ps), 160))
            elif itype == 'mcpToolCall':
                s.add(ms, 'assistant', 'tool', tool_line('%s.%s' % (it.get('server'), it.get('tool')), it.get('arguments') or {}, cwd))
            elif itype == 'webSearch':
                s.add(ms, 'assistant', 'tool', '▸ WebSearch %s' % short(it.get('query'), 140))
            elif itype == 'imageView':
                s.add(ms, 'assistant', 'tool', '▸ ViewImage %s' % short(str(it.get('path', '')).replace('file://', '').replace(HOME, '~'), 120))
            elif itype == 'subAgentActivity' and it.get('kind') == 'started':
                s.add(ms, 'assistant', 'tool', '▸ SubAgent %s' % it.get('agentPath', ''))
            elif itype == 'contextCompaction':
                s.add(ms, 'system', 'compact', '[上下文已压缩]')
            elif itype == 'imageGeneration':
                s.add(ms, 'assistant', 'tool', '▸ ImageGen')
        if seen_turns and turns[tid].get(seen_turns[-1]) == 'interrupted':
            s.add(None, 'human', 'interrupt', '[本轮被打断]')
        if not s.title or s.title.lstrip().startswith(('#', '<')):
            s.title = short(next((e[3] for e in s.events if e[1] == 'human' or e[2] == 'agent_prompt'), ''), 40)
        if s.events:
            sessions[tid] = s
    # 子线程挂到父线程
    out = []
    for tid, s in sessions.items():
        if s.parent and s.parent in sessions:
            sessions[s.parent].children.append(s)
        elif s.parent:
            s.parent = None  # 父线程不存在（被跳过/删除）：当作独立会话
            out.append(s)
        else:
            out.append(s)
    return out

# ================================================================= Kimi Code
def collect_kimi(project=None):
    base = os.path.join(HOME, '.kimi-code/sessions')
    ws = {}
    try:
        ws = {k: v.get('root') for k, v in json.load(open(os.path.join(HOME, '.kimi-code/workspaces.json')))['workspaces'].items()}
    except Exception:
        pass
    out = []
    for sdir in sorted(glob.glob(os.path.join(base, 'wd_*/session_*'))):
        wid = os.path.basename(os.path.dirname(sdir))
        root = ws.get(wid) or ''
        proj = project_of(root) if root else re.sub(r'^wd_|_[0-9a-f]{12}$', '', wid)
        if project and proj.lower() != project.lower():
            continue
        sid = os.path.basename(sdir).replace('session_', '')
        main = None
        subs = []
        for wf in sorted(glob.glob(os.path.join(sdir, 'agents/*/wire.jsonl'))):
            agent = os.path.basename(os.path.dirname(wf))
            s = parse_kimi_wire(wf, sid if agent == 'main' else sid[:8] + '-' + agent, proj, root,
                                parent=None if agent == 'main' else sid, label=agent)
            if agent == 'main':
                main = s
            elif s.events:
                subs.append(s)
        if main is None:
            main = Session('kimi', sid, proj, root)
        main.children = subs
        if main.events or subs:
            out.append(main)
    return out

def parse_kimi_wire(wf, sid, proj, root, parent=None, label=''):
    s = Session('kimi', sid, proj, root, parent=parent, label=label)
    lines = open(wf, errors='ignore').read().splitlines()
    use_appended = any('"agent.message.appended"' in l for l in lines)
    want = '"agent.message.appended"' if use_appended else '"context.append_message"'
    last_ts = None
    for l in lines:
        try:
            o = json.loads(l)
        except Exception:
            continue
        t = o.get('type')
        last_ts = o.get('time') or last_ts
        if t == 'turn.cancel' or (t == 'agent.turn.ended' and o.get('outcome') in ('aborted', 'cancelled')):
            if not (s.events and s.events[-1][2] == 'interrupt'):
                s.add(last_ts, 'human', 'interrupt', '[本轮被打断]')
            continue
        if t == 'permission.record_approval_result':
            dec = (o.get('result') or {}).get('decision')
            if dec and dec != 'approved':
                s.add(last_ts, 'human', 'denied', '拒绝了 %s：%s' % (o.get('toolName'), short(o.get('action'), 120)))
            continue
        if t == 'interaction.resolved':
            s.add(last_ts, 'human', 'answer', json.dumps((o.get('response') or {}).get('answers'), ensure_ascii=False))
            continue
        if t == 'session.title' or t == 'title.update':
            s.title = o.get('title') or s.title
        if ('"%s"' % t) != want:
            continue
        if use_appended:
            mm = o['message'].get('message', {}); meta = o['message'].get('meta', {})
            kind = (meta.get('origin') or {}).get('kind'); source = meta.get('source')
            ts = meta.get('createdAt') or last_ts
        else:
            mm = o['message']; kind = (mm.get('origin') or {}).get('kind'); source = None
            ts = last_ts
        role = mm.get('role')
        content = mm.get('content') or []
        text = '\n'.join(p.get('text', '') for p in content if isinstance(p, dict) and p.get('type') == 'text') if isinstance(content, list) else str(content)
        if role == 'user':
            text = strip_injected(text)
            if not text:
                continue
            if parent and not any(e[2] == 'agent_prompt' for e in s.events):
                s.add(ts, 'system', 'agent_prompt', text)
            elif kind == 'user' and source in (None, 'input'):
                s.add(ts, 'human', 'text', text)
            else:
                s.add(ts, 'system', 'notice', '[%s] %s' % (kind or source, text))
        elif role == 'assistant':
            if text.strip():
                s.add(ts, 'assistant', 'text', text)
            for tc in mm.get('toolCalls') or []:
                fn = tc.get('function') or {}
                s.add(ts, 'assistant', 'tool', tool_line(tc.get('name') or fn.get('name'), tc.get('arguments') or tc.get('input') or fn.get('arguments'), root))
        elif role == 'tool':
            if (mm.get('isError') or o['message'].get('meta', {}).get('isError') if use_appended else mm.get('isError')) and s.events and s.events[-1][2] == 'tool':
                e = s.events[-1]
                s.events[-1] = (e[0], e[1], 'tool_err', e[3] + ' → ✗ ' + short(text, 160), e[4])
    if not s.title:
        s.title = short(next((e[3] for e in s.events if e[1] == 'human'), ''), 40)
    return s

# ================================================================= opencode
def collect_opencode(project=None):
    db = sqlite3.connect('file:%s?mode=ro' % os.path.join(HOME, '.local/share/opencode/opencode.db'), uri=True)
    sess = {}
    for sid, parent, d, title, tc in db.execute('select id,parent_id,directory,title,time_created from session'):
        s = Session('opencode', sid, project_of(d), d, title, parent=parent, label=title)
        if project and s.project.lower() != project.lower():
            continue
        sess[sid] = s
    msgs = {}
    for mid, sid, tc, data in db.execute('select id,session_id,time_created,data from message order by time_created,id'):
        if sid in sess:
            msgs[mid] = (sid, tc, json.loads(data).get('role'))
    for mid, sid, tc, data in db.execute('select message_id,session_id,time_created,data from part order by time_created,id'):
        if mid not in msgs:
            continue
        _, mtc, role = msgs[mid]
        s = sess[sid]
        p = json.loads(data)
        pt = p.get('type')
        if pt == 'text':
            txt = (p.get('text') or '').strip()
            if not txt:
                continue
            if role == 'user':
                if p.get('synthetic'):
                    s.add(tc, 'system', 'notice', '[注入] ' + txt.split('\n')[0])
                elif s.parent and not any(e[2] == 'agent_prompt' for e in s.events):
                    s.add(tc, 'system', 'agent_prompt', txt)
                else:
                    s.add(tc, 'human', 'text', txt)
            else:
                s.add(tc, 'assistant', 'text', txt)
        elif pt == 'tool':
            stt = p.get('state') or {}
            line = tool_line(p.get('tool'), stt.get('input') or {}, s.cwd)
            if stt.get('status') == 'error':
                err = stt.get('error') or ''
                if 'rejected' in str(err).lower():
                    s.add(tc, 'human', 'denied', '拒绝了 %s' % p.get('tool'))
                else:
                    s.add(tc, 'assistant', 'tool_err', line + ' → ✗ ' + short(err, 160))
            else:
                s.add(tc, 'assistant', 'tool', line)
        elif pt == 'patch':
            s.add(tc, 'assistant', 'tool', '▸ Patch %s' % short(', '.join(os.path.relpath(f, s.cwd) if s.cwd and f.startswith(s.cwd) else f for f in p.get('files', [])), 140))
        elif pt == 'compaction':
            s.add(tc, 'system', 'compact', '[上下文已压缩]')
    out = []
    for sid, s in sess.items():
        if not s.events:
            continue
        if s.parent and s.parent in sess:
            sess[s.parent].children.append(s)
        else:
            s.parent = None
            out.append(s)
    return out

# ================================================================= Gemini (antigravity)
def pb_walk(b, path, out, depth=0):
    """无 schema 的 protobuf 解析：收集 (路径, 字符串) 与 (路径, 整数)。返回能否完整解析。"""
    def varint(b, i):
        r = s = 0
        while True:
            x = b[i]; i += 1; r |= (x & 0x7f) << s; s += 7
            if x < 128:
                return r, i
    i = 0
    try:
        while i < len(b):
            k, i = varint(b, i); f, w = k >> 3, k & 7
            if f == 0:
                return False
            if w == 0:
                v, i = varint(b, i); out.append((path + '.' + str(f), v))
            elif w == 1:
                i += 8
            elif w == 5:
                i += 4
            elif w == 2:
                n, i = varint(b, i); v = b[i:i + n]; i += n
                if i > len(b):
                    return False
                p = path + '.' + str(f)
                if depth < 12 and n > 1 and pb_walk(v, p, [], depth + 1):
                    pb_walk(v, p, out, depth + 1)
                else:
                    try:
                        out.append((p, v.decode('utf-8')))
                    except UnicodeDecodeError:
                        pass
            else:
                return False
        return True
    except Exception:
        return False

def collect_gemini(project=None):
    out = []
    for f in sorted(glob.glob(os.path.join(HOME, '.gemini/antigravity-cli/conversations/*.db'))):
        sid = os.path.basename(f)[:-3]
        try:
            db = sqlite3.connect('file:%s?mode=ro' % f, uri=True)
            rows = db.execute('select idx,step_type,metadata,step_payload from steps order by idx').fetchall()
        except Exception:
            continue
        s = Session('gemini', sid, '_unknown')
        projs = collections.Counter()
        last_ts = os.path.getmtime(f)
        for idx, st, meta, payload in rows:
            mo = []; pb_walk(meta or b'', '', mo)
            ints = [v for p, v in mo if isinstance(v, int) and 1.75e9 < v < 1.85e9]
            ts = ints[0] if ints else None
            items = []; pb_walk(payload or b'', '', items)
            strs = [(p, v) for p, v in items if isinstance(v, str)]
            for p, v in strs:
                for m in re.findall(r'/home/[^/]+/projects/([A-Za-z0-9_.\-]+)', v):
                    projs[m] += 1
            if st == 14:
                txt = '\n'.join(v for p, v in strs if p == '.19.2')
                imgs = sum(1 for p, v in strs if 'uploaded_media' in v)
                if txt or imgs:
                    s.add(ts, 'human', 'text', txt + ('\n[图片]' * imgs))
            elif st == 15:
                txt = next((v for p, v in strs if p == '.20.1'), '')
                if txt.strip():
                    s.add(ts, 'assistant', 'text', txt)
                names = [v for p, v in strs if p == '.20.7.2']
                args = [v for p, v in strs if p == '.20.7.3']
                for i, n in enumerate(names):
                    s.add(ts, 'assistant', 'tool', tool_line(n, args[i] if i < len(args) else '', ''))
        if projs:
            s.project = projs.most_common(1)[0][0]
            s.cwd = '%s/projects/%s' % (HOME, s.project)
        if project and s.project.lower() != project.lower():
            continue
        # 没有可靠时间戳时，用文件修改时间兜底
        if not any(e[0] for e in s.events):
            s.events = [(last_ts,) + e[1:] for e in s.events]
        s.title = short(next((e[3] for e in s.events if e[1] == 'human'), ''), 40)
        if s.events:
            out.append(s)
    return out

# ================================================================= Trae（主库加密，只能拿到输入历史与会话记忆）
def collect_trae(project=None):
    out = []
    for vs in sorted(glob.glob(os.path.join(HOME, '.config/Trae*/User/workspaceStorage/*/state.vscdb'))):
        try:
            db = sqlite3.connect('file:%s?mode=ro' % vs, uri=True)
            row = db.execute("select value from ItemTable where key='icube-ai-agent-storage-input-history'").fetchone()
        except Exception:
            continue
        if not row:
            continue
        folder = ''
        wj = os.path.join(os.path.dirname(vs), 'workspace.json')
        if os.path.exists(wj):
            try:
                folder = json.load(open(wj)).get('folder', '').replace('file://', '')
            except Exception:
                pass
        from urllib.parse import unquote
        folder = unquote(folder)
        proj = project_of(folder)
        if project and proj.lower() != project.lower():
            continue
        app = 'Trae CN' if 'Trae CN' in vs else 'Trae'
        s = Session('trae', hashlib.md5(vs.encode()).hexdigest()[:12], proj, folder, '%s 输入历史' % app)
        mt = os.path.getmtime(vs)
        try:
            hist = json.loads(row[0])
        except Exception:
            continue
        s.add(mt, 'system', 'notice', '%s 的对话库已加密，这里只有你在该工作区的输入历史（无 AI 回复，无逐条时间）' % app)
        for h in hist:
            t = (h.get('inputText') or '').strip()
            if t:
                s.add(None, 'human', 'text', t)
        out.append(s)
    for mf in sorted(glob.glob(os.path.join(HOME, '.trae/memory/projects/*/*/*.jsonl'))):
        proj = project_of('/projects/' + re.sub(r'^-home-[^-]+-projects-', '', os.path.basename(os.path.dirname(os.path.dirname(mf)))).split('--')[0])
        if project and proj.lower() != project.lower():
            continue
        s = Session('trae', os.path.basename(mf)[15:27], proj, '', 'Trae 会话记忆摘要')
        for l in open(mf, errors='ignore'):
            try:
                o = json.loads(l)
            except Exception:
                continue
            s.add(o.get('message_summary_time'), 'system', 'notice', '意图：%s；动作：%s；结果：%s' % (o.get('intent'), '、'.join(o.get('actions') or []), o.get('outcome')))
        if s.events:
            out.append(s)
    return out

# ================================================================= 主流程
COLLECTORS = {'claude': collect_claude, 'codex': collect_codex, 'kimi': collect_kimi,
              'opencode': collect_opencode, 'gemini': collect_gemini, 'trae': collect_trae}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default=','.join(COLLECTORS))
    ap.add_argument('--project')
    ap.add_argument('--out', help='输出目录，默认 $AGENT_HISTORY_DIR 或 ~/agent-history')
    a = ap.parse_args()
    global OUT
    if a.out:
        OUT = os.path.abspath(os.path.expanduser(a.out))
    md_root = os.path.join(OUT, 'md')
    os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
    idx_path = os.path.join(OUT, 'index.csv')
    index = {}
    csv.field_size_limit(sys.maxsize)
    if os.path.exists(idx_path):
        for r in csv.DictReader(open(idx_path)):
            index[(r['src'], r['session'])] = r
    for name in a.only.split(','):
        t0 = dt.datetime.now()
        try:
            sessions = COLLECTORS[name](a.project)
        except Exception as e:
            print('[%s] 失败：%r' % (name, e), file=sys.stderr)
            continue
        # 本来源重跑：先清掉索引里该来源（及所选项目）的旧行
        for k in [k for k, r in index.items() if r['src'] == name and (not a.project or r['project'].lower() == a.project.lower())]:
            del index[k]
        jpath = os.path.join(OUT, 'data', name + ('-' + a.project if a.project else '') + '.jsonl')
        nsub = 0
        def write_children(s, jf):
            n = 0
            for c in s.children:
                c.project = s.project
                n += write_children(c, jf)
                write_session(c, md_root, None)
                write_jsonl(c, jf); n += 1
            return n
        digests = collections.defaultdict(list)
        with open(jpath, 'w') as jf:
            for s in sessions:
                nsub += write_children(s, jf)
                meta = write_session(s, md_root, None)
                write_jsonl(s, jf)
                meta['subagents'] = len(s.children)
                index[(name, s.sid)] = meta
                digests[s.project].append((meta['start'], digest_session(s, meta)))
        for proj, ds in digests.items():
            d = os.path.join(OUT, 'digest', slug(proj, 60)); os.makedirs(d, exist_ok=True)
            with open(os.path.join(d, name + '.md'), 'w') as f:
                f.write('# %s · %s 对话骨架（%d 个会话，按时间排序）\n' % (proj, name, len(ds)))
                f.write('\n'.join(x[1] for x in sorted(ds)) + '\n')
        print('[%s] 会话 %d，子 agent %d，用时 %.1fs' % (name, len(sessions), nsub, (dt.datetime.now() - t0).total_seconds()))
    cols = ['src', 'project', 'start', 'end', 'title', 'human_msgs', 'ai_msgs', 'tool_calls', 'tool_errors',
            'interrupts', 'denials', 'blocked', 'subagents', 'branch', 'session', 'file', 'first']
    rows = sorted(index.values(), key=lambda r: (r.get('project', ''), r.get('start', '')))
    with open(idx_path, 'w', newline='') as f:
        w = csv.DictWriter(f, cols, extrasaction='ignore'); w.writeheader(); w.writerows(rows)
    with open(os.path.join(OUT, 'INDEX.md'), 'w') as f:
        f.write('# Agent 对话档案索引\n\n生成于 %s。每行一个会话；子 agent 会话挂在父会话文件里。\n' % dt.datetime.now().strftime('%Y-%m-%d %H:%M'))
        by = collections.defaultdict(list)
        for r in rows:
            by[r['project']].append(r)
        f.write('\n| 项目 | 会话数 | 你的消息 | 打断 | 拒绝 |\n|---|---|---|---|---|\n')
        for p, rs in sorted(by.items(), key=lambda kv: -sum(int(r['human_msgs'] or 0) for r in kv[1])):
            f.write('| %s | %d | %d | %d | %d |\n' % (p, len(rs), sum(int(r['human_msgs'] or 0) for r in rs),
                    sum(int(r['interrupts'] or 0) for r in rs), sum(int(r['denials'] or 0) for r in rs)))
        for p, rs in sorted(by.items()):
            f.write('\n## %s\n\n| 开始 | 来源 | 标题 | 你/AI | 工具(错) | 打断/拒绝 | 子agent |\n|---|---|---|---|---|---|---|\n' % p)
            for r in rs:
                f.write('| %s | %s | [%s](%s) | %s/%s | %s(%s) | %s/%s | %s |\n' % (
                    r['start'], r['src'], short(r['title'] or r['first'], 50).replace('|', '/'), r['file'],
                    r['human_msgs'], r['ai_msgs'], r['tool_calls'], r['tool_errors'], r['interrupts'], r['denials'], r.get('subagents', 0)))

if __name__ == '__main__':
    main()
