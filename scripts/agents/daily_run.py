#!/usr/bin/env python3
"""KeepSignal AI 글로벌 영업팀 — 7개 Agent 일일 실행기.

매일 06:10 KST(GitHub Actions)에 실행된다. 검증된 기회 피드(signal/signals.json)와
수출바우처 포털 공지를 읽어 Agent별 일일 결과를 signal/agents/daily.json 에 쓴다.
점수는 공유 랭킹 함수(signal/assets/signal-ops.js)로만 계산한다. 외부 연락은 하지 않는다.

  python3 scripts/agents/daily_run.py            # 실행 (네트워크 사용)
  python3 scripts/agents/daily_run.py --offline  # 바우처 포털 조회 생략
  python3 scripts/agents/daily_run.py --check    # 산출물 구조 검증만
"""
import argparse, datetime as dt, hashlib, html, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SIG = ROOT / 'signal'
OUT = SIG / 'agents'
DAILY, STATE, HIST = OUT / 'daily.json', OUT / 'state.json', OUT / 'history'
KST = dt.timezone(dt.timedelta(hours=9))
PROFILE_NAMES = {'export': '수출 중소기업', 'it': 'B2B 솔루션 스타트업', 'partner': '중국·아시아 진출 기업',
                 'strategy': '사업개발 컨설팅', 'institution': '창업지원기관', 'logistics': '물류 영업', 'buy': '구매·SCM'}
OVERSEAS = ('중국', '일본', '동남아', '아시아', '중동', '아프리카', '유럽', '미주', '오세아니아')
VOUCHER_LISTS = ['https://www.exportvoucher.com/portal/board/boardList?bbs_id=1']
VOUCHER_VIEW = 'https://www.exportvoucher.com/portal/board/boardView?bbs_id=1&ntt_id={}'
VOUCHER_KEYS = ('수출바우처', '바우처', '수행기관', '모집', '공고', '2027', '수출기반', '수출성장')
AGENT_IDS = ['diagnosis', 'signal', 'matching', 'gtm', 'buyer', 'sales', 'voucher']
HISTORY_KEEP = 60


def load(p, default=None):
    try:
        return json.loads(Path(p).read_text(encoding='utf-8'))
    except FileNotFoundError:
        return default


def dump(p, data):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def parse_time(v):
    if not v:
        return None
    if len(v) == 10:
        v += 'T23:59:59+09:00'
    return dt.datetime.fromisoformat(v)


def rank(signals, now):
    """공유 함수로 7개 기본 프로필 전체 순위 계산 (scripts/rank_signal.cjs)."""
    payload = json.dumps({'signals': signals, 'previous': None, 'now': now.isoformat()})
    r = subprocess.run(['node', str(ROOT / 'scripts' / 'rank_signal.cjs')], input=payload,
                       capture_output=True, text=True, check=True)
    res = json.loads(r.stdout)
    return {p: v for p, v in res['rankings'].items() if p in PROFILE_NAMES}, res['scoringVersion']


def brief(s, r=None):
    o = s.get('opportunity') or {}
    x = {'id': s['id'], 'company': s['company'], 'title': s['title'], 'region': s['region'],
         'kind': s.get('opportunityKind'), 'url': s.get('url'), 'deadline': s.get('deadline'),
         'contact': (s.get('contact') or {}).get('status')}
    if r:
        x.update(score=r['score'], rank=r['rank'])
    if o.get('firstQuestion'):
        x['firstQuestion'] = o['firstQuestion']
    return x


def fetch(url, timeout=20):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; KeepSignalAgent/1.0)',
                                               'Accept-Language': 'ko-KR,ko;q=0.9'})
    with urllib.request.urlopen(req, timeout=timeout) as f:
        return f.read().decode(f.headers.get_content_charset() or 'utf-8', 'replace')


