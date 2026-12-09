"""Build the Vietnam GTM snapshot (signal/gtm/vietnam/data.json) and mark VN done in gtm-modules.json.

Inputs: scripts/gtm/vietnam-source.json (audited public facts) + three existing feed records in signal/signals.json.
The China GTM files are not touched.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'signal/gtm/vietnam'
# City centroids / park approximations for display only; never registered facility addresses.
CITIES = {
    'haiphong': ['하이퐁 (DEEP C II)', 'Hai Phong (DEEP C II)', 106.78, 20.83],
    'haiphong_port': ['하이퐁항', 'Hai Phong port', 106.68, 20.86],
    'lachhuyen': ['하이퐁 락후옌', 'Lach Huyen, Hai Phong', 106.93, 20.80],
    'thainguyen': ['타이응우옌 옌빈', 'Yen Binh, Thai Nguyen', 105.88, 21.42],
    'thuanthanh': ['투언타잉', 'Thuan Thanh', 106.09, 21.04],
    'bacninh': ['박닌', 'Bac Ninh', 106.07, 21.18],
    'hoalac': ['하노이 호아락', 'Hoa Lac, Hanoi', 105.52, 21.01],
    'hcmc': ['호찌민', 'Ho Chi Minh City', 106.70, 10.78],
    'hcmc_shtp': ['호찌민 하이테크파크', 'Saigon Hi-Tech Park', 106.80, 10.85],
    'longthanh': ['동나이 롱탄', 'Long Thanh, Dong Nai', 106.98, 10.80],
    'binhduong': ['빈즈엉 (VSIP I)', 'Binh Duong (VSIP I)', 106.70, 10.93],
    'gialai': ['자라이 호아호이 산단', 'Hoa Hoi IP, Gia Lai', 109.07, 14.06],
}
NORTH = {'haiphong', 'haiphong_port', 'lachhuyen', 'thainguyen', 'thuanthanh', 'bacninh', 'hoalac'}
SOUTH = {'hcmc', 'hcmc_shtp', 'longthanh', 'binhduong'}


def node(city, kind, url, query):
    ko, en, lon, lat = CITIES[city]
    zone = 'north' if city in NORTH else 'south' if city in SOUTH else 'central'
    return {'city': ko, 'city_en': en, 'lon': lon, 'lat': lat, 'kind': kind, 'zone': zone,
            'mapQuery': query, 'source': url}


def account(sig, meta, people=None, trade=None):
    return {'id': sig['id'], 'name': meta.get('name', sig['company']), 'short': meta['short'],
            'industry': meta['industry'], 'industry_en': meta['industry_en'],
            'homepage': meta.get('homepage'), 'signal': sig,
            'evidence_en': meta['evidence_en'], 'proposal_en': meta['proposal_en'],
            'nodes': [node(meta['city'], meta['kind'], sig['url'], meta['mapQuery'])],
            'people': people or [], 'acc': None, 'bonus': None,
            'trade': {'clue': trade, 'source': sig['url']} if trade else None,
            'checkedAt': sig['verifiedAt']}


def from_source(a, at):
    asm = dict(a['assessment'])
    asm['reasons'] = {
        'demand': '공개 투자·건설 사실은 확인했으나 ' + a['needHypothesis'] + ' 이는 영업 가설이다.',
        'timing': a['stage'] + ' 기준. 개별 조달 일정은 공개되지 않았다.',
        'access': '공식 원문은 있으나 구매 접수 창구를 확인하지 못해 낮게 평가했다.',
        'value': '제안 적용 범위 기준이며 거래금액 추정이 아니다.',
        'evidence': a['source'] + ' 원문에서 기업·사업·발표일을 대조했다.'}
    contact = {'label': ('공식 홈페이지 · 구매 문의처 미확인' if a['homepage'] else '사업 발표 원문 · 구매 문의처 미확인'),
               'url': a['homepage'] or a['url'], 'status': 'official-source-only'}
    sig = {'id': a['id'], 'company': a['name'], 'region': '동남아', 'type': a['type'], 'date': a['publishedAt'],
           'title': a['title'], 'evidence': a['evidence'], 'source': a['source'], 'url': a['url'], 'tags': a['tags'],
           'dateKind': 'published', 'publishedAt': a['publishedAt'], 'eventDate': a['eventDate'], 'verifiedAt': at,
           'deadline': None, 'status': 'active', 'opportunityKind': 'announced-project', 'stage': a['stage'],
           'verification': {'method': 'web-page-read', 'scope': 'public-facts',
                            'notes': '2026-12-09 원문을 열람해 기업·사업·수치·일정을 대조했다. 실제 구매 의사·공급사 선정 여부는 확인하지 않았다.'},
           'sources': [{'url': a['url'], 'title': a['title'], 'publisher': a['source'], 'checkedAt': at}],
           'contact': contact,
           'opportunity': {'needHypothesis': a['needHypothesis'], 'proposal': a['proposal'],
                           'firstQuestion': a['firstQuestion'],
                           'nextActions': [a['firstQuestion'], a['proposal'] + '의 범위·조건을 1쪽으로 정리한다.',
                                           '공식 구매·협력사 등록 경로와 현지 자격을 확인한 뒤 제안 여부를 결정한다.'],
                           'unknowns': a['unknowns'], 'personas': ['export', 'it', 'partner', 'logistics', 'buy']},
           'assessment': asm}
    people = [{**p, 'source': a['url']} for p in a.get('people', [])]
    return account(sig, a, people, a.get('trade'))


def build():
    src = json.loads((HERE / 'vietnam-source.json').read_text(encoding='utf-8'))
    feed = json.loads((ROOT / 'signal/signals.json').read_text(encoding='utf-8'))
    feed = {s['id']: s for s in (feed['signals'] if isinstance(feed, dict) else feed)}
    accounts = [from_source(a, src['verifiedAt']) for a in src['accounts']]
    for m in src['fromFeed']:
        s = {k: v for k, v in feed[m['id']].items() if k not in ('ranks', 'industry')}
        accounts.append(account(s, m, trade=m.get('trade')))
    ids = [a['id'] for a in accounts]
    assert len(ids) == len(set(ids))
    for a in accounts:
        assert a['signal']['url'].startswith('https://'), a['id']
    data = {'schemaVersion': 1, 'country': 'VN', 'checkedAt': src['checkedAt'], 'model': 'vietnam-public-evidence-1',
            'sourceRun': '2026-12-09-vn-initial',
            'scope': f'{len(accounts)} public company/project accounts in Vietnam; not a census of investors',
            'market': src['market'], 'accounts': accounts}
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'data.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')

    # Edit only the VN line so the file keeps its one-country-per-line layout.
    mp = ROOT / 'signal/gtm-modules.json'
    lines = mp.read_text(encoding='utf-8').split('\n')
    i = next(i for i, l in enumerate(lines) if '"code": "VN"' in l)
    raw = lines[i].rstrip()
    comma = raw.endswith(',')
    c = json.loads(raw.rstrip(','))
    c.pop('priority', None)
    c.update(status='done', link='gtm/vietnam/',
             summary=f'공개 기회 {len(accounts)}건 → 우선 조사 Top 10. 반도체·식품·항만·산단 근거 원장 완료')
    indent = raw[:len(raw) - len(raw.lstrip())]
    lines[i] = indent + json.dumps(c, ensure_ascii=False) + (',' if comma else '')
    mp.write_text('\n'.join(lines), encoding='utf-8', newline='\n')
    json.loads(mp.read_text(encoding='utf-8'))
    print('accounts', len(accounts))


if __name__ == '__main__':
    build()
