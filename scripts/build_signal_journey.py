"""KeepSignal 고객 여정·서비스 선택·수출 프로젝트 섹션을 데이터(signal/journey.json) + JS 렌더러로 만든다.

signal/index.html 의 해당 마크업은 마운트 지점(data-sj)으로 바꾸고, 내용은 모두 이 파일의 DATA 에서 나온다.
다시 실행해도 결과가 같다(idempotent).
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIG = ROOT / 'signal'
VER = '20261211-journey2'
MAIL = 'mailto:joekang@naver.com?subject='

VOUCHER_SRC = [
    ['중기부 2027 수출지원사업 통합공고 보도 (뉴스1, 2026.12)', 'https://www.news1.kr/industry/sb-founded/6382303'],
    ['수출바우처 이원화 세부 (뉴스통, 2026.12)', 'https://www.newstong.co.kr/view3.aspx?seq=14873582'],
    ['수출바우처 공식 사이트', 'https://www.exportvoucher.com/'],
]

DATA = {
    'steps': [
        {'q': '어디에 팔 수 있을까?', 'do': '우리 회사의 제품, 서비스, 목표 시장과 고객 유형을 설정합니다.',
         'out': '회사별 Top 5 기회와 우선 검토 후보', 'use': '막연한 시장조사를 구체적인 타깃 목록으로 바꿉니다.',
         'cta': ['내 업종으로 체험 →', '#myprofile']},
        {'q': '왜 이 회사인가?', 'do': '투자·증설·파트너십·입찰 등 공개 발표 원문과 수요 가설을 확인합니다.',
         'out': '출처·발표일·적합성·제안 근거가 담긴 기업 브리프', 'use': '무작위 바이어 리스트 대신 우선순위를 정할 수 있습니다.',
         'cta': ['실제 분석 사례 →', '#cases']},
        {'q': '무엇을 어떻게 제안할까?', 'do': '국가별 진출 전략, 공식 접촉 경로, 첫 질문과 7일 실행계획을 검토합니다.',
         'out': 'GTM 브리프·제안 메시지 초안·접촉 후보', 'use': '조사 결과를 바로 영업회의와 상담 준비에 활용합니다.',
         'cta': ['국가별 전략 보기 →', '#gtm-intro']},
        {'q': '어떻게 꾸준히 실행할까?', 'do': '관심 기업을 저장하고 신호를 관리합니다. 반복 조사와 전문가 지원은 필요할 때 선택합니다.',
         'out': '관심 기업 목록·저장 브리프·후속 실행 계획', 'use': '한 번의 시장조사를 반복 가능한 영업 활동으로 이어갑니다.',
         'cta': ['영업관리 체험 →', '#my-workspace']},
    ],
    'sample': {
        'photo': ['assets/photos/factory.webp', 1100, 733, '산업용 로봇이 설치된 자동화 생산라인',
                  '@simonkadula / Unsplash', 'https://unsplash.com/photos/8gr6bObQLOI'],
        'tag': '가상 영업 상황 · 활용 예시', 'title': '자동화 솔루션 기업이라면?',
        'flow': [['신호', '해외 제조기업이 신규 생산라인 투자 계획을 발표합니다.'],
                 ['판단', '설비 자동화 수요 가능성을 가설로 세우고 원문을 확인합니다.'],
                 ['제안', '생산 효율 개선 PoC와 현지 구축 가능성을 검토합니다.'],
                 ['실행', '공식 사업 문의 경로로 도입 시점·구매 절차를 확인합니다.']],
        'note': '가상의 예시이며 구매 확정이나 수주 실적이 아닙니다. 실제 공개 발표 기반 브리프는 아래 분석 사례에서 확인하세요.',
    },
    'options': [
        {'tag': ['지금 이용 가능', ''], 'name': '무료 체험', 'price': '₩0',
         'when': '우리 회사에 맞는 기회가 나오는지 먼저 확인할 때.', 'out': 'Top 5 · 기업 브리프 · 공개 기회 검색',
         'cta': ['바로 체험', '#myprofile', '']},
        {'tag': ['검증 프로그램', 'manual'], 'name': '4주 맞춤 파일럿', 'price': '₩199,000 / 4주',
         'when': '실제 우리 제품으로 기회 품질과 팀 활용도를 검증할 때.', 'out': '주간 맞춤 브리프 · 검토 후보 · 피드백 반영',
         'cta': ['파일럿 자세히', '#pilotCta', 'primary']},
        {'tag': ['출시 예정', 'manual'], 'name': '정기 구독', 'price': '월 ₩99,000부터',
         'when': '해외영업팀이 기회를 반복해서 조사·관리할 때.', 'out': '정기 브리프 · 우선순위 · 영업 초안',
         'cta': ['구독 비교', '#subscriptions', '']},
        {'tag': ['프로젝트 · 협의', 'manual'], 'name': '수출 프로젝트 Start / Growth', 'price': '₩300만원부터',
         'when': '전문가와 함께 수출 전략을 세우거나 해외 영업을 확대할 때.', 'out': '시장·타깃 조사 · 실행 로드맵 · 상담 준비',
         'cta': ['프로젝트 자세히', '#export-voucher', '']},
    ],
    'optionsNote': '무료 체험 외 가격은 출시·계약 제안이며 실제 범위는 협의로 정합니다. 바우처 선정·정산과 수출 성과를 보장하지 않습니다.',
    'project': {
        'kicker': 'PROJECT · EXPORT GROWTH 2027',
        'title': '전문가와 함께하는 수출 프로젝트 — Start / Growth',
        'lead': '수출 준비부터 해외시장 확대까지 전략·조사·실행 지원을 묶은 프로젝트형 상품입니다. 월 구독과 별도의 과업·기간 계약이며, 함께 구매할 필요가 없습니다.',
        'policy': {
            'title': '2027 수출바우처, 두 갈래로 바뀝니다',
            'lead': '중소벤처기업부는 2027년 수출바우처를 기업 역량별 두 체계로 개편하고 예산을 3,137억 원으로 늘렸습니다 (2026.12.11 통합공고 예정 보도 기준).',
            'tracks': [
                ['수출기반바우처', '내수기업 · 수출 초보기업', '회당 2천만 원 · 연 최대 2회', '정부 지원 80%', 'Start 연계 검토'],
                ['수출성장패키지', '성장 잠재력이 높은 수출 단계 기업', '5천만~1억 2천만 원', '정부 지원 40~80%', 'Growth 연계 검토'],
            ],
            'src': VOUCHER_SRC,
        },
        'notice': 'KeepSignal은 수출바우처 수행기관 등록과 정산 가능 여부를 검토하고 있습니다. 아래 상품은 제안 단계이며 정부 지원·선정·정산·수출 성과를 보장하지 않습니다. 세부 조건은 공식 공고로 확인하세요.',
        'plans': [
            {'photo': ['assets/photos/port.webp', 1100, 824, '컨테이너를 싣고 항해하는 화물선', '@davidvives / Unsplash', 'https://unsplash.com/photos/zLcV9nXr2y0'],
             'tag': '수출 진입 기업 · Start', 'title': '어디에 무엇을 팔지 정합니다', 'price': '₩300~500만원', 'term': '3개월 · 제안가',
             'who': '수출을 시작하려는 제조기업과 기술 스타트업', 'value': '진출 국가와 첫 고객군을 정하고 90일 영업 실행계획을 확보합니다.',
             'items': ['제품·수출역량 진단, 유망 국가 3개 선정', '시장·경쟁 분석, 잠재 바이어·파트너 30개사 발굴 목표',
                       '우선 공략 Top 10 브리프와 공식 접촉 경로', '영업 제안서·메일 초안, 90일 실행 로드맵'],
             'cta': ['Start 상담 문의', MAIL + 'KeepSignal%20Start%20문의'], 'featured': False},
            {'photo': ['assets/photos/consulting.webp', 1100, 663, '회의 테이블에서 전략을 논의하는 비즈니스 팀', '@felixv143 / Unsplash', 'https://unsplash.com/photos/WEKYnsgn0x8'],
             'tag': '수출 성장 기업 · Growth', 'title': '해외 사업기회를 실제 영업으로', 'price': '₩1,000~3,000만원', 'term': '6~12개월 · 제안가',
             'who': '기존 수출기업, 시장 다변화가 필요한 B2B 솔루션 기업', 'value': '국가별 전략을 반복 가능한 타깃 발굴·제안·상담 활동으로 연결합니다.',
             'items': ['국가별 GTM과 상시 사업기회 모니터링', '고객 맞춤 분석, 타깃 100개사 이상 발굴 목표',
                       '접촉·상담 준비와 영업 파이프라인 관리', '월간 전문가 회의, 성과관리와 차년도 로드맵'],
             'cta': ['Growth 상담 문의', MAIL + 'KeepSignal%20Growth%20문의'], 'featured': True},
        ],
        'flow': [['01 진단 · 전략', '제품·시장·목표 고객 정의, 시장조사와 GTM 전략서.'],
                 ['02 발굴 · 검증', '공개 발표 원문·날짜·수요 가설, 기업별 브리프와 공식 접점.'],
                 ['03 실행 · 성과', '제안자료·상담 기록·후속계획과 결과보고서. 연락은 고객이 직접 합니다.']],
        'cost': {'title': '바우처 활용 시 비용 예시',
                 'rows': [['Start (수출기반바우처 가정)', 500, 80], ['Growth (수출성장패키지 가정)', 1500, 70]],
                 'note': '부가세 별도. 실제 선정 여부·지원율·잔액·정산 승인에 따라 달라지는 단순 계산입니다.'},
        'more': [
            ['AI Agent와 제공 기능', '현재 공개 신호·고객별 매칭·GTM·기회 브리프 체험을 제공합니다. 수출진단부터 바이어·영업·바우처 증빙까지 잇는 통합 Agent와 전문가 지원은 프로젝트 범위 협의와 함께 개발할 예정입니다.', None],
            ['수행기관·지원기관 협력', '시장조사, 바이어 발굴, 수출 전략과 실행 증빙을 중심으로 적법한 협력 모델을 검토합니다. SaaS 구독료 자체의 정산 가능성은 확정되지 않았으며, 위탁·등록·정산 요건을 확인한 뒤 계약합니다.', None],
            ['Smart BTU 적용 사례', '공항·호텔 수하물 자동 계측 솔루션의 해외 진출 전략 사례입니다. 일본·베트남·사우디·인도·홍콩·싱가포르의 투자·시설 신호와 운영사·유통 파트너 접점을 분석했습니다. 계약·구매 확정이 아닌 수요 가설과 공개 근거 중심입니다.', ['Case Study 보기 →', 'cases/smart-btu/']],
        ],
        'actions': [['내 회사 맞춤 기회 무료 체험 →', '#myprofile', 'primary'], ['파일럿·구독 비교', '#pricing', ''],
                    ['기관 협력 문의', MAIL + 'KeepSignal%20수출지원기관%20협력%20문의', '']],
    },
    'final': {'title': '지금 우리 회사에 맞는 사업기회를 확인하세요.',
              'text': '무료 체험으로 시작하고, 필요할 때 파일럿·정기 구독·수출 프로젝트를 선택하세요.',
              'cta': ['무료 맞춤 체험 →', '#myprofile']},
}

JS = r"""/* KeepSignal 고객 여정 렌더러: journey.json → [data-sj] (생성: scripts/build_signal_journey.py) */
(() => {
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const ext = h => /^https?:/.test(h) ? ' target="_blank" rel="noopener noreferrer"' : '';
  const a = ([t, h, cls = ''], extra = '') => `<a class="btn${cls ? ' ' + cls : ''}" href="${E(h)}"${ext(h)}${extra}>${E(t)}</a>`;
  const fig = ([src, w, h, alt, by, url]) => `<figure class="journey-photo"><img src="${E(src)}" width="${w}" height="${h}" alt="${E(alt)}" loading="lazy" decoding="async"><figcaption>참고 사진 · <a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(by)}</a></figcaption></figure>`;
  const won = v => v.toLocaleString('ko-KR') + '만원';
  const R = {
    steps: d => `<div class="journey-steps">${d.steps.map((s, i) => `<article><span class="journey-num">${String(i + 1).padStart(2, '0')}</span><h3>${E(s.q)}</h3><p>${E(s.do)}</p><p class="journey-output"><b>받는 결과</b>${E(s.out)}</p><p><strong>효용:</strong> ${E(s.use)}</p>${a(s.cta)}</article>`).join('')}</div>`,
    sample: ({sample: s}) => `<div class="journey-sample">${fig(s.photo)}<div><span class="tag manual">${E(s.tag)}</span><h3>${E(s.title)}</h3><ol>${s.flow.map(([k, t]) => `<li><b>${E(k)}:</b> ${E(t)}</li>`).join('')}</ol><p class="small">${E(s.note)}</p></div></div>`,
    options: d => `<div class="journey-options">${d.options.map(o => `<article><span class="tag${o.tag[1] ? ' ' + o.tag[1] : ''}">${E(o.tag[0])}</span><h3>${E(o.name)}</h3><p class="journey-price">${E(o.price)}</p><p>${E(o.when)}</p><p class="journey-output"><b>결과물</b>${E(o.out)}</p>${a(o.cta)}</article>`).join('')}</div><p class="journey-nav-note">${E(d.optionsNote)}</p>`,
    project: ({project: p}) => `<span class="kicker light">${E(p.kicker)}</span><h3 class="journey-heading">${E(p.title)}</h3><p class="section-lead">${E(p.lead)}</p>
      <div class="journey-policy"><h4>${E(p.policy.title)}</h4><p>${E(p.policy.lead)}</p><div class="journey-tracks">${p.policy.tracks.map(([n, who, cap, rate, link]) => `<div><b>${E(n)}</b><span>${E(who)}</span><span>${E(cap)}</span><strong>${E(rate)}</strong><em>${E(link)}</em></div>`).join('')}</div><p class="small">출처: ${p.policy.src.map(([t, u]) => `<a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(t)}</a>`).join(' · ')}</p></div>
      <div class="notice">${E(p.notice)}</div>
      <div class="voucher-grid">${p.plans.map(x => `<article class="plan${x.featured ? ' featured' : ''}">${fig(x.photo)}<span class="tag">${E(x.tag)}</span><h3>${E(x.title)}</h3><p class="voucher-price">${E(x.price)} <small>/ ${E(x.term)}</small></p><p><b>추천 대상:</b> ${E(x.who)}</p><p><b>고객 가치:</b> ${E(x.value)}</p><ul>${x.items.map(i => `<li>${E(i)}</li>`).join('')}</ul>${a([...x.cta, 'primary'])}</article>`).join('')}</div>
      <h3>기업별 실행 과정과 산출물</h3><div class="voucher-flow">${p.flow.map(([k, t]) => `<div class="step"><b>${E(k)}</b><p>${E(t)}</p></div>`).join('')}</div>
      <div class="panel"><h3>${E(p.cost.title)}</h3><table class="journey-cost"><thead><tr><th>상품</th><th>계약 예시</th><th>지원율 가정</th><th>고객 부담</th></tr></thead><tbody>${p.cost.rows.map(([n, v, r]) => `<tr><th>${E(n)}</th><td>${won(v)}</td><td>${r}%</td><td><b>${won(v * (100 - r) / 100)}</b></td></tr>`).join('')}</tbody></table><p class="small">${E(p.cost.note)}</p>
      ${p.more.map(([s, t, l]) => `<details><summary>${E(s)}</summary><p>${E(t)}</p>${l ? `<a href="${E(l[1])}">${E(l[0])}</a>` : ''}</details>`).join('')}
      <div class="voucher-actions">${p.actions.map(x => a(x)).join('')}</div></div>`,
    final: ({final: f}) => `<div class="journey-final"><div><h3>${E(f.title)}</h3><p>${E(f.text)}</p></div>${a(f.cta)}</div>`,
  };
  const mounts = document.querySelectorAll('[data-sj]');
  if (!mounts.length) return;
  fetch('journey.json?v=__VER__', {cache: 'no-cache'}).then(r => r.json()).then(d => {
    mounts.forEach(m => { const f = R[m.dataset.sj]; if (f) m.innerHTML = f(d); });
    document.documentElement.dataset.sjReady = '1';
    const h = location.hash && document.getElementById(location.hash.slice(1));
    if (h && h.closest('#pricing')) h.scrollIntoView();
  }).catch(() => mounts.forEach(m => { m.innerHTML = '<p class="small">내용을 불러오지 못했습니다. 새로고침해 주세요.</p>'; }));
})();
"""

CSS = ('.journey-policy{border:1px solid var(--line);border-left:4px solid #f2a541;border-radius:12px;background:#fffaf1;padding:18px;margin:14px 0}'
       '.journey-policy h4{margin:0 0 6px;font-size:18px;color:var(--navy)}.journey-policy p{margin:6px 0;font-size:14px}'
       '.journey-tracks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}'
       '.journey-tracks>div{min-width:0;display:flex;flex-direction:column;gap:3px;background:white;border:1px solid var(--line);border-radius:10px;padding:12px;font-size:14px}'
       '.journey-tracks b{font-size:16px;color:var(--navy)}.journey-tracks strong{color:#714709}.journey-tracks em{font-style:normal;font-size:12px;font-weight:750;color:var(--navy)}'
       '.journey-policy a{overflow-wrap:anywhere}.journey-cost{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}'
       '.journey-cost th,.journey-cost td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)}.journey-cost thead th{font-size:12px;color:var(--muted)}'
       '@media(max-width:600px){.journey-tracks{grid-template-columns:1fr}.journey-cost{font-size:13px}.journey-cost th,.journey-cost td{padding:7px 3px}}')

NAV = ('<nav class="nav" id="site-nav" aria-label="주 메뉴"><a href="#how">이용 가이드</a><a href="#myprofile">무료 맞춤 체험</a>'
       '<a href="#cases">실제 분석 사례</a><a href="#gtm-intro">국가별 진출</a><a href="#pricing">서비스·가격</a>'
       '<a href="#radar-all">전체 기회</a><a href="#my-workspace">나의 영업관리</a><a href="../related.html">Keep Family ↗</a></nav>')


def swap(s, start, end, new, mount):
    """start 이상 end 미만 구간을 new 로 바꾼다. 이미 바뀌었으면(mount 존재) 그대로 둔다."""
    if mount in s:
        return s
    i = s.index(start)
    j = s.index(end, i)
    return s[:i] + new + s[j:]


def main():
    (SIG / 'journey.json').write_text(json.dumps(DATA, ensure_ascii=False, indent=1) + '\n')
    (SIG / 'assets' / 'signal-journey.js').write_text(JS.replace('__VER__', VER))
    p = SIG / 'index.html'
    s = p.read_text()
    s = re.sub(r'<nav class="nav" id="site-nav".*?</nav>', NAV, s, count=1, flags=re.S)
    s = swap(s, '<div class="journey-steps">', '<details id="method"', '<div data-sj="steps"></div><div data-sj="sample"></div>', 'data-sj="steps"')
    s = swap(s, '<div class="journey-options">', '<h3 class="journey-heading">4주 파일럿', '<div data-sj="options"></div>', 'data-sj="options"')
    s = swap(s, '<div id="export-voucher" class="journey-project">', '</div></section><section id="industries"',
             '<div id="export-voucher" class="journey-project" data-sj="project"></div><div data-sj="final"></div>', 'data-sj="project"')
    s = s.replace('<h3>구독 Starter</h3>', '<h3>Starter</h3>')
    s = re.sub(r'<style id="journey-extra-style">.*?</style>', '', s, flags=re.S)
    s = s.replace('</style></head>', '</style><style id="journey-extra-style">' + CSS + '</style></head>', 1)
    s = re.sub(r'<script src="assets/signal-journey\.js[^"]*"></script>', '', s)
    s = s.replace('</body>', f'<script src="assets/signal-journey.js?v={VER}"></script></body>', 1)
    for m in ('steps', 'sample', 'options', 'project', 'final'):
        assert s.count(f'data-sj="{m}"') == 1, m
    assert s.count('id="export-voucher"') == 1 and s.count('id="subscriptions"') == 1 and s.count('id="pilotCta"') == 1
    p.write_text(s)
    print('journey', VER)


if __name__ == '__main__':
    main()
