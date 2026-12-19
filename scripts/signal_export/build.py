#!/usr/bin/env python3
"""수출 성공사례 라이브러리(#export-success) 빌더.

입력: scripts/signal_export/playbooks.json (유형 플레이북·Agent 템플릿·사례 보강)
      signal/export-cases.json (사례 원본, cases 필드 유지)
      signal/agents/agents.json (7개 Agent 산출물)
출력: signal/export-cases.json (사례+유형+Agent 계획), signal/index.html 의 #export-success 섹션
렌더: signal/assets/signal-export.js / .css
"""
import json, re, pathlib, unicodedata, datetime
R = pathlib.Path(__file__).resolve().parents[2]
V = '20261219-audit127'
assert f'export-cases.json?v={V}' in (R / 'signal/assets/signal-export.js').read_text(), 'export data fetch version mismatch'
P = json.loads((R / 'scripts/signal_export/playbooks.json').read_text())
CP = R / 'signal/export-cases.json'
D = json.loads(CP.read_text())
AG = {a['id']: a for a in json.loads((R / 'signal/agents/agents.json').read_text())['agents']}
BASE = ('company industry country type product profile goal process fact website websiteStatus '
        'url date agent human output sourceStatus checkedAt outcomeKind successFactors research sourceLinks reviewStatus agentRoles achievementDate achievementSort selectionStatus selectionReason replacedCompany sourcePairAudit').split()

