"""Add/refresh ?v=<version> on the site's own CSS/JS links so browsers load the latest files together.
Run after changing any .js/.css file:  python3 tools/bump_version.py"""
import re, time, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
v = time.strftime('%Y%m%d%H%M')
for html in ['index.html', 'riddles.html', 'play.html']:
    p = root / html; s = p.read_text()
    s = re.sub(r'((?:src|href)="(?!https?:|//)[^"#?]+\.(?:js|css))(?:\?v=\d+)?"', rf'\1?v={v}"', s)
    p.write_text(s)
print('version', v)
