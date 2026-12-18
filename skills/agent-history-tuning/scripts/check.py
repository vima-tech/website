#!/usr/bin/env python3
"""两项自检，分析前后各跑一次。

  python3 -I check.py leaks  <文件或目录 ...>        用 dump.py 的脱敏规则再扫一遍，列出还没脱敏的命中（只报位置和类型，不打印原文）
  python3 -I check.py leaks --fix <文件或目录 ...>   就地脱敏（用于证据卡等 dump 之后才生成的文件）
  python3 -I check.py quotes <cards 目录> [--root 档案目录]
                                                   逐张核对证据卡的 quote 是否能在档案原文里逐字找到
quotes 判定：整句命中=ok；按标点切段后每段都命中=segments（多半是 AI 拼接了两句，人工看一眼）；否则=missing（必须修或删卡）。
"""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dump import SECRET_RES, redact  # 与转储同一套规则

def files(args):
    for p in args:
        if os.path.isdir(p):
            for f in glob.glob(os.path.join(p, '**', '*'), recursive=True):
                if os.path.isfile(f) and f.endswith(('.md', '.jsonl', '.csv', '.txt')):
                    yield f
        else:
            yield p

def leaks(args):
    fix = '--fix' in args; args = [x for x in args if x != '--fix']
    hits = 0
    for f in files(args):
        txt = open(f, encoding='utf-8', errors='replace').read()
        if fix and f.endswith('.jsonl'):
            out = []
            for l in txt.splitlines():
                if not l.strip(): continue
                o = json.loads(l)
                out.append(json.dumps({k: redact(v) if isinstance(v, str) else v for k, v in o.items()}, ensure_ascii=False))
            new = '\n'.join(out) + '\n'
        else:
            new = redact(txt)
        if new != txt:
            n = 0
            for rx, kind in SECRET_RES:
                for m in rx.finditer(txt):
                    if '‹已脱敏' in m.group(0):
                        continue
                    n += 1
                    if not fix:
                        print('%s:%d  %s' % (f, txt.count('\n', 0, m.start()) + 1, kind or '口令/密钥赋值'))
            hits += n
            if fix:
                open(f, 'w', encoding='utf-8').write(new); print('已脱敏', f)
    print('命中', hits, '处' + ('（已就地脱敏）' if fix else ''))

def quotes(args):
    root = os.environ.get('AGENT_HISTORY_DIR') or os.path.expanduser('~/agent-history')
    if '--root' in args:
        i = args.index('--root'); root = os.path.expanduser(args[i + 1]); del args[i:i + 2]
    norm = lambda s: re.sub(r'\s+', '', s)
    cache, stat = {}, {'ok': 0, 'segments': 0, 'missing': 0}
    for f in sorted(glob.glob(os.path.join(args[0], '*.jsonl'))):
        for i, l in enumerate(open(f, encoding='utf-8')):
            if not l.strip(): continue
            c = json.loads(l); q = norm(c.get('quote', ''))
            p = os.path.join(root, c.get('file', ''))
            if p not in cache:
                cache[p] = norm(open(p, encoding='utf-8', errors='replace').read()) if os.path.isfile(p) else ''
            doc = cache[p]
            if q and q in doc:
                r = 'ok'
            elif q and all(seg in doc for seg in re.split(r'[，。；！？、…,.;!?「」“”]+', q) if len(seg) >= 4):
                r = 'segments'
            else:
                r = 'missing'
            stat[r] += 1
            if r != 'ok':
                print('%s  %s#%d  %s' % (r, os.path.basename(f), i + 1, c.get('quote', '')[:60]))
    print(stat)

if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('leaks', 'quotes'):
        raise SystemExit(__doc__)
    {'leaks': leaks, 'quotes': quotes}[sys.argv[1]](sys.argv[2:])
