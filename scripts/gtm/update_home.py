"""Idempotently integrate the China GTM corner into the existing KeepSignal home."""
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
p=ROOT/'signal/index.html'
h=p.read_text(encoding='utf-8')
if 'id="gtm-intro"' not in h:
    needle='<section id="myprofile"'
    assert needle in h
    h=h.replace(needle,'''<section id="gtm-intro" class="section"><div class="wrap"><div class="gtm-home"><div><span class="kicker light">CHINA GO-TO-MARKET</span><h2>중국 시장, 신호를 넘어 진입 전략으로</h2><p>공개 기회 33건을 사업성·타이밍·접점으로 비교한 <strong>중국 GTM Top 10 브리프</strong>를 만나보세요. 기업별 근거 원장, 사업 거점, 무역 단서와 접촉 순서까지 한곳에 담았습니다.</p><div class="gtm-home-steps"><span>01 · 타깃 우선순위</span><span>02 · 원문 근거 확인</span><span>03 · 첫 질문과 실행</span></div><p class="small">중국 공개자료 대체 모델 · 2026-12-09 자료 기준 · 미확인 입력은 별도 표시하며, 구매 의사나 확정 발주를 뜻하지 않습니다.</p></div><div class="gtm-home-action"><strong>33 → 10</strong><span>공개 기회 풀 → 우선 조사 계정</span><a class="btn primary" href="gtm/">중국 GTM 살펴보기</a><a href="gtm/#method">어떻게 조사하고 점수화했나요?</a></div></div></div></section>'''+needle,1)
if '<a href="gtm/">중국 GTM</a>' not in h and 'href="#gtm-intro">GTM 모듈</a>' not in h:
    h=h.replace('<a href="#radar-all">전체 기회</a>','<a href="#radar-all">전체 기회</a><a href="gtm/">중국 GTM</a>',1)
if '<!-- GTM_HOME_STYLE -->' not in h:
    h=h.replace('</head>','''<!-- GTM_HOME_STYLE --><style>
.gtm-home{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(220px,.7fr);gap:30px;align-items:center;border:1px solid #dce3ed;border-left:4px solid #23306b;border-radius:14px;background:#fff;padding:28px}.gtm-home p{color:#5c6a80;margin:8px 0}.gtm-home-steps{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}.gtm-home-steps span{padding:6px 10px;border-radius:5px;background:#f2f5fc;font-size:13px;color:#23306b}.gtm-home-action{display:flex;flex-direction:column;align-items:start;gap:10px;border-left:1px solid #dce3ed;padding-left:28px}.gtm-home-action strong{font-size:36px;line-height:1.2;color:#23306b}.gtm-home-action>span,.gtm-home-action>a:last-child{font-size:13px}.gtm-home-action .btn{min-height:44px}@media(max-width:800px){.gtm-home{grid-template-columns:1fr;padding:20px;gap:14px}.gtm-home-action{border-left:0;border-top:1px solid #dce3ed;padding:18px 0 0}.gtm-home-action strong{font-size:28px}}
</style></head>''',1)
p.write_text(h,encoding='utf-8')
