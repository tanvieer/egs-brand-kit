"""PDF -> draft HTML fragment (headings, paragraphs, lists, tables, boxes), text exact."""
import re,collections,html,pymupdf
from words import words
ESC=lambda s: html.escape(s,quote=False)
def segs(page):
    H=[];V=[];F=[];PW,PH=page.rect.width,page.rect.height
    for d in page.get_drawings():
        for it in d['items']:
            if it[0]=='re':
                r=it[1]; w,h=r.width,r.height
                if h<=1.7 and w>2: H.append((r.x0,r.x1,(r.y0+r.y1)/2))
                elif w<=1.7 and h>2: V.append((r.y0,r.y1,(r.x0+r.x1)/2))
                elif w>2 and h>2:
                    if d['type'] in('s','fs') and d.get('color') and (d.get('width') or 1)>0:
                        H+=[(r.x0,r.x1,r.y0),(r.x0,r.x1,r.y1)]; V+=[(r.y0,r.y1,r.x0),(r.y0,r.y1,r.x1)]
                    if d.get('fill') and w*h<.8*PW*PH: F.append((r.x0,r.y0,r.x1,r.y1,tuple(round(c,2) for c in d['fill'])))
            elif it[0]=='l':
                a,b=it[1],it[2]
                if abs(a.y-b.y)<.8 and abs(a.x-b.x)>2: H.append((min(a.x,b.x),max(a.x,b.x),(a.y+b.y)/2))
                elif abs(a.x-b.x)<.8 and abs(a.y-b.y)>2: V.append((min(a.y,b.y),max(a.y,b.y),(a.x+b.x)/2))
    return H,V,F
def uniq(v,tol):
    out=[]
    for x in sorted(v):
        if out and x-out[-1][-1]<=tol: out[-1].append(x)
        else: out.append([x])
    return [sum(g)/len(g) for g in out]
def tables(H,V):
    S=[('h',)+h for h in H]+[('v',)+v for v in V]; n=len(S); par=list(range(n))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    T=2.2
    hs=[i for i in range(n) if S[i][0]=='h']; vs=[i for i in range(n) if S[i][0]=='v']
    for i in hs:
        _,x0,x1,y=S[i]
        for j in vs:
            _,y0,y1,x=S[j]
            if x0-T<=x<=x1+T and y0-T<=y<=y1+T: par[f(i)]=f(j)
    # collinear pieces that touch
    for L in (hs,vs):
        L=sorted(L,key=lambda i:(round(S[i][3]),S[i][1]))
        for a,b in zip(L,L[1:]):
            if abs(S[a][3]-S[b][3])<1.2 and S[b][1]-S[a][2]<T: par[f(a)]=f(b)
    G=collections.defaultdict(list)
    for i in range(n): G[f(i)].append(S[i])
    out=[]
    for g in G.values():
        h=[s for s in g if s[0]=='h']; v=[s for s in g if s[0]=='v']
        if len(h)<2 or len(v)<2: continue
        xs=uniq([s[3] for s in v],2.5); ys=uniq([s[3] for s in h],2.5)
        if len(xs)<2 or len(ys)<2 or xs[-1]-xs[0]<30 or ys[-1]-ys[0]<8: continue
        R,C=len(ys)-1,len(xs)-1; p={(r,c):(r,c) for r in range(R) for c in range(C)}
        def g2(a):
            while p[a]!=a: a=p[a]
            return a
        hb=lambda y,x:any(abs(s[3]-y)<3 and s[1]-1.5<=x<=s[2]+1.5 for s in h)
        vb=lambda x,y:any(abs(s[3]-x)<3 and s[1]-1.5<=y<=s[2]+1.5 for s in v)
        for r in range(R):
            for c in range(C):
                mx,my=(xs[c]+xs[c+1])/2,(ys[r]+ys[r+1])/2
                if c+1<C and not vb(xs[c+1],my): p[g2((r,c+1))]=g2((r,c))
                if r+1<R and not hb(ys[r+1],mx): p[g2((r+1,c))]=g2((r,c))
        cells=collections.defaultdict(list)
        for k in p: cells[g2(k)].append(k)
        out.append(dict(x0=xs[0],x1=xs[-1],y0=ys[0],y1=ys[-1],xs=xs,ys=ys,cells=[(min(a for a,_ in k),min(b for _,b in k),max(a for a,_ in k)+1,max(b for _,b in k)+1) for k in cells.values()]))
    # drop tables inside another one's cell (keep the outer; its text is still read)
    return sorted(out,key=lambda t:(t['y0'],t['x0']))
