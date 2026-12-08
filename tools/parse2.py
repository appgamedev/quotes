import csv, re, statistics
from parse import lines_of, clean_tok, ETH
def tok_lines(n,keep_short=False):
    out=[]
    for ws in lines_of(n):
        toks=[(w[0],w[0]+w[1],clean_tok(w[3])) for w in ws]
        toks=[t for t in toks if t[2]]
        # drop leading tokens separated by big gap (margin bleed)
        while len(toks)>1 and toks[1][0]-toks[0][1]>110 and len(toks[0][2])<=5: toks=toks[1:]
        idx=[i for i,t in enumerate(toks) if ETH.search(t[2])]
        if not idx: continue
        toks=toks[idx[0]:idx[-1]+1]
        text=' '.join(t[2] for t in toks)
        text=re.sub(r'\s+([፣፤።፡?)])',r'\1',text); text=re.sub(r'\(\s+','(',text)
        text=re.sub(r'([፣፤።፡])(?=\S)',r'\1 ',text)
        text=re.sub(r'[፡።፤፣]\s*[፡።፤፣]+',lambda m:m.group(0).strip()[0],text)
        y=statistics.median(w[2] for w in ws)
        words=re.findall(r'[ሀ-ፚ]+',text)
        if not words: continue
        if not keep_short and max(len(w) for w in words)<=3 and len(text)<=14: continue
        if re.search(r'ምሳ[ሌሴ]',text) and len(text)<16: continue
        out.append([toks[0][0],y,text])
    if len(out)<3: return [(0,t) for _,_,t in out]
    pts=[(y,x) for x,y,_ in out]
    def fit(P):
        n=len(P); my=sum(p[0] for p in P)/n; mx=sum(p[1] for p in P)/n
        v=sum((p[0]-my)**2 for p in P) or 1
        b=sum((p[0]-my)*(p[1]-mx) for p in P)/v; return mx-b*my,b
    P=pts
    for _ in range(4):
        a,b=fit(P); P=[p for p in pts if abs(p[1]-(a+b*p[0]))<35] or P
    return [(int(x-(a+b*y)),t) for x,y,t in out]
def junk(t):
    s=t.replace(' ','')
    if not s: return True
    bad=sum(1 for c in s if not ('\u1200'<=c<='\u137F' or c in "()'’?"))
    toks=re.findall(r'[\u1200-\u135A]+',t)
    if bad/len(s)>0.12: return True
    if s.count('ቨ')>=2: return True
    if toks and sum(map(len,toks))/len(toks)<2.3: return True
    return False
def proverbs(pages):
    res=[]
    for n in pages:
        for d,t in tok_lines(n):
            if junk(t): continue
            if d>50 and res: res[-1]['t']+=' / '+t
            else: res.append({'t':t,'p':n})
    return res
