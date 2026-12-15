"""KeepSignal 홈 전환 레이어 (2026-12-12, 글로벌 B2B 벤치마킹 업그레이드). 재실행 안전.

추가 섹션(home.json → signal/assets/signal-home.js 렌더):
  히어로 → 신뢰 지표·추적 기업 로고(sh-trust) → 결과물 미리보기(sh-preview) → 한눈에 보기(overview)
  → 역할별 활용(sh-personas) → 무료 진단(myprofile) → 4주 파일럿·요금 요약(sh-outcome) → 마지막 CTA(sh-cta) → 서브 화면들
그 외: 30분 데모 예약 대화상자, 모바일 고정 CTA, 도입 신청 폼 항목 보강(commercial.json).
signal_commercial/build.py 를 다시 실행했다면 이 스크립트를 이어서 실행해 순서를 복원한다.
Run: python3 scripts/signal_home/build.py
"""
import json, re, shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SIG = ROOT / 'signal'
P = SIG / 'index.html'
V = '20261216-solutions1'

# 1) 자산 복사
shutil.copyfile(HERE / 'signal-home.js', SIG / 'assets' / 'signal-home.js')
shutil.copyfile(HERE / 'signal-home.css', SIG / 'assets' / 'signal-home.css')
home = json.loads((HERE / 'home.json').read_text(encoding='utf-8'))
(SIG / 'home.json').write_text(json.dumps(home, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# 2) 도입 신청 폼 항목 보강
cp = SIG / 'commercial.json'
C = json.loads(cp.read_text(encoding='utf-8'))
keys = [f[0] for f in C['contact']['fields']]
for f in (['size', '해외영업 인원', '예: 없음(대표 직접) / 2명'], ['when', '희망 상담 일정', '예: 12/16(화) 오후, 화상']):
    if f[0] not in keys:
        C['contact']['fields'].append(f)
cp.write_text(json.dumps(C, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# 3) index.html 섹션 배치
s = P.read_text(encoding='utf-8')
IDS = ['sh-trust', 'sh-preview', 'sh-personas', 'sh-outcome', 'sh-cta']
for i in IDS:
    s = re.sub(rf'<section id="{i}"[^>]*>.*?</section>', '', s, flags=re.S)
blk = {i: f'<section id="{i}" class="section sh"><div class="wrap" data-sh="{i[3:]}"></div></section>' for i in IDS}

def insert_before(html, sec_id, content):
    k = html.index(f'<section id="{sec_id}"')
    return html[:k] + content + html[k:]

def insert_after(html, sec_id, content):
    k = html.index(f'<section id="{sec_id}"')
    depth = 0
    for t in re.finditer(r'<section\b|</section>', html[k:]):
        depth += 1 if t.group(0) == '<section' else -1
        if depth == 0:
            j = k + t.end()
            return html[:j] + content + html[j:]
    raise ValueError(sec_id)

s = insert_before(s, 'overview', blk['sh-trust'] + blk['sh-preview'])
s = insert_before(s, 'myprofile', blk['sh-personas'])
s = insert_after(s, 'myprofile', blk['sh-outcome'] + blk['sh-cta'])

# 4) CSS·JS 연결
s = re.sub(r'<link rel="stylesheet" href="assets/signal-home\.css[^"]*">', '', s)
s = re.sub(r'<script src="assets/signal-home\.js[^"]*" defer></script>', '', s)
s = s.replace('</head>', f'<link rel="stylesheet" href="assets/signal-home.css?v={V}"></head>', 1)
s = s.replace('</body>', f'<script src="assets/signal-home.js?v={V}" defer></script></body>', 1)
assert all(s.count(f'id="{i}"') == 1 for i in IDS)
P.write_text(s, encoding='utf-8')
order = re.findall(r'<section id="([^"]+)"', s[s.index('<main>'):s.index('</main>')])
print('signal home:', ' → '.join(order[:9]), '…')

# Keep the seasonal hero when regenerating commercial/home sections.
import sys
sys.path.insert(0, str(ROOT / 'scripts'))
from holiday_theme import apply_file
apply_file(P, 'signal')