def lines(W):
    L=[]
    for w in sorted(W,key=lambda w:(w['y'],w['x0'])):
        for l in reversed(L[-4:]):
            if abs(l[0]['y']-w['y'])<=2.4: l.append(w); break
        else: L.append([w])
    for l in L: l.sort(key=lambda w:w['x0'])
    return L
BUL='•●▪■☐✓✦◦o§\uf0b7'
isb=lambda l:l[0]['t'][0] in BUL and (len(l[0]['t'])==1 or l[0]['t'][0]!='o') and (l[0]['t']!='o' or len(l)>1)
NUM=re.compile(r'^(\(?\d{1,3}[.)]|[A-Ha-h][.)]|[①-⑳])$')
def paras(W,x1):
    """words of one region -> paragraphs [[word..]]; a new one where the line ended early or the look changes"""
    P=[];prev=None
    for l in lines(W):
        new=True
        if prev:
            fit=prev[-1]['x1']+prev[-1]['size']*.3+(l[0]['x1']-l[0]['x0'])
            gap=l[0]['y']-prev[0]['y']; sz=max(l[0]['size'],prev[0]['size'])
            same=abs(l[0]['size']-prev[0]['size'])<.8 and all(w['b'] for w in l)==all(w['b'] for w in prev)
            if fit>x1-1.5 and gap<sz*2.3 and not isb(l) and not NUM.match(l[0]['t']) and (same or not all(w['b'] for w in prev)): new=False
        if new: P.append(list(l))
        else: P[-1]+=l
        prev=l
    return P
def rich(ws,base_b=False):
    """inline html of words; bold only where it differs"""
    out='';st=None
    for i,w in enumerate(ws):
        k=(w['b'] and not base_b,w['i'],w.get('u',False))
        if k!=st:
            if st: out+=''.join('</%s>'%t for t,o in zip('uib',(st[2],st[1],st[0])) if o)
            if i: out+=' '
            out+=''.join('<%s>'%t for t,o in zip('biu',k) if o); st=k
        elif i: out+=' '
        out+=ESC(w['t'])
    if st: out+=''.join('</%s>'%t for t,o in zip('uib',(st[2],st[1],st[0])) if o)
    return out
