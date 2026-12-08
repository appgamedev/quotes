import sys, os, subprocess
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
files=sorted(os.listdir('img'))
jobs=[]
for f in files:
    im=Image.open('img/'+f); w,h=im.size; n=f.split('-')[1].split('.')[0]
    for side,box in (('a',(0,0,w//2,h)),('b',(w//2,0,w,h))):
        p=f'img/s{n}{side}.png'; im.crop(box).save(p); jobs.append((p,f'ocr/{n}{side}'))
def run(j):
    subprocess.run(['tesseract',j[0],j[1],'--tessdata-dir','tess/tessdata_best','-l','tir','--psm','6'],capture_output=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(run,jobs))
