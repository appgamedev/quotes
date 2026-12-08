import re, json
from parse2 import proverbs, tok_lines

ETH = re.compile(r'[ሀ-ፚ]')
FIX = [(r'(^|\s)ህብታም', r'\1ሀብታም'), (r'(^|\s)ህገር', r'\1ሀገር'),
       (r'^ብታም', r'ሀብታም'), (r'(^|\s)ህብቲ', r'\1ሀብቲ')]

def tidy(t):
    for a, b in FIX:
        t = re.sub(a, b, t)
    t = re.sub(r'\s*[•·]\s*', '፣ ', t)
    if '(' in t and ')' not in t:
        t = re.sub(r'\s*\(\s*', '፣ ', t)
    t = re.sub(r'\s+[-–—]+\s*', ' ', t)
    t = re.sub(r'(?<=\s)[-–—]+(?=\S)', '', t)
    t = re.sub(r'\s+\d+\s*(?=[፣?]|$)', '', t)          # stray digits
    t = re.sub(r'\s+[፩-፼]+\s*$', '', t)        # trailing page numerals
    t = re.sub(r"[/'’‘\"]+(?=[፣፤፡።]|$)", '', t)
    t = re.sub(r'([፣፤፡])\s*[፣፤፡።]+', r'\1', t)
    t = re.sub(r'\s{2,}', ' ', t)
    return t.strip(' ፣፤፡/,.-')

# ---- main alphabetical list
pages = ['06b'] + [f'{p:02d}{s}' for p in range(7, 71) for s in 'ab'] + ['71a']
main = proverbs(pages)
for p in main:
    p['t'] = tidy(p['t'])
main[0]['t'] = 'ሀሀ ንዝበለ አንበሳ አይትቃለሰ፣ ድርዳር ሥጋ አኸልሶ'
main = [p for p in main if len(ETH.findall(p['t'])) >= 9]

# ---- long sayings: blocks separated by ornament lines
ORN_CH = set('ቀቁቆቅቶዱዑጎቋ+0123456789 ')
def is_orn(t):
    s = t.replace(' ', '')
    return len(s) <= 8 and sum(c in ORN_CH for c in s) >= max(2, len(s) - 1)

long, cur, curp = [], [], None
lpages = ['71b'] + [f'{p:02d}{s}' for p in range(72, 76) for s in 'ab'] + ['76a']
for n in lpages:
    for d, t in tok_lines(n, True):
        if t.startswith('ቁቁወወ') or 'ወግዒ ቀዳሞት' in t:
            continue
        if is_orn(t):
            if cur: long.append({'t': ' '.join(cur), 'p': curp})
            cur = []
        else:
            if not cur: curp = n
            cur.append(t)
if cur: long.append({'t': ' '.join(cur), 'p': curp})
# split blocks where an inline ornament slipped through
out = []
for l in long:
    for s in re.split(r'\s(?:[ቀቅቆቶጎ][ቀቅቆ]+|ጎ4ቋቅቀ)\s', ' ' + l['t'] + ' '):
        s = tidy(s.strip())
        if len(ETH.findall(s)) >= 12:
            out.append({'t': s, 'p': l['p'], 'long': True})
long = out

json.dump({'main': main, 'long': long}, open('raw.json', 'w'), ensure_ascii=False, indent=0)
print(len(main), len(long))
