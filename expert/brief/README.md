# KeepExpert 개인 Daily Brief

매일 07:00 KST. 각 개인의 디지털 프로필에서 Executive Summary 두 문장과 개인 상세판을 제공한다. KeepExpert 하단과 /expert/brief/는 서비스와 편집 방식을 소개한다.

## 편집 기준

- 먼저 demos/profiles.json의 고정 profileId, 이름, 대표 활동과 다음 목표를 읽는다. 경로 slug는 템플릿 분류이며 사람의 신원이 아니다. 소식이 구체적 활동이나 프로젝트 결정에 어떤 영향을 주는지 설명할 수 있어야 채택한다.
- 실제 인물인 조부연·송명주는 각자의 공개 홈페이지와 활동 기록을 사용해 별도 편집한다. 가상 인물의 이력과 혼합하지 않는다. 공개 프로필로 확인할 수 없는 개인 사정이나 실제 의사결정을 추정하지 않는다.
- 전날 07시부터 당일 07시까지 공개된 원문을 우선한다. 배경 자료는 날짜를 표시한다. 사실, 해석, 확인할 점과 제안 행동을 구분한다. 홈페이지 요약은 변화와 오늘의 행동 각 한 문장, 두 문장 합계 150자 이내다.
- 상세 정규판은 인물별 19분 목표(4,500~6,500자), 원문 5건 이상, 6개 섹션(요약·변화·분석·기회와 위험·실행·관찰)을 사용한다. 짧은 판에는 preview를 표시한다.

## 데이터와 발행

schemaVersion 2. latest.json 및 archive/YYYY-MM-DD.json은 같은 판의 동일한 문서다. 기존 date, asOf, edition, status, targetMinutes, note, sources는 유지한다. profiles에는 12개 시연 인물, showcases에는 별도 조부연·송명주를 둔다. 각 항목의 필수 키는 slug, profileId, name, role, anchor(프로필에 실제 있는 활동명), anchorHref(그 활동의 로컬 앵커), headline, summary {signal, action}, sourceIds, sections [{title, body} × 6]이다. 보관판에서도 인물 ID·이름·경로가 맞아야 표시한다. 다른 사람 또는 직군 원고를 대체 노출하지 않는다.

브라우저는 개인 카드와 상세판 모두 같은 발행본을 읽는다. 구형 ?profile= 링크는 고정된 개인 경로로 이동하며 날짜를 보존한다. 오늘 날짜의 아카이브와 latest.json을 단일 커밋에 발행한다. python scripts/qa_personal_briefs.py 및 공통 UI QA를 실행한다. 검증 실패 시 직전 정상판을 유지한다.