RUN=re.compile(r'EGS\s*(Sprachschule|SPRACHSCHULE)|ESTD|egsbd|esogermanshikhi@',re.I)
def doc(p):
    d=pymupdf.open(p); N=len(d); pages=[];cnt=collections.Counter(); sizes=collections.Counter()
    for pg in d:
        W,rot=words(pg); PH=pg.rect.height; H,V,F=segs(pg); T=tables(H,V)
        T=[t for t in T if not any(o is not t and o['x0']-2<=t['x0'] and o['x1']+2>=t['x1'] and o['y0']-2<=t['y0'] and o['y1']+2>=t['y1'] and (o['x1']-o['x0'])*(o['y1']-o['y0'])>(t['x1']-t['x0'])*(t['y1']-t['y0']) for o in T)]
        T=[t for t in T if t['x1']-t['x0']<pg.rect.width*.97 or t['y1']-t['y0']<PH*.9]
        # underlines: a short rule just under words, not a table border
        for x0,x1,y in H:
            if x1-x0>pg.rect.width*.7 and N>1: continue
            if any(abs(y-yy)<2 and t['x0']-3<=x0 and x1<=t['x1']+3 for t in T for yy in t['ys']): continue
            for w in W:
                if .2<y-w['y']<w['size']*.45 and w['x0']>=x0-2 and w['x1']<=x1+2: w['u']=True
        # page frame (one cell around everything) is not a table
        T=[t for t in T if not(len(t['cells'])==1 and t['y1']-t['y0']>PH*.8)]
        L=lines(W); top=[l for l in L if l[0]['y']<PH*.075]; bot=[l for l in L if l[0]['y']>PH*.925]
        for l in top+bot: cnt[re.sub(r'\d+','#',' '.join(w['t'] for w in l))]+=1
        for w in W: sizes[round(w['size'],1)]+=len(w['t'])
        pages.append((W,T,F,PH,pg.rect.width))
    body=sizes.most_common(1)[0][0] if sizes else 9
    x1all=[max((w['x1'] for w in W if not any(t['y0']<=w['y']<=t['y1'] for t in T)),default=0) for W,T,*_ in pages]
    blocks=[];dropped=[]
    for pi,(W,T,F,PH,PW) in enumerate(pages):
        keep=[]
        for l in lines(W):
            s=' '.join(w['t'] for w in l); y=l[0]['y']; edge=y<PH*.075 or y>PH*.925
            intable=any(t['y0']<=y<=t['y1'] for t in T)
            if edge and not intable and (cnt[re.sub(r'\d+','#',s)]>max(1,N*.3) or RUN.search(s) or re.fullmatch(r'(Seite )?\d+( ?/ ?\d+)?',s)) : dropped.append((pi+1,s))
            else: keep+=l
        blocks.append(dict(k='page',n=pi+1))
        right=max(x1all[pi], PW-min((w['x0'] for w in keep),default=50)-2) if keep else PW-50
        items=[];used=set()
        for t in T:
            rows=collections.defaultdict(list)
            for r0,c0,r1,c1 in t['cells']:
                bx=(t['xs'][c0],t['ys'][r0],t['xs'][c1],t['ys'][r1])
                cw=[w for w in keep if id(w) not in used and bx[0]-1<=(w['x0']+w['x1'])/2<=bx[2]+1 and bx[1]-1<=w['y']-w['size']*.3<=bx[3]+1]
                for w in cw: used.add(id(w))
                ps=paras(cw,bx[2]-5); fill=next((f[4] for f in F if f[0]-3<=(bx[0]+bx[2])/2<=f[2]+3 and f[1]-1<=(bx[1]+bx[3])/2<=f[3]+1),None)
                rows[r0].append(dict(c=c0,cs=c1-c0,rs=r1-r0,ps=ps,fill=fill))
            R=[sorted(rows[r],key=lambda c:c['c']) for r in sorted(rows)]
            R=[r for r in R if any(c['ps'] for c in r)]
            if R: items.append((t['y0'],dict(k='table' if len(t['xs'])>2 or len(R)>1 else 'box',rows=R,xs=t['xs'])))
        rest=[w for w in keep if id(w) not in used]
        # paragraphs between tables
        cuts=sorted((t['y0'],t['y1']) for t in T); groups=collections.defaultdict(list)
        for w in rest: groups[sum(1 for a,b in cuts if (a+b)/2<w['y'])].append(w)
        for g in groups.values():
            for q in paras(g,right): items.append((q[0]['y'],dict(k='p',w=q,x=q[0]['x0'],cx=(q[0]['x0']+q[-1]['x1'])/2)))
        items.sort(key=lambda a:a[0]); blocks+=[b for _,b in items]
    return dict(blocks=blocks,body=body,dropped=dropped,pages=N,PW=pages[0][4])
def pt(w): return ' '.join(x['t'] for x in w)
def item(ps,base_b=False):
    """html of paragraphs inside a cell or box: lists stay lists"""
    out=[];
    for q in ps:
        if isb(q):
            m=q[0]['t'][0]; r=([dict(q[0],t=q[0]['t'][1:])] if len(q[0]['t'])>1 else [])+q[1:]
            out.append(('li',m,rich(r,base_b)))
        else: out.append(('p','',rich(q,base_b)))
    return out
def cell(ps,base_b=False):
    h='';prev=None
    for k,m,x in item(ps,base_b):
        if k=='li': h+=('<br>' if h else '')+(m if m!='o' else '•')+' '+x
        else: h+=('<br>' if h else '')+x
    return h
