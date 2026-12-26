#!/usr/bin/env python3
"""Old PDF -> material source (HTML) for render.mjs. The text is taken exactly; look at the structure by eye.

    python3 extract.py <old.pdf> <material.html>

Needs: pip install pymupdf fonttools uharfbuzz. Bangla set in Kalpurush is read
from the glyphs and proven by shaping it again; what cannot be proven is marked
with ⟦ ⟧ or ⟨ ⟩. A PDF that holds only pictures gives an empty file: type it.
"""
import json,os,re,sys
from layout import doc,tohtml
def tidy(h):
    h=re.sub(r'<(h[234])>(.*?)</\1>',lambda k:f'<{k[1]}>'+re.sub('</?u>','',k[2])+f'</{k[1]}>',h)
    # a one-column table is a box
    def one(t):
        t=t.group(0)
        if t.count('<col ')!=1: return t
        rows=[re.sub('</?t[dh][^>]*>','',r) for r in re.findall(r'<tr>(.*?)</tr>',t,re.S)]; o='<div class="box">'
        for k,r in enumerate(rows):
            ps=r.split('<br>')
            for j,p in enumerate(ps): o+='\n'+(f'<h4>{re.sub("</?b>","",p)}</h4>' if j==0 and k==0 and len(rows)>1 and len(p)<90 else f'<p>{p}</p>')
        return o+'\n</div>'
    h=re.sub(r'<table>.*?</table>',one,h,flags=re.S)
    h=h.replace('<li class=right>','<li class="right">')
    # a row cut by the old page break is one row again
    def join(m):
        A=re.findall(r'<t[dh][^>]*>.*?</t[dh]>',m[1],re.S); B=re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',m[3],re.S)
        if len(A)!=len(B) or all(x.strip() for x in B) or (re.fullmatch(r'\d+',B[0].strip()) and not any(x.strip() for x in B[1:])): return m[0]
        o=''
        for x,y in zip(A,B):
            y=y.strip(); bn=lambda t:bool(re.match(r'[^A-Za-zÄÖÜäöü]*[\u0980-\u09ff]',t))
            if y:
                i=x.rindex('</t'); t=x[:i]; sep='<br>' if bn(y) and not re.search(r'[\u0980-\u09ff]',t) else ' '; x=t+(sep if re.sub('<[^>]+>','',t).strip() else '')+y+x[i:]
            o+=x
        return '<tr>'+o+'</tr>\n'+re.sub(r'<!-- CHECK.*?-->\s*','',m[2])
    h=re.sub(r'(<tr>(?:(?!</tr>).)*</tr>)\s*((?:<!--(?:(?!-->).)*-->\s*)*<!-- page \d+ -->\s*(?:<!--(?:(?!-->).)*-->\s*)*)(<tr>.*?</tr>)',join,h,flags=re.S)
    # "A) x B) y C) z" on one line -> one option per item; a number followed by options is a question
    def split(t,first):
        up=first.isupper(); out=[]; cur=first; rest=t
        while True:
            nx=chr(ord(cur)+1); k=re.search(r'(?:\s*\|\s*|\s+|^)(?:<b>)?'+nx+r'\)(?:</b>)?\s+',rest)
            if not k: out.append((cur,rest)); return out
            out.append((cur,rest[:k.start()])); rest=rest[k.end():]; cur=nx
    plain=lambda x:re.sub('<.*?>','',x)
    lists=[]
    def num(u):
        it=re.findall(r'(<!-- page \d+ -->)|<li( class="right")?><b class="no">(.*?)</b> (.*?)</li>',u[1],re.S); G=[]
        if not any(re.match(r'[Aa]\)',l) for _,_,l,_ in it): return u[0]
        for pg,r,l,t in it:
            if pg: G.append(('c',pg)); continue
            if re.fullmatch(r'[A-Ha-h]\)',l):
                g=[(x,y,r) for x,y in split(t,l[0])]
                last=next((q for q in reversed(G) if q[0]!='c'),None)
                if last and last[0]=='o' and l[0] not in 'Aa': last[1].extend(g)
                else: G.append(('o',g))
            else: G.append(('q',l,t))
        o=[]
        for i,g in enumerate(G):
            if g[0]=='c': o.append(g[1])
            elif g[0]=='q':
                nxt=next((q[0] for q in G[i+1:] if q[0]!='c'),None)
                o.append(f'<h4><b>{g[1]}</b> {re.sub("</?b>","",g[2])}</h4>' if nxt=='o' else f'<ul class="num">\n<li><b class="no">{g[1]}</b> {g[2]}</li>\n</ul>')
            else:
                mx=max(len(plain(y)) for _,y,_ in g[1]); lists.append((mx,len(g[1]))); o.append(f'<ul class="@{mx},{len(g[1])}@">\n'+'\n'.join(f'<li{r}><b class="no">{x})</b> {y}</li>' for x,y,r in g[1])+'\n</ul>')
        return '\n'.join(o)
    h=re.sub(r'<ul class="num">(.*?)</ul>',num,h,flags=re.S)
    if lists:
        m1=max(a for a,_ in lists); k=max(b for _,b in lists); four=k==4 and m1<=22; three=k==3 and m1<=30
        h=re.sub(r'class="@(\d+),(\d+)@"',lambda q:'class="opt x4"' if four else 'class="opt x3"' if three else 'class="opt"' if int(q[1])<52 and int(q[2])>1 else 'class="num"',h)
    h=re.sub(r'<colgroup>.*?</colgroup>','',h)
    return h
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8')  # Windows consoles default to cp1252
    if len(sys.argv)!=3: sys.exit(__doc__)
    src,out=sys.argv[1:]; D=doc(src); h=tidy(tohtml(D)); name=os.path.splitext(os.path.basename(src))[0]
    open(out,'w',encoding='utf-8').write('<!-- '+json.dumps(dict(title=name,eyebrow='',level='',sub='',header=''),ensure_ascii=False)+' -->\n'+h+'\n')
    # running headers, footers and repeated table heads; check.py reads this file
    open(out+'.dropped.txt','w',encoding='utf-8').write('\n'.join(s for _,s in D['dropped']))
    print(f"{out}: {D['pages']} pages, {h.count('<table>')} tables, {len(D['dropped'])} running lines dropped, {h.count('⟦')+h.count('⟨')} words to type by eye")
