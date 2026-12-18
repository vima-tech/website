#!/usr/bin/env python3
"""把某项目各来源的对话骨架按会话开始时间混排，切成大小相近的批次，供 Map 阶段分批抽取。

用法：python3 -I batch.py 项目 批数 [--root 档案目录] [--since YYYY-MM-DD]
再次复盘时用 --since 只取上次之后开始的会话。
输出：<档案目录>/analysis/<项目>/batches/batch-NN.md
批数建议：骨架总字数 ÷ 17 万左右（一批约一个子任务的上下文能从头读到尾）。
"""
import argparse, glob, os, re

ap = argparse.ArgumentParser()
ap.add_argument('project'); ap.add_argument('n', type=int)
ap.add_argument('--root', default=os.environ.get('AGENT_HISTORY_DIR') or os.path.expanduser('~/agent-history'))
ap.add_argument('--since', default='', help='只取这一天及之后开始的会话')
a = ap.parse_args()

blocks = []
for f in glob.glob(os.path.join(a.root, 'digest', a.project, '*.md')):
    txt = open(f, encoding='utf-8').read()
    for b in txt.split('\n=== [')[1:]:
        b = '=== [' + b
        m = re.match(r'=== \[\w+\] (\S+ \S+)', b)
        blocks.append((m.group(1) if m else '', b))
if not blocks:
    raise SystemExit('没有找到 %s/digest/%s/*.md，先跑 dump.py' % (a.root, a.project))
blocks = [x for x in blocks if x[0] >= a.since]
if not blocks:
    raise SystemExit('%s 之后没有会话' % a.since)
blocks.sort()
total = sum(len(b) for _, b in blocks); per = total / a.n
out = os.path.join(a.root, 'analysis', a.project, 'batches'); os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(out, 'batch-*.md')):
    os.remove(f)  # 上次切得更多时留下的旧批次，不清会被当成本次的批次
day = lambda b: re.match(r'=== \[\w+\] (\S+)', b).group(1)
cur, size, k = [], 0, 1
for i, (_, b) in enumerate(blocks):
    cur.append(b); size += len(b)
    if size >= per * k and k < a.n or i == len(blocks) - 1:
        with open(os.path.join(out, 'batch-%02d.md' % k), 'w', encoding='utf-8') as f:
            f.write('# %s 对话骨架 第 %d/%d 批（%s ~ %s，%d 个会话）\n\n' % (a.project, k, a.n, day(cur[0]), day(cur[-1]), len(cur)) + '\n'.join(cur))
        print('batch-%02d' % k, len(cur), '会话', sum(len(x) for x in cur), '字')
        cur, k = [], k + 1
print('合计', total, '字 →', out)
