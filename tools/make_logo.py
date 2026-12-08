# Vector logo: a daero (sycamore) shade tree inside a ring of diamonds.
# Coordinates: 100x100 box, centre (50,50). Same shapes go to SVG and to the canvas code.
import math
G='#d8b878'; BG='#1e1c2f'
canopy=[(50,37,28,10),(32,41,12,7),(68,41,12,7),(50,30,17,7.5),(39,33,11,6),(61,33,11,6)]
trunk="M47.6 46 C48 52 48 58 46.5 64 L44 67 L56 67 L53.5 64 C52 58 52 52 52.4 46 Z"
branches=["M49 54 C45 51 41 49 37.5 46 L39 44.6 C42 47 45.5 49.5 49.4 51.5 Z",
          "M51 52 C55 49 59 47 62.5 44 L61 42.6 C58 45 54.5 47.5 50.6 49.5 Z"]
ground="M33 67.6 H67 V69.6 H33 Z"
def ring(n=16, R=44):
    R = R
    out=[]
    for i in range(n):
        a=i*2*math.pi/n; s=(3.1 if i%2 else 5.3) if n==16 else 5.3
        x=50+math.cos(a)*R; y=50+math.sin(a)*R
        out.append(f"M{x:.2f} {y-s:.2f} L{x+s:.2f} {y:.2f} L{x:.2f} {y+s:.2f} L{x-s:.2f} {y:.2f} Z")
    return out
def svg(bg=False, n=16, R=44):
    parts=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">']
    if bg: parts.append(f'<rect width="100" height="100" rx="22" fill="{BG}"/>')
    parts.append(f'<g fill="{G}">')
    parts+= [f'<path d="{d}"/>' for d in ring(n, R)]
    parts+= [f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}"/>' for x,y,a,b in canopy]
    parts+= [f'<path d="{d}"/>' for d in [trunk,*branches,ground]]
    parts.append('</g></svg>')
    return '\n'.join(parts)
open('logo.svg','w').write(svg())
open('logo-bg.svg','w').write(svg(True, 16, 39))
open('favicon.svg','w').write(svg(True, 8, 39))
# path list for canvas (Path2D strings), ellipses converted to arcs
import json
el=[f"M{x+a} {y} A{a} {b} 0 1 0 {x-a} {y} A{a} {b} 0 1 0 {x+a} {y} Z" for x,y,a,b in canopy]
json.dump(ring()+el+[trunk,*branches,ground],open('paths.json','w'))