def parse_notices(page):
    """게시판 목록에서 (ntt_id, 제목, 날짜) 추출. 구조 변경에 대비해 여러 패턴을 허용한다."""
    items, seen = [], set()
    rows = re.split(r'<tr[\s>]', page, flags=re.I)[1:] or re.split(r'<li[\s>]', page, flags=re.I)[1:] or [page]
    for row in rows:
        m = re.search(r"ntt_id\s*(?:=|['\"]?\s*[:,])\s*['\"]?(\d{2,})", row) or \
            re.search(r"(?:fn|go)_?[a-zA-Z]*\(\s*(?:['\"]?\d*['\"]?\s*,\s*)?['\"]?(\d{3,})['\"]?", row) or \
            re.search(r"data-[a-z_-]*id=['\"](\d{3,})['\"]", row)
        d = re.search(r'(20\d{2})[.\-/](\d{1,2})[.\-/](\d{1,2})', row)
        a = re.search(r'<a[^>]*>(.*?)</a>', row, re.S | re.I) or re.search(r'class=["\'][^"\']*(?:tit|subject)[^"\']*["\'][^>]*>(.*?)</', row, re.S | re.I)
        if not a or not d:
            continue
        title = html.unescape(re.sub(r'<[^>]+>|\s+', ' ', a.group(1))).strip()
        if len(title) < 6:
            continue
        # 링크에 글 번호가 없는 목록은 제목 해시로 식별하고 목록 주소로 연결한다
        key = m.group(1) if m else 't' + hashlib.sha1(title.encode()).hexdigest()[:10]
        if key in seen:
            continue
        seen.add(key)
        items.append({'id': key, 'title': title[:160],
                      'date': f'{d.group(1)}-{int(d.group(2)):02d}-{int(d.group(3)):02d}',
                      'url': VOUCHER_VIEW.format(key) if m else VOUCHER_LISTS[0]})
    return items


def voucher_watch(offline, prev_seen):
    if offline:
        return {'status': 'skipped', 'message': '오프라인 실행: 포털 조회 생략', 'items': [], 'new': []}
    errors = []
    for url in VOUCHER_LISTS:
        for attempt in range(2):
            try:
                items = parse_notices(fetch(url))
                if not items:
                    errors.append('목록 구조를 읽지 못함')
                    break
                rel = [i for i in items if any(k in i['title'] for k in VOUCHER_KEYS)]
                new = [i for i in items if i['id'] not in prev_seen]
                return {'status': 'ok', 'source': url, 'message': f'공지 {len(items)}건 확인, 관련 {len(rel)}건',
                        'items': (rel or items)[:8], 'new': new[:8] if prev_seen else [], 'seen': [i['id'] for i in items]}
            except Exception as e:  # 네트워크·차단·5xx: 제한 재시도 후 실패 기록
                errors.append(type(e).__name__)
    return {'status': 'failed', 'message': '포털 자동 확인 실패 — 공식 사이트에서 직접 확인하세요. ' + ' / '.join(errors[-2:]),
            'items': [], 'new': []}


