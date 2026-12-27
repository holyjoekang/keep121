# KeepExpert 개인 Daily Brief

매일 06:30 KST에 실행하여 검증 및 발행까지 수행한다. 수동 실행 시 실제 실행 시점까지 취재하고 asOf에 실제 기준 시각을 기록한다. 15명 전원을 매일 조사하되 실제 신규 동향이 확인되고 개인별 검증을 통과한 프로필만 발행한다. 변경이 없거나 검증에 실패한 프로필은 이전 정상판과 실제 발행일을 유지한다. 각 개인의 디지털 프로필에서 Executive Summary 두 문장과 개인 상세판을 제공한다. KeepExpert 하단과 /expert/brief/는 서비스와 편집 방식을 소개한다.

## 편집 기준

- 먼저 demos/profiles.json의 고정 profileId, 이름, 대표 활동과 다음 목표를 읽는다. 경로 slug는 템플릿 분류이며 사람의 신원이 아니다. 소식이 구체적 활동이나 프로젝트 결정에 어떤 영향을 주는지 설명할 수 있어야 채택한다.
- 실제 인물인 조부연·송명주·Harry (BS) KANG는 각자의 공개 홈페이지와 활동 기록을 사용해 별도 편집한다. 가상 인물의 이력과 혼합하지 않는다. 공개 프로필로 확인할 수 없는 개인 사정이나 실제 의사결정을 추정하지 않는다.
- 전날 06시 30분부터 당일 06시 30분까지 공개된 원문을 우선한다. 배경 자료는 날짜를 표시한다. 사실, 해석, 확인할 점과 제안 행동을 구분한다. 홈페이지 요약은 변화와 오늘의 행동 각 한 문장, 두 문장 합계 150자 이내(영문도 150 characters)다.
- 상세 정규판은 인물별 10분 목표(한국어 약 2,500~3,500자, 영어 약 1,500~2,000단어), 원문 5건 이상, 6개 섹션(요약·변화·분석·기회와 위험·실행·관찰)을 사용한다. 10개 동향과 6개 섹션 전체의 독서 분량을 기준으로 중복을 줄이며, 요약 1분·변화 3분·분석 2분·기회와 위험 2분·실행 1분·관찰 1분을 목표로 한다. 새 발행본은 targetMinutes=10으로 기록하며 과거 발행본은 변경하지 않는다. 짧은 판에는 preview를 표시한다. 개인별 status=preview는 전체 정규판을 변경하지 않고 해당 인물에게만 적용한다. Harry (BS) KANG은 language=en으로 전담 편집하고 영문 UI·제목·본문·출처·행동 문장을 사용한다. 이력은 요청자 제공, 직무는 기관 공개 사업 기반 해석, 관심사·사진은 가상 시안으로 구분한다.

## 데이터와 발행

schemaVersion 2. latest.json 및 archive/YYYY-MM-DD.json은 같은 판의 동일한 문서다. 기존 date, asOf, edition, status, targetMinutes, note, sources는 유지한다. profiles에는 12개 시연 인물, showcases에는 별도 조부연·송명주·Harry (BS) KANG를 둔다. 각 항목의 필수 키는 slug, profileId, name, role, anchor(프로필에 실제 있는 활동명), anchorHref(그 활동의 로컬 앵커), headline, summary {signal, action}, sourceIds, sections [{title, body} × 6]이다. 보관판에서도 인물 ID·이름·경로가 맞아야 표시한다. 다른 사람 또는 직군 원고를 대체 노출하지 않는다.

브라우저는 개인 카드와 상세판 모두 해당 프로필의 실제 발행본을 읽는다. 새 롤링 발행본에는 rolling=true, 각 프로필에 issueDate, asOf, targetMinutes, status를 명시한다. 최신 스냅샷에는 15명 전원을 유지하고 변경 없는 개인 원고를 그대로 복사한다. 기존 sources 키와 자료를 보존하고 신규 출처 키는 충돌 없이 추가한다. 개인별 issueDate의 trends 파일을 참조한다. 과거 판에는 issueDate가 없으면 스냅샷의 date를 사용한다. 구형 ?profile= 링크는 고정된 개인 경로로 이동하며 날짜를 보존한다. 오늘 날짜의 아카이브와 latest.json을 단일 커밋에 발행한다. python scripts/qa_personal_briefs.py 및 공통 UI QA를 실행한다. 개인 검증 실패 시 해당 개인의 직전 정상판을 유지한다. 공통 회귀검사 실패 시 병합하지 않는다.

