"""Remove the text-only flash when opening Keep Family services.

1. Internal links that still point at legacy stub paths (/keepnews/, /keeptrend/)
   go straight to the final routes (/news/, /trend/).
2. Every legacy redirect stub redirects from <head> before anything paints and
   hides its fallback text unless JavaScript is off.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEGACY = {'/keepnews/': '/news/', '/keeptrend/': '/trend/', '/keephome/': '/home/'}
SKIP = {'.git', 'keepnews', 'keeptrend', 'keephome'}

def link_files():
    for p in ROOT.rglob('*'):
        if p.suffix not in {'.html', '.htm', '.js', '.py', '.json'} or not p.is_file():
            continue
        rel = p.relative_to(ROOT).parts
        if rel[0] in SKIP or p.name == Path(__file__).name:
            continue
        yield p

changed = 0
for p in link_files():
    t = p.read_text(encoding='utf-8')
    n = t
    for old, new in LEGACY.items():
        n = re.sub(r"(href=[\"']|\(')" + re.escape(old), lambda m: m.group(1) + new, n)
    if n != t:
        p.write_text(n, encoding='utf-8'); changed += 1
        print('link fixed:', p.relative_to(ROOT))

MARK = 'data-instant-redirect'
stubs = 0
for p in ROOT.rglob('*.html'):
    if '.git' in p.parts:
        continue
    t = p.read_text(encoding='utf-8')
    m = re.search(r'<meta http-equiv="refresh" content="0;url=([^"]+)">', t)
    if not m or '새 주소로 이동' not in t or MARK in t:
        continue
    target = m.group(1)
    head = (f'<style {MARK}>html{{visibility:hidden;background:#fff}}</style>'
            f'<noscript><style>html{{visibility:visible}}</style></noscript>'
            f'<script>location.replace({target!r}.replace(/\'/g,"")+location.search+location.hash)</script>')
    head = head.replace(f"{target!r}.replace(/'/g,\"\")", '"' + target + '"')
    t = t.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + head, 1)
    p.write_text(t, encoding='utf-8'); stubs += 1
print(f'{changed} files with links fixed, {stubs} redirect stubs made instant')

# 3. KeepExpert shell pages showed a plain-text placeholder (.load-state) while the
#    real content was fetched. Keep it invisible briefly; it only appears if loading
#    is slow or fails. Let fetches revalidate (304) instead of always re-downloading.
EXP = ROOT / 'expert'
css = EXP / 'expert.css'
rule = '.load-state{animation:kx-load-reveal 0s 1.5s both}@keyframes kx-load-reveal{from{visibility:hidden}to{visibility:visible}}'
t = css.read_text(encoding='utf-8')
if 'kx-load-reveal' not in t:
    css.write_text(t.rstrip('\n') + '\n' + rule + '\n', encoding='utf-8')
for js in ('expert.js', 'expert-page.js'):
    p = EXP / 'assets' / js
    t = p.read_text(encoding='utf-8')
    p.write_text(re.sub(r"cache: ?'no-store'", "cache:'no-cache'", t), encoding='utf-8')
VER = '20261208-noflash'
for name in ('index.html', 'about.html', 'network.html'):
    p = EXP / name
    t = p.read_text(encoding='utf-8')
    t = re.sub(r'expert\.css\?v=[\w-]+', 'expert.css?v=' + VER, t)
    t = re.sub(r'assets/(expert(?:-page)?)\.js\?v=[\w-]+', r'assets/\1.js?v=' + VER, t)
    p.write_text(t, encoding='utf-8')
print('KeepExpert load placeholder hidden; fetch cache set to revalidate')

# 4. /keeptrend/2027/ now lands on /trend/2027/ instantly. That page's menu panel sits
#    outside <header>, so the shared compact-menu rule never matched it: scope it here.
p = ROOT / 'trend' / '2027' / 'index.html'
t = p.read_text(encoding='utf-8')
rule = ('@media(max-width:1100px){#menuPanel:not([hidden]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));'
        'gap:0 8px;align-content:start;padding:6px 12px;max-height:min(300px,45vh);overflow-y:auto}'
        '#menuPanel:not([hidden])>a{display:flex;align-items:center;min-height:44px;min-width:44px;margin:0}}')
if 'kx-compact-2027' not in t:
    t = t.replace('</style>', '/* kx-compact-2027 */' + rule + '</style>', 1)
    p.write_text(t, encoding='utf-8')
    print('trend/2027 compact mobile menu added')
