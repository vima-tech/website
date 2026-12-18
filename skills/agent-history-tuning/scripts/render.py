#!/usr/bin/env python3
"""Reduce 阶段出稿：把模板里的占位符换成证据卡里的原文，保证引用的原话一字不差、不是汇总时凭印象改写的。

用法：python3 -I render.py --cards <cards 目录> --tpl <模板目录> --out <输出目录> [模板文件名 ...]
     不给文件名就渲染模板目录下全部 *.md。

卡片编号：cards/batch-NN.jsonl 的第 M 行记作 NN-MM（如 03-17）。
模板里可写的占位符：
  {{ev:03-17}}          → 「原话」（日期 · 来源 · `档案路径`）
  {{claim:03-17}}       → 卡片结论（日期，范围）
  {{n:03-17,05-02}}     → 这几张卡 count 之和（用于“约 N 次”）
  {{ids:03-17,05-02}}   → 卡片编号列表（便于回查）
结束时打印：引用了不存在的卡（必须修）、没被任何产物引用的卡（检查是否漏掉）。
"""
import argparse, glob, json, os, re

ap = argparse.ArgumentParser()
ap.add_argument('--cards', required=True); ap.add_argument('--tpl', required=True); ap.add_argument('--out', required=True)
ap.add_argument('names', nargs='*')
a = ap.parse_args()

cards = {}
for f in sorted(glob.glob(os.path.join(a.cards, '*.jsonl'))):
    b = re.search(r'(\d+)', os.path.basename(f)).group(1)[-2:].zfill(2)
    for i, l in enumerate(open(f, encoding='utf-8')):
        if l.strip():
            cards['%s-%02d' % (b, i + 1)] = json.loads(l)

used, missing = set(), []
def pick(x):
    x = x.strip(); used.add(x); return cards[x]
def ev(m):
    c = pick(m.group(1)); return '「%s」（%s · %s · `%s`）' % (c['quote'], c['date'], c['src'], c['file'])
def claim(m):
    c = pick(m.group(1)); return '%s（%s，%s）' % (c['claim'], c['date'], c['scope'])
def n(m):
    return str(sum(int(pick(x).get('count', 1)) for x in m.group(1).split(',')))
def ids(m):
    xs = [x.strip() for x in m.group(1).split(',')]
    for x in xs: pick(x)
    return '、'.join(xs)

names = a.names or [os.path.basename(p) for p in sorted(glob.glob(os.path.join(a.tpl, '*.md')))]
os.makedirs(a.out, exist_ok=True)
for name in names:
    src = open(os.path.join(a.tpl, name), encoding='utf-8').read()
    for grp in re.findall(r'\{\{(?:ev|n|ids|claim):([^}]+)\}\}', src):
        missing += [(name, x.strip()) for x in grp.split(',') if x.strip() not in cards]
    if any(m[0] == name for m in missing):
        continue
    out = re.sub(r'\{\{ev:([0-9]{2}-[0-9]{2})\}\}', ev, src)
    out = re.sub(r'\{\{claim:([0-9]{2}-[0-9]{2})\}\}', claim, out)
    out = re.sub(r'\{\{n:([^}]+)\}\}', n, out)
    out = re.sub(r'\{\{ids:([^}]+)\}\}', ids, out)
    open(os.path.join(a.out, name), 'w', encoding='utf-8').write(out)
print('不存在的卡（这些文件未输出，先修模板）:', missing or '无')
print('引用 %d / 共 %d 张卡' % (len(used), len(cards)))
unused = sorted(set(cards) - used)
print('未引用 %d 张:' % len(unused), ' '.join(unused))