cases = []
for c in D['cases']:
    c = {k: c.get(k) for k in BASE if k in c}
    o = P['overrides'].get(c['company'])
    if o:
        for k, v in o.items():
            c.setdefault(k, v)
        c.setdefault('sourceStatus', '공개 원문 확인')
        c.setdefault('checkedAt', '2026-12-12')
        c.setdefault('websiteStatus', '미확인')
    c.setdefault('selectionStatus', 'pending')
    assert c['selectionStatus'] in ('verified', 'pending'), f"invalid selection status: {c['company']}"
    if c['selectionStatus'] == 'pending':
        assert all(c.get(k) for k in ('selectionReason', 'reviewStatus')), f"missing pending audit reason: {c['company']}"
    if c['company'] == '서남' and c['selectionStatus'] == 'pending':
        assert '홈페이지' in c['selectionReason'] and '재확인' in c['selectionReason'], 'pending homepage audit must retain reason'
    if c['company'] == '로킷헬스케어' and c['selectionStatus'] == 'pending':
        assert '본문' in c['selectionReason'] and '공개 제외' in c['selectionReason'], 'pending source body audit must retain reason'
    if c['company'] == '수이스포츠(수이골프)' and c['selectionStatus'] == 'pending':
        assert '본문' in c['selectionReason'] and '공개 제외' in c['selectionReason'], 'pending seller homepage must retain reason'
    if c['company'] == '동양메탈공업' and c['selectionStatus'] == 'pending':
        assert '본문' in c['selectionReason'] and '공개 제외' in c['selectionReason'], 'localization source body audit must retain reason'
        assert 'sourcePairAudit' not in c, 'failed direct source access cannot count as paired audit'
    if c['company'] == '코어라인소프트' and 'sourcePairAudit' in c:
        assert c['achievementSort'] == '2026-09-30' and c['date'] == '2026-11-13', 'IR period versus later institution counts'
        assert all(w in c['fact'] for w in ('8.5억원', '142곳', '50곳', '소급하지 않음')), 'IR attribution and cutoff'
    if c['company'] == '동양메탈공업' and c.get('sourcePairAudit'):
        assert all(w in c['fact'] for w in ('컨소시엄 전체', '개별 배분액', '수금')), 'restored consortium evidence attribution'
    if c['company'] == '영인바이오' and 'sourcePairAudit' in c:
        assert all(w in c['fact'] for w in ('미국 수출', '일본', '홍콩', '실현 매출')), 'localization mixed shipment and contract attribution'
    if c['company'] == '부스터스' and c.get('sourcePairAudit', {}).get('note', '').startswith('공식 브랜든 몰'):
        assert c['achievementSort'] == '2026-10-07' and c['date'] == '2026-10-15', 'sort by directly rechecked event'
        assert '106차 직접 접근 실패' in c['fact'], 'preserve prior source access limitation'
    if c['type'] == '전시회·상담회' and c['selectionStatus'] == 'pending':
        assert '공개 제외' in c['selectionReason'] and 'sourcePairAudit' not in c, 'exhibition pending audit provenance'
    if c['company'] in ('휴먼피아코스텍', '에니에스') and c.get('sourcePairAudit'):
        assert '40만 달러' in c['fact'] and '합계' in c['fact'], 'joint event amount must not be counted per company'
    if c['company'] == '파크시스템스' and c.get('sourcePairAudit', {}).get('note', '').startswith('110차'):
        assert c['achievementSort'] == '2026-09-30' and c['date'] == '2026-11-13', 'Park Systems performance period versus disclosure date'
        assert all(w in c['fact'] for w in ('1,183.43억원', '53.52억원', '순손실', '합산하지 않음')), 'overseas subsidiary revenue attribution'
    if c['company'] == '실리콘투' and c.get('sourcePairAudit', {}).get('note', '').startswith('110차'):
        assert c['achievementSort'] == '2026-06-30' and c['date'] == '2026-12-08', 'Silicon2 export period versus announcement date'
    if c['company'] == '맛나푸드':
        assert c['type'] == '현지 파트너 발굴' and c['replacedCompany'] == '로킷헬스케어', 'same type replacement'
        assert c['achievementSort'] == c['date'] == '2026-06-12' and all(w in c['fact'] for w in ('1,050박스', '4,300만원', '2019년', '실현 매출', '수금')), 'shipment versus first export and revenue'
    if c['type'] == '정부지원 활용' and c['selectionStatus'] == 'pending':
        assert '공개 제외' in c['selectionReason'] and 'sourcePairAudit' not in c, 'government support pending evidence'
    if c['company'] == '섬진강의 봄' and c.get('sourcePairAudit', {}).get('note', '').startswith('111차'):
        assert c['achievementSort'] == '2026-09-30' and '홍콩' in c['fact'], 'directly reopened first export versus prior shipment record'
    if c['company'] == '이노하스' and c.get('sourcePairAudit', {}).get('note', '').startswith('119차'):
        assert c['achievementSort'] == '2026-09-30' and c['date'] == '2026-12-17', 'Innohas export period versus award day'
        assert all(w in c['fact'] for w in ('1천만 달러', '약 두 배', '포상 구간', '정확액', '합산하지 않음')), 'award threshold versus exact revenue'
    if c['company'] == '섬진강의 봄' and c.get('sourcePairAudit', {}).get('note', '').startswith('119차'):
        assert c['achievementSort'] == '2026-09-30' and '유상 여부' in c['selectionReason'], 'promotional shipment does not move commercial milestone'
    if c['type'] == '디지털·서비스 수출' and c['selectionStatus'] == 'pending':
        assert '공개 제외' in c['selectionReason'] and 'sourcePairAudit' not in c, 'digital service pending evidence'
    if c['company'] == '우리엘소프트' and c.get('sourcePairAudit', {}).get('note', '').startswith('112차'):
        assert c['achievementSort'] == '2026-04-30' and '선정 기준에서 제외' in c['fact'], 'use reopened contract rather than inaccessible deployment claim'
    if c['company'] == '에이셉익스프레스':
        assert c['type'] == '디지털·서비스 수출' and c['replacedCompany'] == '미러로이드', 'same-type digital replacement'
        assert c['achievementSort'] == '2026-06-30' and c['date'] == '2026-12-10', 'contract month versus publication'
        assert all(w in c['fact'] for w in ('66,500달러', '11개 품목', '6개 무역 경로', '1년 플랫폼 라이선스', '실현 매출', '수금')), 'service contract scope and limits'
    if c['company'] == '금산인삼주' and c['selectionStatus'] == 'verified':
        assert c.get('sourcePairAudit') and c['achievementSort'] == '2025-11-21' and c['date'] == '2025-11-24', 'restored shipment evidence date'
        assert all(w in c['fact'] for w in ('10만 달러', '60만 달러', '합산하지 않음', '수금')), 'shipment versus total contract attribution'
    if c['company'] == '모전기공' and c['selectionStatus'] == 'verified':
        assert c.get('sourcePairAudit') and c['achievementSort'] == '2025-04-30' and c['date'] == '2025-05-02', 'restored Mojeon contract period versus publication'
        assert all(w in c['fact'] for w in ('연간 200만 달러', '선적', '실현 매출', '수금')), 'Mojeon contract must not imply realized revenue'
    if c['company'] == '동국씨엠' and c['selectionStatus'] == 'verified':
        assert c['type'] == '제품 현지화' and c['replacedCompany'] == '비나우(퓌)', 'same-type adaptation replacement'
        assert c['achievementSort'] == '2026-06-30' and c['date'] == '2026-12-04', 'period versus award date'
        assert '중견기업 해당' in c['profile'] and all(w in c['fact'] for w in ('8억6209만 달러', '미국', '브라질', '귀속하지 않으며', '수금')), 'aggregate export versus local sales and contract'
    if c['company'] == '더파운더즈(아누아)' and c['selectionStatus'] == 'verified':
        assert c['type'] == '글로벌 전자상거래' and c['replacedCompany'] == '수이스포츠(수이골프)', 'same type ecommerce replacement'
        assert c['achievementSort'] == '2026-11-30' and c['date'] == '2026-12-10', 'campaign period versus publication'
        assert all(w in c['fact'] for w in ('+147%', '+148%', '+358%', '+186%', '+139%', '절대 매출액', '통관 수출액', '수금')), 'country campaign metrics versus export proceeds'
        assert all(w in c['profile'] for w in ('중견기업', '중소기업', '법정 확인서')), 'company size evidence limits'
    if c['company'] == '멜라카' and c['selectionStatus'] == 'verified':
        assert c['type'] == '전시회·상담회' and c['replacedCompany'] == '바이오바이오', 'same-type exhibition replacement'
        assert c['achievementSort'] == c['date'] == '2026-12-14' and '상한일' in c['achievementDate'], 'contract date uncertainty'
        assert all(w in c['fact'] for w in ('125만 달러', '연 100만 달러', '합산하지 않음', 'MOU', '실현 매출', '수금')), 'separate cumulative service contracts from MOU and revenue'
        assert c.get('sourcePairAudit') and '중소기업' in c['profile'], 'legal entity and paired evidence'
    if c['company'] == '랩오투원' and c['selectionStatus'] == 'pending':
        assert '공개 제외' in c['selectionReason'] and '국내 조선사' in c['selectionReason'] and '싱가포르 법인' in c['selectionReason'], 'LAB021 export attribution hold'
        assert any('new.abb.com/news/detail/122553/' in x['url'] for x in c['sourceLinks']), 'LAB021 counterparty primary evidence'
    if c['company'] == '랩오투원' and c['selectionStatus'] == 'verified':
        assert c['type'] == '전시회·상담회' and c['replacedCompany'] == '제이앤코슈', 'same-type LAB021 replacement'
        assert c['achievementSort'] == '2025-01-07' and c['date'] == '2025-01-09', 'CES contract date versus publication'
        assert all(w in c['fact'] for w in ('120,000달러', '65,000달러', '320,000달러', '합산하지 않음', '공급지역', '실현 매출', '수금')), 'supply versus partnership versus expected exports'
        assert c.get('sourcePairAudit') and any('btp.or.kr' in x['url'] for x in c['sourceLinks']), 'LAB021 official agency evidence'
    if c['company'] == '미진화장품' and c['selectionStatus'] == 'verified' and c.get('sourcePairAudit', {}).get('note', '').startswith('118차'):
        assert c['type'] == '전시회·상담회' and c['country'] == '러시아', 'Mijin verified market'
        assert c['achievementSort'] == '2025-10-18' and c['date'] == '2025-10-19', 'Mijin event period versus publication'
        assert all(w in c['fact'] for w in ('51,000달러', '마스코홀릭', '15만 달러', '2026-07-07', '선정 성과에서 제외', '실현 매출', '수금')), 'Mijin source fallback and contract attribution'
    if c['company'] == '제이앤코슈' and c['selectionStatus'] == 'verified':
        assert c['type'] == '전시회·상담회' and c['replacedCompany'] == '랩오투원', 'same-type J&Coceu restoration'
        assert c['achievementSort'] == '2026-07-03' and c['date'] == '2026-07-07', 'InterCHARM event end versus source date'
        assert c.get('sourcePairAudit') and all(w in c['fact'] for w in ('25,000달러', '32,000달러', '57,000달러', '실현 매출', '수금')), 'individual contracts and fulfillment limits'
    if c['company'] == '미진화장품' and c.get('sourcePairAudit', {}).get('note', '').startswith('125차'):
        assert c['achievementSort'] == '2026-07-03' and c['date'] == '2026-07-07', 'Mijin recovered latest contract date'
        assert all(w in c['fact'] for w in ('200만 달러', '개발비', '순수 수출액', '51,000달러', '합산하지 않음')), 'development plus supply versus realized export'
    if c['company'] == '허니스트' and c['selectionStatus'] == 'verified':
        assert c['type'] == '정부지원 활용' and c['replacedCompany'] == '담꽃', 'same-type government support replacement'
        assert c['achievementSort'] == '2025-12-31' and c['date'] == '2026-12-17', 'annual export period versus publication'
        assert all(w in c['fact'] for w in ('368만 달러', '30만 달러', '52만 달러', '선정 성과에서 제외', '합산하지 않음', '국가별 수출액', '수금')), 'annual exports versus contracts and attribution'
    if c['company'] == '신지모루' and c['selectionStatus'] == 'verified':
        assert c['type'] == '글로벌 전자상거래' and c['replacedCompany'] == '트루쿡', 'same-type platform replacement'
        assert c['achievementSort'] == '2026-10-31' and c['date'] == '2026-11-11', 'platform period versus publication'
        assert all(w in c['fact'] for w in ('2.8배', '거래액', '법인 순매출', '통관 수출액', '수금', '미공개')), 'GMV attribution'
    assert bool(c.get('sourcePairAudit')) == (c['selectionStatus'] == 'verified'), f"source-pair and publication status mismatch: {c['company']}"
    if 'sourcePairAudit' in c:
        a = c['sourcePairAudit']
        assert a['website'] == c['website'] and a['source'] == c['url'], f"source-pair audit URL mismatch: {c['company']}"
        assert re.fullmatch(r'\d{4}-\d{2}-\d{2}', a['checkedAt']) and a['note'].strip(), f"invalid source-pair audit: {c['company']}"
    if c['selectionStatus'] == 'verified':
        assert c.get('websiteStatus') == '공식 사이트 확인' and c.get('sourceStatus') == '공개 원문 확인', c['company']
        assert all(c.get(k) for k in ('website', 'url', 'date', 'achievementDate', 'achievementSort', 'research', 'outcomeKind')), c['company']
        assert all(str(c[k]).startswith(('https://', 'http://')) for k in ('website', 'url')), f"invalid primary evidence URL: {c['company']}"
        assert re.fullmatch(r'202[456]-\d{2}-\d{2}', c['achievementSort']), c['company']
        # Never confuse the report publication date with the achievement period.
        assert datetime.date.fromisoformat(c['achievementSort']) <= datetime.date.fromisoformat(c['checkedAt']), f"achievement after verification: {c['company']}"
        required = ('profile', 'goal', 'process', 'fact', 'successFactors', 'reviewStatus',
                    'selectionReason', 'agent', 'human', 'output', 'sourceLinks')
        assert re.fullmatch(r'\d{4}-\d{2}-\d{2}', c['checkedAt']), f"invalid verification date: {c['company']}"
        assert all(c.get(k) for k in required), f"missing verified evidence: {c['company']}"
        # Structural safeguard: a verified outcome must name a commercial outcome, not only certification or a plan.
        assert re.search(r'계약|발주|선적|출하|공급|매출|수출액|판매량|판매·|수출실적|수출 재개|실제 수출|주문', c['outcomeKind']), f"missing commercial outcome label: {c['company']}"
        if '정확한 체결일 미공개' in c['achievementDate'] and '현재 계약' in c['achievementDate']:
            assert '상한일' in c['reviewStatus'] and '미공개' in c['fact'], f"missing contract date uncertainty: {c['company']}"
            assert datetime.date.fromisoformat(c['achievementSort']) <= datetime.date.fromisoformat(c['date']), f"contract confirmation after source: {c['company']}"
        if c['outcomeKind'] == '첫 간접 수출 및 후속 직접 수출계약·수출실적':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('간접 수출', '직접 수출', '전체 수출실적', '국가별 수출액', '수금', 'MOU')), f"missing indirect/direct export distinction: {c['company']}"
            assert all(w in c['reviewStatus'] for w in ('기간 종료일', '정확한 거래일 아님', '포상일', '자체 통관 수출액')), f"missing first-export award attribution: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"first export after award publication: {c['company']}"
            if c['company'] == '유니유니':
                assert all(w in c['fact'] for w in ('180대', '200대', '동일 계약 여부', '합산하지 않으며', '보조 자료')), 'distinguish secondary quantity reports'
                assert '정렬일은 유지' in c['reviewStatus'], 'retain first milestone pending dated primary evidence'
        if c['outcomeKind'] == '첫 유료 서비스 수출 및 후속 구독 매출':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('유료 컨설팅', '본계약', '반복 매출', '입금', '독립 회계', 'LOI·MOU')), f"missing paid service export evidence: {c['company']}"
            assert all(w in c['reviewStatus'] for w in ('기간 종료일', '정확한 거래일 아님', '독립 회계')), f"missing service export date or evidence limits: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"service export period after publication: {c['company']}"
        if c['outcomeKind'] == '첫 해외 샘플링 규모 수출 및 계약':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 해외 수출', '샘플링 규모', '무상 샘플', '실현 매출', '수금', '추가 발주')), f"missing first sample export attribution: {c['company']}"
            assert all(w in c['reviewStatus'] for w in ('본문 작성일', '게시판 등록', '상한일', '독립 증빙')), f"missing first sample export date or evidence limits: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"first sample export confirmation after publication: {c['company']}"
        if c['outcomeKind'] == '법인 최초 상업 수출매출':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('수출매출 없음', '임상연구용', '국가별 금액', '통관 수출액', '수금', '미공개')), f"missing first commercial revenue evidence limits: {c['company']}"
            assert '기간 종료일' in c['reviewStatus'] and '실제 첫 거래일이 아님' in c['reviewStatus'], f"missing first revenue period provenance: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"first revenue period after disclosure: {c['company']}"
        if c['outcomeKind'] == '첫 해외 산업 AI 공급 계약 체결':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 해외 공급계약', '계약일이 아님', '유상 도입', '실현 매출', '수금')), f"missing industrial AI export stage: {c['company']}"
            assert all(w in c['reviewStatus'] for w in ('상한일', '기업 원문 게시일 미공개', '독립')), f"missing source-date provenance: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"achievement confirmation after dated source: {c['company']}"
        if c['outcomeKind'] == '첫 해외 라이선스 공급 계약 체결':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 해외 라이선스', '첫 해외 고객', '유상 도입', '실현 매출', '수금')), f"missing first license contract distinction: {c['company']}"
            assert '상한일' in c['reviewStatus'] and '독립' in c['reviewStatus'], f"missing license contract evidence limits: {c['company']}"
            assert datetime.date.fromisoformat(c['achievementSort']) <= datetime.date.fromisoformat(c['date']), f"license confirmation after publication: {c['company']}"
        if c['outcomeKind'] == '첫 해외 기술 수출 계약 체결':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 해외 기술 수출', '확정 계약액', '선적', '유상 도입', '실현 매출', '수금', '미확인')), f"missing technology export contract stage: {c['company']}"
            assert '독립' in c['reviewStatus'], f"missing first technology export evidence limits: {c['company']}"
        if c['outcomeKind'] == '법인 첫 해외 공급계약 체결':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 해외 수출', '공급계약', '선적', '실현 매출', '수금', '미공개')), f"missing first supply contract stage: {c['company']}"
            assert '상한일' in c['reviewStatus'] and '독립' in c['reviewStatus'], f"missing first supply contract evidence limits: {c['company']}"
        if c['outcomeKind'] == '첫 수출 계약 및 후속 독일 실제 수출':
            assert c['type'] == '첫 수출 성공' and all(w in c['fact'] for w in ('첫 계약과 실제 수출 완료는 별도 단계', '최초 계약의 개별 국가', '미공개', '수금')), f"missing first-contract and shipment distinction: {c['company']}"
        if c['outcomeKind'] == '해외 전시회 현장 판매·준비 물량 완판':
            assert c['type'] == '전시회·상담회' and all(w in c['fact'] for w in ('판매 수량', '통관 수출액', '수금', 'MOU', '미공개')), f"missing exhibition sale attribution: {c['company']}"
            assert all(w in c['reviewStatus'] for w in ('기간 종료일', '독립', '게시판 등록일')), f"missing exhibition sale provenance: {c['company']}"
        if c['company'] == '에이치티테크':
            assert c['achievementSort'] == '2025-09-25' and '개별 체결일 미공개' in c['achievementDate'], 'HT TECH: confirmed event period, not year end'
            assert all(w in c['fact'] for w in ('20만 달러', '선적', '실현 매출', '수금')), 'HT TECH: contract stages'
        if c['company'] == '지수씨':
            assert all(w in c['fact'] for w in ('에이치티테크', '20만 달러', '지수씨 성과에 미산입')), 'ZISUC: exclude other company amount'
        if c['company'] == '아트박스':
            assert c['type'] == '해외 거점 구축' and c['achievementSort'] == c['date'] == '2026-09-16', 'ARTBOX: use dated contract, not store opening or republication'
            assert all(w in c['fact'] for w in ('300만 달러', '11-02', '중복 산입하지 않음', '선적', '실현 매출', '수금')), 'ARTBOX: separate follow-up and commercial stages'
        if c['outcomeKind'] == '해외 반복 발주 및 선행 계약 납품 완료':
            assert c['type'] == '글로벌 B2B 영업' and all(w in c['fact'] for w in ('납품 완료', '입금 예정', '실제 수금', '후속 계약 납품', '합산하지 않음', '수요 신호')), f"missing delivery/reorder evidence: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"reorder date after source: {c['company']}"
        if c['outcomeKind'] == '반복 해외 B2B 공급계약 체결':
            assert c['type'] == '글로벌 B2B 영업' and all(w in c['fact'] for w in ('중복 합산하지 않음', '최종 사용자는 미공개', '선적', '실현 매출', '수금')), f"missing repeated contract attribution: {c['company']}"
            assert c['achievementSort'] <= c['date'], f"contract date after disclosure: {c['company']}"
        if c['outcomeKind'] == '해외 플랫폼 상품별 매출 순위':
            assert all(w in c['fact'] for w in ('상품별 매출 순위', '법인 전체 매출', '통관 수출액', '수금', '법인 귀속 불명')), f"missing platform attribution: {c['company']}"
            assert '기간 종료일' in c['reviewStatus'], f"missing monthly rank period: {c['company']}"
        if c['outcomeKind'] == '해외 플랫폼 현지화 상품 판매·매출 순위':
            assert c['type'] == '제품 현지화' and all(w in c['fact'] for w in ('집계 기간 미공개', '통관 수출액', '수금', '사양 변경은 미확인')), f"missing localization rank scope: {c['company']}"
            assert '근사값' in c['reviewStatus'], f"missing ranking date limits: {c['company']}"
        if c['outcomeKind'] == '해외 플랫폼 실제 판매량 증가(행사 중간 집계)':
            assert c['type'] == '글로벌 전자상거래' and all(w in c['fact'] for w in ('중간 집계', '절대 판매량', '통관 수출액', '수금', '미공개')), f"missing interim sales volume attribution: {c['company']}"
            assert '상한일' in c['achievementDate'] and '상대 게시' in c['date'] and '추정 게시일' in c['reviewStatus'], f"missing source date uncertainty: {c['company']}"
        if c['outcomeKind'] == '해외 플랫폼 행사 매출 증가':
            assert c['type'] == '글로벌 전자상거래' and all(w in c['fact'] for w in ('행사 매출 증가율', '전체 수출실적', '포상일', '국가별 수출액', '통관 수출액', '수금', '합산하지 않음')), f"missing campaign and export aggregate attribution: {c['company']}"
            assert '기간 종료일' in c['achievementDate'] and c['achievementSort'] <= c['date'], f"missing campaign period: {c['company']}"
        if c['outcomeKind'] == '해외 플랫폼 판매매출 성장(후속 순위·인기 지표 별도)':
            assert all(w in c['fact'] for w in ('순위 산정 지표 미공개', '통관 수출액', '수금')), f"missing later platform metric limitations: {c['company']}"
            assert datetime.date.fromisoformat(c['achievementSort']) <= datetime.date.fromisoformat(c['date'][:10]), f"later platform metrics cannot replace verified revenue period: {c['company']}"
        if '전시회 후 미국 실제 수출 개시' == c['outcomeKind']:
            assert all(w in c['fact'] for w in ('법인 최초 수출이 아님', '수금', '미공개')), f"missing first-destination export attribution: {c['company']}"
        if '전시회 후' in c['outcomeKind'] and '출고' in c['outcomeKind']:
            assert all(w in c['fact'] for w in ('전체 판매량', '수출량', '수금')), f"missing exhibition shipment attribution: {c['company']}"
        if '독점 총판 공급 계약' in c['outcomeKind']:
            assert all(w in c['fact'] for w in ('총판 계약액', '개별 발주', '실현 매출', '수금')), f"missing distribution contract attribution: {c['company']}"
        if '수출탑 집계' in c['outcomeKind']:
            assert all(w in c['fact'] for w in ('포상일', '전체 수출액', '국가별 수출액')), f"missing export award period or attribution: {c['company']}"
        # Overseas hub outcomes may report regional revenue or a restart without values; in both cases require explicit attribution and collection limits.
        if '현지화 제품 실현 매출' == c['outcomeKind']:
            assert all(w in c['fact'] for w in ('법인 전체 수출액', '국가별 통관 수출액', '수금', '미공개')), f"missing localized product revenue attribution: {c['company']}"
        if '해외 거점 운영' in c['outcomeKind']:
            assert all(w in c['fact'] for w in ('지역 매출', '국가별 수출액', '수금', '미공개')), f"missing overseas hub revenue attribution: {c['company']}"
        if '해외 거점 운영 및 현지 법인 실현 매출' == c['outcomeKind']:
            assert all(w in c['fact'] for w in ('내부거래 제거 전', '통관 수출액', '인수통합 비용', '순손실')), f"missing direct-hub attribution or profitability limits: {c['company']}"
        if 'PO' in c['outcomeKind']:
            assert '발주' in c['outcomeKind'] and all(w in c['fact'] for w in ('선적', '수금')), f"missing PO stage attribution: {c['company']}"
        if '주문수 기준 카테고리' in c['outcomeKind']:
            assert all(w in c['fact'] for w in ('한국 셀러', '통관 수출액', '수금')), f"missing order ranking scope: {c['company']}"
        if '해외 플랫폼' in c['outcomeKind'] and ('순위' in c['outcomeKind'] or '인기 상품' in c['outcomeKind']):
            assert all(w in c['fact'] for w in ('통관 수출액', '수금', '미공개')), f"missing platform metric attribution: {c['company']}"
        if '공동 수출계약' in c['outcomeKind']:
            assert all(word in c['fact'] for word in ('전체 계약액', '개별 기업 실적', '선적', '실현 매출', '수금')), f"missing joint export contract attribution: {c['company']}"
        if '컨소시엄' in c['outcomeKind']:
            assert all(word in c['fact'] for word in ('전체', '개별')), f"missing consortium amount attribution: {c['company']}"
        assert re.search(r'202[456]-\d{2}-\d{2}', c['date']), f"missing dated source: {c['company']}"
        assert str(c['research'].get('url', '')).startswith('https://doi.org/'), c['company']
        assert all(c['research'].get(k) for k in ('title', 'authors', 'year', 'scope')), f"incomplete research attribution: {c['company']}"
        assert c['country'] not in ('미확인', '목표국'), f"unverified destination: {c['company']}"
        assert all(c.get(k) for k in ('country', 'industry', 'product')), f"incomplete market profile: {c['company']}"
        assert all(s.get('label') and str(s.get('url', '')).startswith(('https://', 'http://'))
                   for s in c['sourceLinks']), c['company']
        assert len({s['url'] for s in c['sourceLinks']}) == len(c['sourceLinks']), f"duplicate supplemental source: {c['company']}"
    t = P['types'][c['type']]
    ctx = {'product': c['product'], 'country': c['country'] if c['country'] not in ('미확인', '다국가') else '목표국',
           'industry': c['industry'], 'agent': c['agent'],
           **{k: t[k] for k in ('gtm', 'buyer', 'sales', 'voucher')}}
    fill = lambda s: re.sub(r'\{(\w+)\}', lambda m: ctx[m.group(1)], s)
    fill2 = lambda s: fill(fill(s))
    pr = c.get('process') or ''
    c['steps'] = [x.strip() for x in re.split(r'→|;' if '→' in pr else r'→|;|, ', pr) if x.strip()]
    c['plan'] = [{'id': k, 'no': a['no'], 'name': a['name'] + ' Agent', 'task': fill2(a['t']), 'output': AG[k]['output']}
                 for k, a in P['agents'].items()]
    c['decide'] = [c['human']] + [h for h in t['human'] if h != c['human']]
    assert {a['id'] for a in c['plan']} == set(AG) and len(c['plan']) == 7, c['company']
    assert all(a.get('task') and a.get('output') for a in c['plan']), f"incomplete agent deliverable: {c['company']}"
    if c['selectionStatus'] == 'verified':
        assert c['steps'] and all(x.strip() for x in c['steps']), f"missing process steps: {c['company']}"
        assert c['decide'] and all(x.strip() for x in c['decide']), f"missing management decisions: {c['company']}"
    cases.append(c)