def tohtml(D):
    B=D['blocks'];body=D['body'];o=[];hs=sorted({round(b['w'][0]['size'],1) for b in B if b['k']=='p' and all(w['b'] for w in b['w']) and b['w'][0]['size']>body+.6 and len(pt(b['w']))<130},reverse=True)
    li=None;last=None;lastpage=False
    def endli():
        nonlocal li
        if li: o.append('</ul>'); li=None
    for b in B:
        if b['k']=='page': page=b['n']; pend=True; o.append(f'<!-- page {page} -->') if not li and not last else o.append(f'<!-- page {page} -->'); fresh=True; continue
        if b['k']=='table':
            endli(); R=b['rows']; nc=len(b['xs'])-1
            head=lambda r:all(all(w['b'] for q in c['ps'] for w in q) for c in r) and sum(bool(c['ps']) for c in r)>1
            key=lambda r:[' '.join(pt(q) for q in c['ps']) for c in r]
            cont=last and last['k']=='table' and fresh and len(last['xs'])==len(b['xs']) and max(abs(x-y) for x,y in zip(last['xs'],b['xs']))<8
            hr=None
            if cont:
                while o and o[-1].startswith('<!-- page'): o.pop()
                assert o[-1]=='</table>'; o.pop()
                if last.get('hr') and key(R[0])==last['hr']: R=R[1:]; D['dropped'].append((page,'(repeated table head) '+' | '.join(last['hr'])))
                hr=last.get('hr')
                o.append(f'<!-- page {page} -->')
                if R and not R[0][0]['ps'] and len(R[0])>1 and R[0][0]['cs']==1: o.append('<!-- CHECK: first cell empty; continues the row above? -->')
            else:
                W=b['xs']; tw=W[-1]-W[0]; o.append('<table>'+'<colgroup>'+''.join(f'<col style="width:{(y-x)/tw*100:.1f}%">' for x,y in zip(W,W[1:]))+'</colgroup>')
                light=lambda r:all(min(w['color'])>.8 for c in r for q in c['ps'] for w in q) and any(c['ps'] for c in r)
                later=[z for z in B[B.index(b)+1:] if z['k']=='table' and len(z['xs'])==len(b['xs'])]
                rep=sum(bool(c['ps']) for c in R[0])>1 and any(key(z['rows'][0])==key(R[0]) for z in later)
                if len(R)>1 and (light(R[0]) and not light(R[1]) or rep or head(R[0]) and not(len(R)>2 and all(head(r) for r in R[:3]))):
                    hr=key(R[0]); o.append('<tr>'+''.join(f'<th{span(c)}>{cell(c["ps"],True)}</th>' for c in R[0])+'</tr>'); R=R[1:]
            for r in R:
                allb=head(r); o.append('<tr>'+''.join(f'<{"th" if allb else "td"}{span(c)}>{cell(c["ps"],allb or c["c"]==0)}</{"th" if allb else "td"}>' for c in r)+'</tr>')
            o.append('</table>'); b['hr']=hr; last=b; fresh=False; continue
        if b['k']=='box':
            endli(); c=b['rows'][0][0]; o.append('<div class="box">'); inl=False
            for k,m,x in item(c['ps']):
                if k=='li' and not inl: o.append('<ul>'); inl=True
                if k!='li' and inl: o.append('</ul>'); inl=False
                o.append(f'<li>{x}</li>' if k=='li' else f'<p>{x}</p>')
            if inl: o.append('</ul>')
            o.append('</div>'); last=b; fresh=False; continue
        w=b['w']; t=pt(w); sz=round(w[0]['size'],1); ab=all(x['b'] for x in w); fresh=False; last=b
        if isb(w):
            m=w[0]['t'][0]; r=([dict(w[0],t=w[0]['t'][1:])] if len(w[0]['t'])>1 else [])+w[1:]
            if not li: o.append('<ul>' if m not in '☐✓' else '<ul class="check">'); li=True
            o.append(f'<li>{rich(r)}</li>'); continue
        rb=all(x['b'] for x in w[1:]) and len(w)>1
        if NUM.match(w[0]['t']) and rb and len(t)<130 and not re.match(r'[A-Ha-h]\)',w[0]['t']):
            endli(); lv=min(2+(hs.index(sz) if sz in hs else len(hs)),4); lv=max(lv,2)
            o.append(f'<h{lv}><b>{ESC(w[0]["t"])}</b> {rich(w[1:],True)}</h{lv}>'); continue
        if NUM.match(w[0]['t']) and len(w)>1:
            if not li: o.append('<ul class="num">'); li=True
            o.append(f'<li{" class=right" if rb and re.match("[A-Ha-h][.)]",w[0]["t"]) else ""}><b class="no">{ESC(w[0]["t"])}</b> {rich(w[1:],rb)}</li>'); continue
        endli()
        colored=w[0]['color'][0]-w[0]['color'][2]>.2
        if ab and w[0]['t'][0]!='_' and len(t)<130 and (sz in hs or colored or sz>=body):
            lv=min(2+(hs.index(sz) if sz in hs else len(hs)),4); o.append(f'<h{lv}>{rich(w,True)}</h{lv}>')
        elif sz>body+2.5 and len(t)<90: o.append(f'<h2>{rich(w,True)}</h2>')
        else: o.append(f'<p>{rich(w)}</p>')
    endli(); return '\n'.join(o)
def span(c): return (f' colspan="{c["cs"]}"' if c['cs']>1 else '')+(f' rowspan="{c["rs"]}"' if c['rs']>1 else '')
