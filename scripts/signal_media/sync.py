"""KeepSignal media sync (2026-12-08).

Reads scripts/signal_media/sources.json and, with open internet (GitHub Actions),
  * verifies Unsplash photos (free licence, page/user) and saves webp copies,
  * finds each company's official logo (Wikidata P154 → listed official URLs →
    homepage header logo) and saves a trimmed copy,
  * checks homepages and related-news links,
then writes signal/media.json, which signal/assets/signal-media.js renders.

Run: python3 scripts/signal_media/sync.py   (needs requests + Pillow)
"""
from pathlib import Path
from urllib.parse import urljoin, urlparse, quote
import io, json, re, sys, time
import requests
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'scripts' / 'signal_media' / 'sources.json'
OUT = ROOT / 'signal'
LOGOS, PHOTOS = OUT / 'assets' / 'logos', OUT / 'assets' / 'photos'
UA = {'User-Agent': 'Mozilla/5.0 (KeepSignal media check; +https://keep121.co.kr/signal/)',
      'Accept-Language': 'ko,en;q=0.8,ja;q=0.6,zh;q=0.5'}
S = requests.Session(); S.headers.update(UA)
LOG = []


def log(*a):
    msg = ' '.join(str(x) for x in a); print(msg); LOG.append(msg)


def get(url, **kw):
    kw.setdefault('timeout', 12)
    try:
        r = S.get(url, allow_redirects=True, **kw)
        return r
    except Exception as e:
        log('  ! fetch fail', url, type(e).__name__)
        return None


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:40] or 'x'


# ---------------- photos ----------------
def unsplash_meta(page):
    r = get(f'https://unsplash.com/napi/photos/{page}', headers={'Accept': 'application/json'})
    if not r or r.status_code != 200:
        log('  unsplash napi', page, r.status_code if r is not None else 'none')
        return None
    j = r.json()
    if j.get('premium') or j.get('plus'):
        return None
    raw = j.get('urls', {}).get('raw', '')
    m = re.search(r'images\.unsplash\.com/(photo-[0-9a-f-]+)', raw)
    if not m:
        return None
    return {'id': m.group(1), 'page': j['id'], 'user': j['user']['username'], 'name': j['user'].get('name', ''),
            'w': j.get('width'), 'h': j.get('height'), 'desc': j.get('alt_description') or ''}


def unsplash_search(q):
    r = get('https://unsplash.com/napi/search/photos', params={'query': q, 'per_page': 20, 'orientation': 'landscape'})
    if not r or r.status_code != 200:
        return None
    for p in r.json().get('results', []):
        if p.get('premium') or p.get('plus') or 'premium_photo' in p.get('urls', {}).get('raw', ''):
            continue
        meta = unsplash_meta(p['id'])
        if meta:
            return meta
    return None


def save_photo(key, meta, width):
    r = get(f"https://images.unsplash.com/{meta['id']}", params={'w': width, 'q': 72, 'fm': 'jpg', 'fit': 'max'})
    if not r or r.status_code != 200:
        return None
    im = Image.open(io.BytesIO(r.content)).convert('RGB')
    PHOTOS.mkdir(parents=True, exist_ok=True)
    path = PHOTOS / f'{key}.webp'
    im.save(path, 'WEBP', quality=74, method=6)
    return f'assets/photos/{key}.webp', im.size


def sync_photos(src):
    out = {}
    for key, ph in src.items():
        meta = None
        if ph.get('page'):
            meta = unsplash_meta(ph['page'])
            if meta and ph.get('id') and meta['id'] != ph['id']:
                log('  photo id mismatch', key, ph['id'], '→ page says', meta['id'])
        if not meta and ph.get('id') and ph.get('page') and ph.get('user'):
            # napi unavailable: confirm the photo page names this CDN id, else at least the CDN image exists
            r = get(f"https://unsplash.com/photos/{ph['page']}")
            page_ok = bool(r is not None and r.status_code == 200 and ph['id'] in r.text)
            log('  photo page check', key, r.status_code if r is not None else 'none', 'id-on-page' if page_ok else 'no-page-match')
            if page_ok or (r is None or r.status_code in (401, 403, 429)):
                meta = {'id': ph['id'], 'page': ph['page'], 'user': ph['user'], 'name': '', 'desc': '',
                        'verified': 'page' if page_ok else 'cdn'}
        if not meta:
            log('  photo fallback search', key, ph.get('query'))
            meta = unsplash_search(ph.get('query') or key)
        if not meta:
            log('x photo', key); continue
        saved = save_photo(key, meta, 2000 if key == 'hero' else 1100)
        if not saved:
            log('x photo download', key); continue
        src_path, size = saved
        out[key] = {'src': src_path, 'w': size[0], 'h': size[1], 'page': meta['page'], 'user': meta['user'],
                    'name': meta['name'], 'alt': ph.get('alt') or meta['desc'], 'verified': meta.get('verified', 'napi')}
        log('✓ photo', key, meta['page'], '@' + meta['user'])
        time.sleep(.4)
    return out


# ---------------- logos ----------------
def wikidata_logo(title, site='enwiki'):
    r = get('https://www.wikidata.org/w/api.php', params={'action': 'wbgetentities', 'sites': site, 'titles': title,
                                                          'props': 'claims', 'format': 'json', 'redirects': 'yes'})
    if not r or r.status_code != 200:
        return None
    for ent in r.json().get('entities', {}).values():
        for c in ent.get('claims', {}).get('P154', []):
            f = c.get('mainsnak', {}).get('datavalue', {}).get('value')
            if f:
                return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + quote(f.replace(' ', '_')) + '?width=600'
    return None


