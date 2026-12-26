#!/usr/bin/env python3
"""Is every word of the old PDF in the new source, and nothing else?

    python3 check.py <old.pdf> <material.html>

Ticks, dots, blanks (___) and | are not compared: look at those yourself.
"""
import collections,html,os,re,sys,pymupdf
from words import words
norm=lambda t:re.sub(r'[\s\u200c\u200d_•●▪☐·|]+','',t)
count=lambda t:collections.Counter(x for x in map(norm,t.split()) if x)
sys.stdout.reconfigure(encoding='utf-8')  # Windows consoles default to cp1252
if len(sys.argv)!=3: sys.exit(__doc__)
old,new=sys.argv[1:]; s=open(new,encoding='utf-8').read()
s=re.sub(r'<colgroup.*?</colgroup>|<!--.*?-->','',s,flags=re.S)
s=html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'</?(b|i|u|em|span|sub|sup)( [^>]*)?>','',s)))
d=open(new+'.dropped.txt',encoding='utf-8').read().replace('(repeated table head)','') if os.path.exists(new+'.dropped.txt') else ''
a=count(' '.join(w['t'] for p in pymupdf.open(old) for w in words(p)[0])); b=count(s); miss=a-b-count(d); extra=b-a
print('words',sum(a.values())); print('missing',sum(miss.values()),dict(miss)); print('extra',sum(extra.values()),dict(extra))
sys.exit(1 if miss or extra else 0)
