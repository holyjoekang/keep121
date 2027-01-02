# KeepNews 발행일 아카이브 운영

- `keepnews/latest.json`: 최신 검증 발행판.
- `keepnews/archive/YYYY-MM-DD.json`: 날짜별 발행판. 이전 날짜의 원본은 수정하지 않는다.
- `keepnews/archive/index.json`: `{ "latest": "YYYY-MM-DD", "dates": ["YYYY-MM-DD", ...] }`, 실제 존재하는 보관판 날짜를 중복 없이 최신순으로 기록한다.
- 매일 뉴스 발행 시 최신판, 당일 보관판, 날짜 목록을 같은 커밋으로 반영한다. 뉴스 자료가 목표 수에 못 미쳐도 실제로 검증된 일반 뉴스가 있으면 축소 발행한다. GoodNews는 독립적으로 검증된 수만 싣는다. 검증된 일반 뉴스가 전혀 없으면 이전 정규판을 유지하고 명확하게 보고한다.
- 오전 6시 기준 최신판 누락 시 사이트가 실제 날짜와 지연 안내를 표시한다. 지난 뉴스는 `?date=YYYY-MM-DD` 주소로 직접 열 수 있다. 날짜 목록이 로드되지 않으면 메뉴의 날짜 직접 선택을 사용한다.

## 매일 발행 절차 (발행 에이전트 필수)

1. 06:00 KST 이후에 시작한다. 사전판은 만들지 않는다.
2. 후보는 `news/candidates.json`(06:02 KST 자동 수집, RSS 발행시각)을 쓴다. 당일 06:00 이전 24시간 항목이 아니거나 파일이 없으면 `python3 scripts/keepnews_collect.py DATE --out news/candidates.json`을 실행한다.
3. `publishedAt`, `url`, `source`는 후보 값을 그대로 쓴다. 검색으로 시각을 다시 확인하지 못했다는 이유로 제외하지 않는다.
4. 일반 뉴스 약 20건, GoodNews 5건 이상(`good: true`는 참고용)을 고른다. 요약은 원문에서 확인한 사실만 쓴다.
5. `python3 scripts/keepnews_publish.py DATE news/candidates.json picks.json`으로 발행한다. 스크립트를 실행할 수 없으면 같은 스키마로 `news/latest.json`, `news/archive/DATE.json`, `news/archive/index.json`을 함께 갱신한다.