cases.sort(key=lambda c: c.get('achievementSort', ''), reverse=True)
assert len(cases) == D.get('target', 100) == 100
# A legal entity may be entered with different whitespace/punctuation or legal suffixes.
# Keep the original display name, but reject normalized collisions across ALL slots.
def company_key(name):
    name = unicodedata.normalize('NFKC', name).casefold()
    name = re.sub(r'주식회사|농업회사법인|유한회사|\(주\)|\(유\)', '', name)
    return ''.join(ch for ch in name if not ch.isspace() and not unicodedata.category(ch).startswith('P'))

seen = {}
for c in cases:
    key = company_key(c['company'])
    assert key and key not in seen, f"duplicate company: {c['company']} / {seen.get(key)}"
    seen[key] = c['company']
assert len(seen) == 100
# FIRST is a legal-entity milestone, not a new product or destination milestone.
assert all(c.get('selectionReason') for c in cases if c['type'] == '첫 수출 성공' and c['selectionStatus'] == 'verified'), 'FIRST requires an explicit evidence rationale'
assert len(P['types']) == 10 and {c['type'] for c in cases} == set(P['types']), 'export type set mismatch'
assert all(sum(c['type'] == name for c in cases) == 10 for name in P['types'])

types = []
for name, t in P['types'].items():
    types.append({'name': name, 'count': sum(c['type'] == name for c in cases),
                  **{k: v for k, v in t.items() if k not in ('gtm', 'buyer', 'sales', 'voucher')},
                  'agentFocus': {k: t[k] for k in ('gtm', 'buyer', 'sales', 'voucher')}})