## 전문가별 롤링 10건 편집

`editors.json`의 15개 profileId마다 별도 작업을 시작한다. 담당자는 배정된 인물의 홈페이지와 대표 활동, beat, priority, sources, editorialQuestion을 읽는다. 시연 12명과 제작 시안 3명의 원고를 서로 바꾸지 않는다. 직전 발행본에서 그대로 가져온 사실에는 새로 확인한 변화가 있는지 검토한다.

1. 편집장은 전날 06:30부터 오늘 06:30 KST까지를 취재 범위로 정한다. 15개 작업은 사용 가능한 슬롯만큼 동시에 시작하고, 독립 실행 수단이 없으면 직접 편집한다. 원문 URL·발행일·확인한 사실은 공유해도 선별, 순서, 적용 문장은 인물별로 편집한다.
2. 각 담당자는 직전 개인 목록과 비교해 실질적 신규·변경 동향을 선별한다. 신규·변경 N건(최대 10)을 위에 배치하고, 기존 동향 중 최근 10-N건을 유지한다. 목록은 항상 정확히 10건이며 가장 오래된 항목부터 제외한다. 동일 사건의 실질 후속 변화는 기존 항목을 갱신하고 중복시키지 않는다. 신규 항목이 없으면 개인판을 갱신하지 않는다. 업데이트 날짜 내림차순, 같은 날짜는 중요도순으로 정렬한다. 원문을 열고 발행·갱신일, 수치, 실제 사건과 계획을 대조한다. 당일 공개가 부족하면 날짜를 명시한 관련 배경 자료를 포함한다. 같은 자료의 재전재, 단일 정책의 인위적인 분할, 제목만 바꾼 중복을 제거한다.
3. 담당자 출력은 `brief/trends/YYYY-MM-DD/<profileId>.json` 한 건이다. 형식은 `{schemaVersion:1,date,profileId,slug,name,trends:[{title,fact,implication,sourceTitle,url,date,updatedAt}]}`이다. fact는 확인한 변화, implication은 해당 인물의 판단 또는 행동, 항목의 date는 원문 발행·실질 갱신일, updatedAt은 KeepExpert에 실제 추가 또는 실질 갱신한 KST 날짜(YYYY-MM-DD)다. 유지 항목의 updatedAt은 그대로 보존하며 첫 목록(2026-12-07)의 기존 항목은 확인 가능한 최초 공개일인 2026-12-07을 사용한다. 확인되지 않는 날짜를 당일 날짜로 대체하지 않는다. 10개 모두 검증된 HTTPS 원문에 직접 연결한다. 전담자는 개인 원고와 두 문장 요약도 함께 편집장에게 반환한다.
4. 편집장은 갱신된 개인 원고만 교체한 latest.json 및 동일한 날짜 아카이브와 변경 개인의 동향 파일만 한 PR에 담는다. 신규 스냅샷에는 변경된 프로필 목록 updatedProfiles를 기록한다. 날짜·신원·10건·updatedAt 내림차순·유지 날짜 보존·출처·중복과 브라우저 QA 통과 후 발행한다. 검증 실패 또는 신규 동향이 없는 개인은 이전 issueDate를 유지한다. 전체가 미변경이면 콘텐츠 커밋 없이 종료한다.
5. 홈페이지는 ‘이름님을 위한 Daily Brief’와 두 문장 요약을 먼저 표시한다. 접힌 목록에서 제목을 누르면 동일 인물·동일 날짜 상세판의 그 번호로 이동한다. 상세판에서는 10건의 사실, 프로필에 주는 의미, 출처 날짜와 각 뉴스의 KeepExpert 업데이트 날짜를 별도로 읽는다. 이전 날짜의 목록은 해당 날짜의 파일에서 조회한다.

