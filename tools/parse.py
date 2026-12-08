import csv, re, json, statistics, sys
ETH=re.compile(r'[ሀ-ፚ]')
ORN=re.compile(r'^[ቀቁቆቅቶዱ\+ቲቅዑ]{3,}$')
NOISE=set('|{}[]~=+^_\\<>*!`')
def clean_tok(t):
    t=''.join(c for c in t if c not in NOISE)
    t=t.strip("'‘’\".,-–—:;")  if not ETH.search(t) else t
    t=re.sub(r"^[^ሀ-ፚ(]+","",t) if ETH.search(t) else t
    t=re.sub(r"[\"'‘’`\-–—.,;:]+$","",t) if ETH.search(t[-1:] or 'x')==None and t and t[-1] not in '፣፤።)?፡' else t
    return t
def lines_of(n):
    rows=list(csv.DictReader(open(f'ocr/{n}.tsv'),delimiter='\t',quoting=csv.QUOTE_NONE))
    L={}
    for r in rows:
        if r['level']!='5' or not r['text'].strip(): continue
        k=(int(r['block_num']),int(r['par_num']),int(r['line_num']))
        L.setdefault(k,[]).append((int(r['left']),int(r['width']),int(r['top']),r['text']))
    out=[]
    for k,ws in L.items():
        ws.sort()
        out.append(ws)
    out.sort(key=lambda ws: statistics.median(w[2] for w in ws))
    return out
def page_lines(n):
    ls=lines_of(n)
    firsts=[next((w[0] for w in ws if len(ETH.findall(w[3]))>=2),None) for ws in ls]
    fx=sorted(x for x in firsts if x is not None)
    if not fx: return []
    base=fx[len(fx)//5]  # 20th pct
    res=[]
    for ws in ls:
        ws=[w for w in ws if w[0]+w[1] > base-25]
        toks=[(w[0],clean_tok(w[3])) for w in ws]
        toks=[t for t in toks if t[1]]
        idx=[i for i,t in enumerate(toks) if ETH.search(t[1])]
        if not idx: continue
        toks=toks[idx[0]:idx[-1]+1]
        x=toks[0][0]
        text=' '.join(t for _,t in toks)
        text=re.sub(r'\s+([፣፤።፡?)])',r'\1',text)
        text=re.sub(r'([(])\s+',r'\1',text)
        res.append((x-base,text))
    return res