out = {'updated': D.get('updated', '2026-12-12'), 'target': D.get('target', 100), 'head': P['head'],
       'types': types, 'cases': cases}
CP.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')

# index.html: 정적 사례 마크업을 JS 렌더 컨테이너로 교체
ip = R / 'signal/index.html'
h = ip.read_text()
i = h.find('<section id="export-success"')
e = h.find('</section>', i) + len('</section>')
assert i > 0 and e > i
sec = ('<section id="export-success" class="section es-sec"><div class="wrap">'
       '<div data-es="app" aria-live="polite"><p class="es-loading">수출 성공사례를 불러오는 중…</p></div>'
       '</div></section>')
h = h[:i] + sec + h[e:]
css = f'<link rel="stylesheet" href="assets/signal-export.css?v={V}">'
js = f'<script src="assets/signal-export.js?v={V}" defer></script>'
css_re = r'<link rel="stylesheet" href="assets/signal-export\.css\?v=[^"]*">'
js_re = r'<script src="assets/signal-export\.js\?v=[^"]*" defer></script>'
h = re.sub(css_re, css, h) if re.search(css_re, h) else h.replace('</head>', css + '</head>', 1)
h = re.sub(js_re, js, h) if re.search(js_re, h) else h.replace('</body>', js + '</body>', 1)
ip.write_text(h)
print('cases', len(cases), 'types', len(types))
