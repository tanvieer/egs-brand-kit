"""Kalpurush glyph ids -> Bangla text, proven by shaping the text again."""
import uharfbuzz as hb, os, pickle, tempfile
H=os.path.dirname(os.path.abspath(__file__))
_blob=hb.Blob.from_file_path(H+'/kalpurush.ttf'); _font=hb.Font(hb.Face(_blob))
def shape(t):
    b=hb.Buffer(); b.add_str(t); b.guess_segment_properties(); b.script='Beng'; b.language='bn'
    hb.shape(_font,b); return tuple(i.codepoint for i in b.glyph_infos)
C=[chr(c) for c in range(0x995,0x9BA) if c not in (0x9A9,0x9B1,0x9B3,0x9B4,0x9B5)]+['\u09dc','\u09dd','\u09df','ৰ']
V=['','া','ি','ী','ু','ূ','ৃ','ে','ৈ','ো','ৌ','্']
IND=[chr(c) for c in list(range(0x985,0x98D))+[0x98F,0x990,0x993,0x994,0x9CE]+list(range(0x9E6,0x9F0))+[0x9F3,0x964,0x965]]
def build():
    p=os.path.join(tempfile.gettempdir(),'egs-brand-kit-bn.pickle')  # the table takes a few seconds to build
    if os.path.exists(p): return pickle.load(open(p,'rb'))
    D={}
    def add(t):
        g=shape(t)
        if 0 in g: return
        if g not in D or len(t)<len(D[g]): D[g]=t
        if any(v in t for v in 'েৈোৌি'):   # inside a word the e-sign has its own glyph
            m=shape('ক'+t)[1:]
            if m not in D or len(t)<len(D[m]): D[m]=t
    for i in IND:
        add(i); add(i+'্যা')
    for m in 'ঁংঃ়্': 
        g=shape('ক'+m); D.setdefault(g[1:],m) if len(g)>1 else None
    vir='্'
    cl=list(C)+[a+vir+b for a in C for b in C]+[a+vir+b+vir+c for a in C for b in C for c in 'রযবলমনতথধষকখঘভ']
    cl+=[x+vir+'র'+vir+'য' for x in [a+vir+b for a in 'কসনতদষ' for b in 'তদটড']]
    for c in cl:
        n=c.count(vir)
        for v in V:
            add(c+v)
            if n<2: add('র'+vir+c+v)
            if n==0 and v!=vir: add(c+v+'ঁ')
        if n==0:
            for v in V[1:11]: add(c+'্য'+v); add(c+'্র'+v)
    pickle.dump(D,open(p,'wb')); return D
D=build(); L=max(map(len,D))
def decode(gl):
    """gl: glyph ids of one run (no spaces). -> (text, proven)"""
    gl=tuple(gl); n=len(gl); best=[None]*(n+1); best[0]=(0,'')
    for i in range(n):
        if best[i] is None: continue
        c,t=best[i]
        for l in range(1,min(L,n-i)+1):
            s=D.get(gl[i:i+l])
            if s is None: continue
            pen=1+(3 if s in 'ঁংঃ়্' and i==0 else 0)
            if best[i+l] is None or c+pen<best[i+l][0]: best[i+l]=(c+pen,t+s)
    if best[n] is None:
        return None,False
    t=best[n][1]
    return t, shape(t)==gl
