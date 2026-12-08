import os, subprocess
from concurrent.futures import ThreadPoolExecutor
jobs=[]
for p in range(6,77):
    for s in 'ab':
        n=f'{p:02d}{s}'
        if (p==6 and s=='a') or (p==76 and s=='b'): continue
        jobs.append(n)
def run(n):
    subprocess.run(['tesseract',f'img/s{n}.png',f'ocr/{n}','--tessdata-dir','tess/tessdata_best','-l','tir','--psm','6','-c','tessedit_create_tsv=1','-c','tessedit_create_txt=0'],capture_output=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(run,jobs))
print(len(jobs))
