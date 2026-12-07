# KeepExpert 개인 Daily Brief

매일 07:00 KST. 각 개인의 디지털 프로필에서 Executive Summary 두 문장과 개인 상세판을 제공한다. KeepExpert 하단과 /expert/brief/는 서비스와 편집 방식을 소개한다.

## 편집 기준

- 먼저 demos/profiles.json의 고정 profileId, 이름, 대표 활동과 다음 목표를 읽는다. 경로 slug는 템플릿 분류이며 사람의 신원이 아니다. 소식이 구체적 활동이나 프로젝트 결정에 어떤 영향을 주는지 설명할 수 있어야 채택한다.
- 실제 인물인 조부연·송명주·Harry (BS) KANG는 각자의 공개 홈페이지와 활동 기록을 사용해 별도 편집한다. 가상 인물의 이력과 혼합하지 않는다. 공개 프로필로 확인할 수 없는 개인 사정이나 실제 의사결정을 추정하지 않는다.
- 전날 07시부터 당일 07시까지 공개된 원문을 우선한다. 배경 자료는 날짜를 표시한다. 사실, 해석, 확인할 점과 제안 행동을 구분한다. 홈페이지 요약은 변화와 오늘의 행동 각 한 문장, 두 문장 합계 150자 이내(영문도 150 characters)다.
- 상세 정규판은 인물별 10분 목표(한국어 약 2,500~3,500자, 영어 약 1,500~2,000단어), 원문 5건 이상, 6개 섹션(요약·변화·분석·기회와 위험·실행·관찰)을 사용한다. 10개 동향과 6개 섹션 전체의 독서 분량을 기준으로 중복을 줄이며, 요약 1분·변화 3분·분석 2분·기회와 위험 2분·실행 1분·관찰 1분을 목표로 한다. 새 발행본은 targetMinutes=10으로 기록하며 과거 발행본은 변경하지 않는다. 짧은 판에는 preview를 표시한다. 개인별 status=preview는 전체 정규판을 변경하지 않고 해당 인물에게만 적용한다. Harry (BS) KANG은 language=en으로 전담 편집하고 영문 UI·제목·본문·출처·행동 문장을 사용한다. 이력은 요청자 제공, 직무는 기관 공개 사업 기반 해석, 관심사·사진은 가상 시안으로 구분한다.

## 데이터와 발행

schemaVersion 2. latest.json 및 archive/YYYY-MM-DD.json은 같은 판의 동일한 문서다. 기존 date, asOf, edition, status, targetMinutes, note, sources는 유지한다. profiles에는 12개 시연 인물, showcases에는 별도 조부연·송명주·Harry (BS) KANG를 둔다. 각 항목의 필수 키는 slug, profileId, name, role, anchor(프로필에 실제 있는 활동명), anchorHref(그 활동의 로컬 앵커), headline, summary {signal, action}, sourceIds, sections [{title, body} × 6]이다. 보관판에서도 인물 ID·이름·경로가 맞아야 표시한다. 다른 사람 또는 직군 원고를 대체 노출하지 않는다.

브라우저는 개인 카드와 상세판 모두 같은 발행본을 읽는다. 구형 ?profile= 링크는 고정된 개인 경로로 이동하며 날짜를 보존한다. 오늘 날짜의 아카이브와 latest.json을 단일 커밋에 발행한다. python scripts/qa_personal_briefs.py 및 공통 UI QA를 실행한다. 검증 실패 시 직전 정상판을 유지한다.

## 매일 10건을 편집하는 전담 에이전트

`editors.json`의 15개 profileId마다 별도 작업을 시작한다. 담당자는 배정된 인물의 홈페이지와 대표 활동, beat, priority, sources, editorialQuestion을 읽는다. 시연 12명과 제작 시안 3명의 원고를 서로 바꾸지 않는다. 직전 발행본에서 그대로 가져온 사실에는 새로 확인한 변화가 있는지 검토한다.

1. 편집장은 전날 07:00부터 오늘 07:00 KST까지를 취재 범위로 정한다. 15개 작업은 사용 가능한 슬롯만큼 동시에 시작하고, 먼저 끝나는 대로 다음 인물을 배정한다. 원문 URL·발행일·확인한 사실은 공유해도 선별, 순서, 적용 문장은 인물별로 편집한다.
2. 각 담당자는 서로 다른 변화 10건을 중요도순으로 정리한다. 원문을 열고 발행·갱신일, 수치, 실제 사건과 계획을 대조한다. 당일 공개가 부족하면 날짜를 명시한 관련 배경 자료를 포함한다. 같은 자료의 재전재, 단일 정책의 인위적인 분할, 제목만 바꾼 중복을 제거한다.
3. 담당자 출력은 `brief/trends/YYYY-MM-DD/<profileId>.json` 한 건이다. 형식은 `{schemaVersion:1,date,profileId,slug,name,trends:[{title,fact,implication,sourceTitle,url,date}]}`이다. fact는 확인한 변화, implication은 해당 인물의 판단 또는 행동, 항목의 date는 원문 발행·실질 갱신일이다. 10개 모두 검증된 HTTPS 원문에 직접 연결한다. 전담자는 개인 원고와 두 문장 요약도 함께 편집장에게 반환한다.
4. 편집장은 15개 결과를 모아 당일의 latest.json, 동일한 날짜 아카이브, 동향 파일 15개를 한 PR에 담는다. 날짜·신원·10건·출처·중복과 브라우저 QA 통과 후 한 번만 발행한다. 검증이 안 된 자리는 추가 취재한다.
5. 홈페이지는 ‘이름님을 위한 Daily Brief’와 두 문장 요약을 먼저 표시한다. 접힌 목록에서 제목을 누르면 동일 인물·동일 날짜 상세판의 그 번호로 이동한다. 상세판에서는 10건의 사실, 프로필에 주는 의미, 출처와 날짜를 읽는다. 이전 날짜의 목록은 해당 날짜의 파일에서 조회한다.

## Harry (BS) KANG 다국어
기본 영문 원고를 유지한다. 한·중문은 동일 영문 원고의 번역으로 별도 편집한다. latest/archive의 Harry 항목에는 translations.ko 및 translations.zh 각각 {role,anchor,headline,summary:{signal,action},sections:[{title,body}×6]}를 둔다. 해당 인물 trends 파일에는 translations.ko 및 translations.zh 각각 10개 {title,fact,implication,sourceTitle} 배열을 원래 동향과 같은 순서로 둔다. URL과 날짜는 영문 원본을 공유한다. 이름은 Harry (BS) KANG, profileId는 harry-kang, slug는 harry로 고정한다. 과거 미번역 원고는 영문임을 명시하고 표시한다.

## 프로필 언어 서비스
기본은 한국어 프로필이며 글로벌(다국어)은 선택형 부가서비스다. 글로벌 시안은 조부연 교수(ko 기본, en/zh 소개판, 상세 논문·활동·기존 브리프는 한국어 원본 연결) 및 Harry (BS) KANG(en 기본, ko/zh, 브리프도 3개 언어)만 등록한다. 나머지 13명은 한국어 기본형을 유지한다. 비용은 별도 상담이며 자동 결제를 제공하지 않는다.

Harry (BS) KANG의 수영 선수(중고등 시절), 베이스 기타 밴드 및 여러 공연(중고등 시절), 대학 연극 활동, 서울에서 외국인 방문객과 영어로 보드게임을 즐기는 활동은 요청자가 제공한 개인 활동 이력이다. 기존 가상 관심사와 구분하며 대회명·수상·공연명·동아리명은 추정하지 않는다.
