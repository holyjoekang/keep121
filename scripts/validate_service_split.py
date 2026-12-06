"""Check migrated local resources, metadata, redirect destinations and JS syntax."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote
import json
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://keep121.co.kr'
errors = []
checked = 0

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.metas, self.inline, self.scripts = [], {}, [], []
        self.active = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('a', 'link', 'script', 'img', 'source', 'iframe'):
            for key in ('href', 'src'):
                if a.get(key): self.refs.append(a[key])
        if tag == 'meta': self.metas[a.get('property') or a.get('name') or a.get('http-equiv')] = a.get('content', '')
        if tag == 'script' and not a.get('src') and a.get('type', '') in ('', 'module', 'text/javascript'):
            self.active = []
    def handle_data(self, value):
        if self.active is not None: self.active.append(value)
    def handle_endtag(self, tag):
        if tag == 'script' and self.active is not None:
            self.inline.append(''.join(self.active))
            self.active = None

def exists_url(url):
    u = urlsplit(url)
    if u.netloc != 'keep121.co.kr': return True
    path = ROOT / unquote(u.path.lstrip('/'))
    if path.is_dir(): path /= 'index.html'
    return path.is_file()

def check_js(text, label):
    with tempfile.NamedTemporaryFile(suffix='.mjs', mode='w', encoding='utf-8', delete=False) as f:
        f.write(text)
        path = Path(f.name)
    try:
        result = subprocess.run(['node', '--check', str(path)], capture_output=True, text=True, encoding='utf-8')
        if result.returncode: errors.append(label + ': ' + result.stderr)
    finally:
        path.unlink()

folders = ('home', 'expert', 'news', 'trend', 'keephome', 'keepnews', 'keeptrend')
for folder in folders:
    for path in (ROOT / folder).rglob('*.html'):
        p = Page()
        p.feed(path.read_text(encoding='utf-8'))
        rel = path.relative_to(ROOT).as_posix()
        base = ORIGIN + '/' + rel
        for ref in p.refs:
            if not ref or ref.startswith(('#', 'mailto:', 'tel:', 'data:', 'javascript:')): continue
            target = urljoin(base, ref)
            checked += 1
            if not exists_url(target): errors.append(f'{rel}: missing {ref}')
        for index, text in enumerate(p.inline): check_js(text, f'{rel}: inline {index}')
        if folder.startswith('keep'):
            destination = p.metas.get('refresh', '').split('url=')[-1]
            if not destination or not exists_url(urljoin(base, destination)):
                errors.append(f'{rel}: bad redirect {destination}')
            source = path.read_text(encoding='utf-8')
            if 'location.search+location.hash' not in source or 'location.replace' not in source:
                errors.append(f'{rel}: redirect does not preserve query/hash')

for folder in ('home', 'expert', 'news', 'trend'):
    for path in (ROOT / folder).rglob('*.js'):
        if 'vendor' not in path.parts:
            check_js(path.read_text(encoding='utf-8'), path.relative_to(ROOT).as_posix())
    for path in (ROOT / folder).rglob('*.json'):
        try: json.loads(path.read_text(encoding='utf-8'))
        except ValueError as e: errors.append(str(path) + ': ' + str(e))
    path = ROOT / folder / 'index.html'
    p = Page(); p.feed(path.read_text(encoding='utf-8'))
    if p.metas.get('og:url') != f'{ORIGIN}/{folder}/': errors.append(folder + ': wrong og:url')
    if p.metas.get('og:image') and not exists_url(p.metas['og:image']): errors.append(folder + ': missing share image')

for path in [ROOT / 'data/site.json', ROOT / 'content/pages/related.html']:
    text = path.read_text(encoding='utf-8')
    for route in ('home/', 'expert/', 'trend/', 'news/'):
        if route not in text: errors.append(str(path) + ': missing ' + route)
    for old in ('keephome/', 'keeptrend/', 'keepnews/'):
        if old in text: errors.append(str(path) + ': old active link ' + old)

assert len(list((ROOT/'expert/demos').glob('*/index.html'))) == 12
if errors:
    print('\n'.join(errors))
    raise SystemExit(1)
print(f'PASS: {checked} references scanned (external URLs excluded from availability checks); local destinations, HTML redirects, metadata, 12 templates, JSON and JS syntax valid.')
