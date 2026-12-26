"""PDF page -> proven words with position and style."""
import pymupdf, collections, warnings; warnings.filterwarnings('ignore')
from fontTools.ttLib import TTFont
from bn import decode, H
_cm=TTFont(H+'/kalpurush.ttf').getBestCmap(); _order=TTFont(H+'/kalpurush.ttf').getGlyphOrder()
_n2g={n:i for i,n in enumerate(_order)}
G2U={}
for u,n in sorted(_cm.items()):
    if not (0x980<=u<=0x9ff or u in(0x964,0x965,0x200c,0x200d)): G2U.setdefault(_n2g[n],chr(u))
def beng(g): return g not in G2U
def text_of(run):
    """run: [(gid,ucs)] of Kalpurush glyphs; -> text, proven"""
    out='';ok=True;i=0
    while i<len(run):
        g=run[i][0]
        if not beng(g): out+=G2U[g]; i+=1; continue
        j=i
        while j<len(run) and beng(run[j][0]): j+=1
        gl=tuple(r[0] for r in run[i:j])
        t,p=decode(gl)
        if t is None: t='⟦'+''.join(r[1] for r in run[i:j])+'|'+','.join(map(str,gl))+'⟧'  # not readable: type it by eye
        elif not p: t='⟨'+t+'⟩'  # a guess: compare it with the page
        ok&=p; out+=t
        i=j
    return out,ok
def glyphs(page):
    for s in page.get_texttrace():
        if s.get('opacity',1)<.02 or s['type']==3: continue
        f=s['font'].split('+')[-1]; it='Italic' in f or bool(s['flags']&2)
        b='Bold' in f or (s['type'] in (1,2)); 
        d=s['dir']
        if abs(d[1])>.05: yield None,dict(font=f,text=''.join(chr(c[0]) for c in s['chars']),size=s['size']); continue
        for ch in s['chars']:
            yield ch,dict(font=f,size=s['size'],b=b,i=it,color=tuple(round(c,2) for c in (s['color'] if len(s['color'])==3 else (s['color'][0],)*3)),op=s.get('opacity',1))
def words(page):
    out=[];cur=[];rot=[]
    def flush():
        nonlocal cur
        if not cur: return
        cur0=cur; cur=[]
        # split into K / other parts, each part one text piece
        t='';ok=True;i=0
        while i<len(cur0):
            j=i;k='Kalpurush' in cur0[i]['font'] and cur0[i]['cid']
            while j<len(cur0) and ('Kalpurush' in cur0[j]['font'] and cur0[j]['cid'])==k: j+=1
            if k:
                p,o=text_of([(c['g'],c['u']) for c in cur0[i:j] if c['g']!=-1]); t+=p; ok&=o
            else: t+=''.join(c['u'] for c in cur0[i:j])
            i=j
        a=max(cur0,key=lambda c:c['x1']-c['x0'])
        out.append(dict(gs=cur0,t=t,ok=ok,x0=min(c['x0'] for c in cur0),x1=max(c['x1'] for c in cur0),y=cur0[0]['y'],y0=min(c['y0'] for c in cur0),y1=max(c['y1'] for c in cur0),size=a['size'],i=a['i'],color=a['color'],font=a['font']))
    pen=None;spots={};n=0
    for ch,st in glyphs(page):
        if ch is None: flush(); rot.append(st); continue
        u,g,(ox,oy),bb=ch
        if g==-1 and cur and 'Kalpurush' in st['font']: continue
        c=dict(st,u=chr(u),g=g,x0=bb[0],x1=bb[2],y=oy,y0=bb[1],y1=bb[3],cid=True)
        if 'Kalpurush' in st['font'] and u<0x250 and u not in (32,0xa0) and g not in G2U: c['cid']=False
        if g==3: c['cid']=False
        kal=c['cid'] and 'Kalpurush' in st['font']
        if kal and u in (32,0xa0,0xfffd) and g not in (3,-1) and beng(g): c['u']='\u25a1'; u=0x995
        # fake bold: the same glyph drawn again on (nearly) the same spot
        if True:
            near=spots.setdefault((g if g!=-1 else -u,round(oy)),[]); tol=.7 if c['x1']-c['x0']>.8 else .4
            hit=[v for v in near if abs(v['x0']-c['x0'])<tol and v['n']!=n]
            if hit: hit[0]['b']=hit[0]['b'] or u not in (32,0xa0); continue
            c['n']=n; near.append(c)
        n+=1
        if u in (32,0xa0,9,13) : flush(); pen=None; continue
        if cur and (abs(oy-cur[-1]['y'])>1.2 or bb[0]-pen>st['size']*.22 or bb[0]<pen-st['size']*1.6): flush(); pen=None
        cur.append(c); pen=max(pen or bb[2],bb[2])
    flush()
    for w in out: w['b']=sum(c['b'] for c in w['gs'])*2>len(w.pop('gs'))
    # the whole word drawn twice = bold
    keep=[];seen={}
    for w in out:
        k=(w['t'],round(w['y'])); hit=[v for v in seen.get(k,[]) if abs(v['x0']-w['x0'])<.8]
        if hit: hit[0]['b']=True; continue
        seen.setdefault(k,[]).append(w); keep.append(w)
    return keep,rot