def homepage_logos(url):
    r = get(url)
    if not r or r.status_code >= 400 or 'html' not in r.headers.get('content-type', ''):
        return []
    html = r.text[:400000]
    found = []
    for m in re.finditer(r'<img\b[^>]*>', html, re.I):
        tag = m.group(0)
        if not re.search(r'logo', tag, re.I):
            continue
        s = re.search(r'\b(?:src|data-src)\s*=\s*["\']([^"\']+)', tag, re.I)
        if s and not s.group(1).startswith('data:'):
            found.append(urljoin(r.url, s.group(1)))
        if len(found) >= 3:
            break
    for rel in ('apple-touch-icon', 'icon'):
        for m in re.finditer(r'<link\b[^>]*rel=["\'][^"\']*' + rel + r'[^"\']*["\'][^>]*>', html, re.I):
            h = re.search(r'href=["\']([^"\']+)', m.group(0))
            if h and not h.group(1).startswith('data:'):
                found.append(urljoin(r.url, h.group(1)))
    return found


def trim_and_save(content, name):
    im = Image.open(io.BytesIO(content))
    im = im.convert('RGBA')
    bg = Image.new('RGBA', im.size, (255, 255, 255, 0))
    # trim transparent / near-white borders
    alpha = im.getchannel('A')
    box = alpha.getbbox()
    if box and box != (0, 0, *im.size):
        im = im.crop(box)
    else:
        rgb = im.convert('RGB')
        diff = Image.eval(rgb.convert('L'), lambda v: 255 if v < 245 else 0)
        b2 = diff.getbbox()
        if b2:
            im = im.crop(b2)
    if im.width < 24 or im.height < 12:
        return None
    im.thumbnail((360, 140), Image.LANCZOS)
    px = [p for p in im.getdata() if p[3] > 40]
    light = bool(px) and sum((p[0] + p[1] + p[2]) / 3 for p in px) / len(px) > 225
    LOGOS.mkdir(parents=True, exist_ok=True)
    path = LOGOS / f'{name}.png'
    im.save(path, 'PNG', optimize=True)
    return {'logo': f'assets/logos/{name}.png', 'lw': im.width, 'lh': im.height, 'light': light}


def fetch_logo(url, name):
    r = get(url)
    if not r or r.status_code != 200 or len(r.content) < 200:
        return None
    ct = r.headers.get('content-type', '')
    head = r.content[:300].lstrip().lower()
    is_svg = 'svg' in ct or head.startswith(b'<svg') or (head.startswith(b'<?xml') and b'<svg' in r.content[:2000].lower())
    if is_svg:
        try:
            import cairosvg
            png = cairosvg.svg2png(bytestring=r.content, output_width=720)
            return trim_and_save(png, name)
        except Exception as e:
            log('  svg fail', url, type(e).__name__); return None
    if 'html' in ct:
        return None
    try:
        return trim_and_save(r.content, name)
    except Exception as e:
        log('  img fail', url, type(e).__name__); return None


def check_url(url):
    if not url:
        return None
    r = get(url, stream=True)
    if r is None:
        return 'unreachable'
    code = r.status_code; r.close()
    return 'ok' if code < 400 else ('blocked' if code in (401, 403, 429, 451) else f'http{code}')


def sync_logo(o):
    name = slug(urlparse(o.get('homepage') or '').netloc.replace('www.', '') or o.get('wiki') or o['name'])
    tries = []
    official = [('official', u) for u in o.get('logo', [])]
    if o.get('prefer') == 'official':
        tries += official
    if o.get('wiki'):
        tries.append(('wikidata', wikidata_logo(o['wiki'])))
    if o.get('jawiki'):
        tries.append(('wikidata', wikidata_logo(o['jawiki'], 'jawiki')))
    if o.get('prefer') != 'official':
        tries += official
    if o.get('homepage') and not o.get('noscan'):
        tries += [('homepage', u) for u in homepage_logos(o['homepage'])]
    for kind, u in tries:
        if not u:
            continue
        res = fetch_logo(u, name)
        if res:
            res['logoSource'] = u if kind != 'wikidata' else u.replace('Special:FilePath/', 'File:').split('?')[0]
            res['logoKind'] = kind
            return res
    return {}


def main():
    src = json.loads(SRC.read_text(encoding='utf-8'))
    photos = sync_photos(src['photos'])
    companies = {}
    for s in src['signals']:
        log('#', s['id'])
        orgs = []
        for o in s['orgs']:
            hp = o.get('homepage', '')
            for alt in o.get('homepage_try', []):
                if check_url(alt) == 'ok':
                    hp = alt; break
            o = {**o, 'homepage': hp}
            st = check_url(hp) if hp else None
            if hp and st and st.startswith('http4'):
                log('  drop homepage', hp, st); hp = ''
            lg = sync_logo(o)
            log('  org', o['name'], hp or '-', st, lg.get('logoKind', 'monogram'))
            orgs.append({'name': o['name'], 'about': o.get('about', ''), 'homepage': hp, 'homepageStatus': st, **lg})
        news = []
        for n in s['news']:
            st = check_url(n['url'])
            if st and st.startswith('http4') and st not in ('http403', 'http429'):
                log('  drop news', n['url'], st); continue
            news.append({**n, 'status': st})
        companies[s['id']] = {'industry': s['industry'], 'orgs': orgs, 'news': news}
    data = {'updatedAt': time.strftime('%Y-%m-%d'),
            'license': 'Photos: Unsplash License (https://unsplash.com/license). Logos are trademarks of their owners, shown only to identify the company.',
            'photos': photos, 'companies': companies}
    (OUT / 'media.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (ROOT / 'scripts' / 'signal_media' / 'last-sync.log').write_text('\n'.join(LOG) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