def run(offline=False):
    now = dt.datetime.now(KST).replace(microsecond=0)
    feed = load(SIG / 'signals.json')
    meta = load(OUT / 'agents.json')
    state = load(STATE, {}) or {}
    signals = feed['signals']
    act = [s for s in signals if s.get('status') == 'active' and
           all(not s.get(k) or parse_time(s[k]) >= now for k in ('deadline', 'entryUntil'))]
    by_id = {s['id']: s for s in signals}
    ranks, scoring = rank(signals, now)
    prev = state.get('ranks', {})

    # 1. 수출진단: 프로필별 유망 지역 3 · 우선 검토 건수
    diagnosis = []
    for p, rk in ranks.items():
        region_score = {}
        for sid, r in rk.items():
            reg = by_id[sid]['region']
            if reg in OVERSEAS and r['score'] >= 50:
                region_score[reg] = region_score.get(reg, 0) + r['score']
        top = sorted(region_score, key=lambda k: -region_score[k])[:3]
        diagnosis.append({'profile': p, 'name': PROFILE_NAMES[p], 'priority': sum(r['score'] >= 60 for r in rk.values()),
                          'topScore': max((r['score'] for r in rk.values()), default=0), 'regions': top})

    # 2. 글로벌 신호: 최신 회차 변화 · 지역 분포 · 재확인 대상
    regions = {}
    for s in act:
        regions[s['region']] = regions.get(s['region'], 0) + 1
    stale = [s for s in act if (now - dt.datetime.fromisoformat(s['verifiedAt'])).days >= 7] if act else []
    newest = sorted(act, key=lambda s: s.get('publishedAt') or s.get('date') or '', reverse=True)[:5]
    gen = dt.datetime.fromisoformat(feed['generatedAt'])
    signal = {'runId': feed['runId'], 'generatedAt': feed['generatedAt'], 'changes': feed.get('changes', {}),
              'active': len(act), 'regions': dict(sorted(regions.items(), key=lambda kv: -kv[1])),
              'stale': len(stale), 'feedAgeHours': round((now - gen).total_seconds() / 3600, 1),
              'newest': [brief(s) for s in newest]}

    # Category matching uses the same public evidence, deadline and keyword rules as the website.
    signal['solutions'] = json.loads(subprocess.check_output(
        ['node', str(ROOT / 'scripts/agents/solutions.cjs'), '--summary', now.isoformat()], text=True))
    # 3. 매칭: 프로필별 Top 3와 전일 대비 변화
    matching = []
    for p, rk in ranks.items():
        top = sorted(rk.items(), key=lambda kv: kv[1]['rank'])[:3]
        items = []
        for sid, r in top:
            old = prev.get(p, {}).get(sid)
            b = brief(by_id[sid], r)
            b['change'] = 'new' if old is None else ('up' if old > r['rank'] else 'down' if old < r['rank'] else 'stable')
            b['previousRank'] = old
            items.append(b)
        matching.append({'profile': p, 'name': PROFILE_NAMES[p], 'top': items})

    # 4. GTM: 지역별 활성·공식 모집 · 국가 모듈
    mods = load(SIG / 'gtm-modules.json', {'countries': []})
    gtm_regions = []
    for reg, n in signal['regions'].items():
        gtm_regions.append({'region': reg, 'active': n,
                            'openCalls': sum(1 for s in act if s['region'] == reg and s.get('opportunityKind') == 'open-call')})
    gtm = {'regions': gtm_regions,
           'modules': [{'name': c['name'], 'status': c['status'], 'link': c.get('link')} for c in mods['countries']],
           'next': next((c['name'] for c in mods['countries'] if c['status'] == 'next'), None)}

    # 5. 바이어: 상위 후보 중 공식 접점 미확인
    contact = {}
    for s in act:
        k = (s.get('contact') or {}).get('status', 'unverified')
        contact[k] = contact.get(k, 0) + 1
    top_ids = {sid for rk in ranks.values() for sid, r in rk.items() if r['rank'] <= 10}
    best = {sid: max(rk[sid]['score'] for rk in ranks.values() if sid in rk) for sid in top_ids}
    need = sorted((sid for sid in top_ids if (by_id[sid].get('contact') or {}).get('status') != 'official-channel'),
                  key=lambda sid: -best[sid])
    buyer = {'contact': contact, 'topCandidates': len(top_ids),
             'needCheck': [dict(brief(by_id[sid]), score=best[sid]) for sid in need[:8]]}

    # 6. 영업: 21일 이내 마감 공식 모집
    due = []
    for s in act:
        d = parse_time(s.get('entryUntil') or s.get('deadline'))
        if d and s.get('opportunityKind') == 'open-call' and (d - now).days <= 21:
            b = brief(s)
            if s.get('entryUntil'):
                b['deadline'] = s['entryUntil']
                b['title'] = ((s.get('solution') or {}).get('cutoffName') or '마감 시각 재확인') + ' · ' + b['title']
            b['dday'] = (d.astimezone(KST).date() - now.date()).days
            b['nextAction'] = ((s.get('opportunity') or {}).get('nextActions') or [None])[0]
            due.append(b)
    due.sort(key=lambda b: (b['dday'], b['deadline']))
    sales = {'due': due[:10], 'dueCount': len(due), 'within7': sum(b['dday'] <= 7 for b in due)}

    # 7. 바우처: 포털 공지 · 확인 경로 · 증빙 체크리스트
    seen = set(state.get('voucherSeen', []))
    vw = voucher_watch(offline, seen)
    voucher = {k: v for k, v in vw.items() if k != 'seen'}
    voucher.update(sources=meta['voucherSources'], evidence=meta['voucherEvidence'],
                   registration='수행기관 등록·제휴 추진·검토 단계 (확정 아님)')

    headline = [
        f"검증 피드 {signal['active']}건 점검 · 최신 회차 {feed['runId']} (신규 {signal['changes'].get('new', 0)} · 갱신 {signal['changes'].get('updated', 0)})",
        f"21일 이내 마감 공식 모집 {sales['dueCount']}건 (7일 이내 {sales['within7']}건)",
        f"상위 후보 {buyer['topCandidates']}건 중 공식 접점 확인 필요 {len(need)}건",
        '수출바우처 포털: ' + vw['message'].split(' — ')[0],
    ]
    for category in signal['solutions']:
        headline.append(f"{category['name']} 수출 기회 {category['active']}건 · 입찰 {category['bids']}건 · 7일 이내 발표 {category['recent']}건")
    if signal['feedAgeHours'] > 14:
        headline.insert(0, f"주의: 기회 피드가 {signal['feedAgeHours']}시간 전 자료입니다.")
    status = {'diagnosis': 'ok', 'signal': 'warn' if signal['feedAgeHours'] > 14 else 'ok', 'matching': 'ok',
              'gtm': 'ok', 'buyer': 'ok', 'sales': 'ok', 'voucher': 'ok' if vw['status'] == 'ok' else 'warn'}

    date = now.date().isoformat()
    daily = {'schemaVersion': 1, 'date': date, 'generatedAt': now.isoformat(), 'timezone': 'Asia/Seoul',
             'schedule': '매일 06:10 KST', 'scoringVersion': scoring, 'feedRunId': feed['runId'],
             'headline': headline, 'status': status,
             'agents': {'diagnosis': diagnosis, 'signal': signal, 'matching': matching, 'gtm': gtm,
                        'buyer': buyer, 'sales': sales, 'voucher': voucher}}

    # 상태 저장 (다음 날 순위 비교·바우처 신규 판단)
    state = {'date': date, 'ranks': {p: {sid: r['rank'] for sid, r in rk.items() if r['rank'] <= 30} for p, rk in ranks.items()},
             'voucherSeen': sorted(set(vw.get('seen', [])) | seen)[-500:]}
    dump(DAILY, daily)
    dump(STATE, state)
    dump(HIST / f'{date}.json', {'date': date, 'generatedAt': daily['generatedAt'], 'feedRunId': feed['runId'],
                                  'headline': headline, 'status': status})
    files = sorted(p.name for p in HIST.glob('20*.json'))
    for old in files[:-HISTORY_KEEP]:
        (HIST / old).unlink()
    dump(HIST / 'index.json', {'days': sorted((p.stem for p in HIST.glob('20*.json')), reverse=True)})
    return daily


def check():
    errs = []
    meta, daily = load(OUT / 'agents.json'), load(DAILY)
    if [a['id'] for a in meta['agents']] != AGENT_IDS:
        errs.append('agents.json: 7개 Agent id/순서 불일치')
    if not daily:
        errs.append('daily.json 없음')
    else:
        for k in ('date', 'generatedAt', 'headline', 'status', 'agents', 'feedRunId'):
            if k not in daily:
                errs.append(f'daily.json: {k} 누락')
        if set(daily.get('agents', {})) != set(AGENT_IDS):
            errs.append('daily.json: Agent 결과 누락')
        if any('매출' in h for h in daily.get('headline', [])):
            errs.append('공개 화면에 내부 매출 목표 금지')
    if '매출' in json.dumps(meta, ensure_ascii=False):
        errs.append('agents.json: 내부 매출 목표 공개 금지')
    for e in errs:
        print('ERROR', e)
    print('agents check:', 'failed' if errs else 'passed')
    return not errs


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--offline', action='store_true')
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    if a.check:
        sys.exit(0 if check() else 1)
    d = run(a.offline)
    print('\n'.join(d['headline']))
    sys.exit(0 if check() else 1)