## Harry (BS) KANG 다국어
기본 영문 원고를 유지한다. 한·중문은 동일 영문 원고의 번역으로 별도 편집한다. latest/archive의 Harry 항목에는 translations.ko 및 translations.zh 각각 {role,anchor,headline,summary:{signal,action},sections:[{title,body}×6]}를 둔다. 해당 인물 trends 파일에는 translations.ko 및 translations.zh 각각 10개 {title,fact,implication,sourceTitle} 배열을 원래 동향과 같은 순서로 둔다. URL과 날짜는 영문 원본을 공유한다. 이름은 Harry (BS) KANG, profileId는 harry-kang, slug는 harry로 고정한다. 과거 미번역 원고는 영문임을 명시하고 표시한다.

## 프로필 언어 서비스
기본은 한국어 프로필이며 글로벌(다국어)은 선택형 부가서비스다. 글로벌 시안은 조부연 교수(ko 기본, en/zh 소개판, 상세 논문·활동·기존 브리프는 한국어 원본 연결) 및 Harry (BS) KANG(en 기본, ko/zh, 브리프도 3개 언어)만 등록한다. 나머지 13명은 한국어 기본형을 유지한다. 비용은 별도 상담이며 자동 결제를 제공하지 않는다.

Harry (BS) KANG의 수영 선수(중고등 시절), 베이스 기타 밴드 및 여러 공연(중고등 시절), 대학 연극 활동, 서울에서 외국인 방문객과 영어로 보드게임을 즐기는 활동은 요청자가 제공한 개인 활동 이력이다. 기존 가상 관심사와 구분하며 대회명·수상·공연명·동아리명은 추정하지 않는다.


## 다국어 상세판 회귀 확인
중문 상세판의 긴 영문 기술명·출처명과 날짜 메타데이터는 모바일 너비에서 줄바꿈되어야 한다. Harry의 현지화 UI 변경은 기존 390·768·1440px 전체 Keep family UI QA를 반드시 통과한 뒤 발행한다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-27 09:39 | KeepExpert: 2026-12-27 two rolling briefs with five new trends (#344) | archive/2026-12-27.json, latest.json, trends/2026-12-27/haneul-baek.json 외 1개 | [f811c6c2](https://github.com/holyjoekang/keep121/commit/f811c6c21a36a2ecdcaef9dff6c7e897f4b5621b) |
| 2026-12-26 09:51 | KeepExpert: 2026-12-26 two rolling briefs, verified prior checkpoints (#341) | archive/2026-12-26.json, latest.json, trends/2026-12-26/hajin-lee.json 외 1개 | [b57e1c05](https://github.com/holyjoekang/keep121/commit/b57e1c052420788fef0745f595fae19dd40b4105) |
| 2026-12-25 06:34 | #336 KeepExpert 2026-12-25 — six rolling briefs, current-date correction | archive/2026-12-25.json, latest.json, trends/2026-12-25/dahyun-jung.json 외 5개 | [74f3c540](https://github.com/holyjoekang/keep121/commit/74f3c54097fc60205d9e2ba3198d04c3e213e8df) |
| 2026-12-21 06:39 | #319 KeepExpert 2026-12-21 — five rolling briefs, accurate publication dates and counts | archive/2026-12-21.json, latest.json, trends/2026-12-21/boo-yun-cho.json 외 4개 | [130888c2](https://github.com/holyjoekang/keep121/commit/130888c25ad20ead51c628c3735d84df586d3ecd) |
| 2026-12-20 06:31 | #304 KeepExpert 2026-12-19 — Kang and Yoon rolling follow-up | archive/2026-12-19.json, latest.json, trends/2026-12-19/dohyun-kang.json 외 1개 | [d2624f51](https://github.com/holyjoekang/keep121/commit/d2624f5177946e0b837004314a5c53c4dd1aefd1) |
<!-- keep121-menu-log:end -->
