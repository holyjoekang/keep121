from pathlib import Path
from bs4 import BeautifulSoup as BS
from urllib.parse import urlsplit, unquote
import json
R=Path(__file__).resolve().parents[1]
pages=['index','solution','product','operations','business','usecases','b2b','evidence','company']
errors=[]
for name in pages:
    p=R/'content/pages'/f'{name}.html'
    s=BS(p.read_text(encoding='utf-8'),'html.parser')
    assert len(s.select('h1'))==1, name
    ids=[n['id'] for n in s.select('[id]')]
    assert len(ids)==len(set(ids)),name
    assert '\ufffd' not in str(s),name
    for a in s.select('a[href]'):
        u=urlsplit(a['href'])
        if u.scheme or u.netloc: continue
        dest=R/unquote(u.path) if u.path else R/f'{name}.html'
        if dest.is_dir(): dest=dest/'index.html'
        if not dest.exists(): errors.append(f'{name}: missing {a["href"]}');continue
        if u.fragment:
            body=R/'content/pages'/dest.name
            html=dest.read_text(encoding='utf-8')+(body.read_text(encoding='utf-8') if body.exists() else '')
            if not BS(html,'html.parser').find(id=unquote(u.fragment)):
                errors.append(f'{name}: missing anchor {a["href"]}')
site=json.loads((R/'data/site.json').read_text(encoding='utf-8'))
for page in site['pages']:
    assert (R/page['file']).exists()
    assert (R/'content/pages'/f'{page["id"]}.html').exists()
    if page.get('script'): assert (R/page['script'].split('?')[0]).exists()
print(json.dumps({'checked_pages':len(pages),'errors':errors},ensure_ascii=False))
raise SystemExit(bool(errors))
