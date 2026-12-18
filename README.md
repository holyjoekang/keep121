# Keep121 — Every one, kept. 한 사람도 빠짐없이, 지키다

[Keep121 운영 사이트](https://keep121.co.kr/)와 각 서비스의 소스, 운영 데이터, 배포 절차를 관리합니다. GitHub Pages에서 제공하는 정적 사이트입니다. 아래 표는 현재 서비스의 출발점이며, 11월부터의 사업 계획과 변경 기록은 하단에 보존했습니다.

## 서비스 안내

| 서비스 | 주요 업무 | 관련 문서와 소스 |
|---|---|---|
| [Keep121](https://keep121.co.kr/) · [Guide](https://keep121.co.kr/guide/) | 단체 점호와 승하차 확인, 미확인자 대응 | [메뉴 구성](data/site.json) · [Guide 계획](docs/guide-v3-mvp.md) |
| [KeepSignal](https://keep121.co.kr/signal/) | 해외영업 기회 조사, 고객별 제안 준비, 현업 실습 | [진행 현황](signal/README.md) · [조사와 검증](signal/OPERATIONS.md) |
| [KeepExpert](https://keep121.co.kr/expert/) | 전문가 프로필과 개인별 브리프 | [브리프 운영](expert/brief/README.md) |
| [KeepHome](https://keep121.co.kr/home/) | 개인 홈페이지 제작 서비스 | [소스](home/) |
| [KeepNews](https://keep121.co.kr/news/) · [KeepTrend](https://keep121.co.kr/trend/) | 뉴스와 트렌드 퀴즈 | [뉴스](news/) · [트렌드](trend/) |
| [KeepRosha · 킵로샤](https://keep121.co.kr/rosha/) | 창작 잉크 그림 10장과 음성·글 응답, 자기성찰 노트 | [운영·AI 연결·검증](rosha/README.md) |
| [KeepMoney](https://keep121.co.kr/money/) | 50+ 생애 진단과 할 일, 연금 전후 생활비·가족 돌봄 비교, [상담처 찾기](https://keep121.co.kr/money/#support) | [설계·운영·검증](money/README.md) |
| [관련 서비스](https://keep121.co.kr/related.html) | KeepTrip, KeepMentor 등 다른 서비스로 이동 | [안내 본문](content/pages/related.html) |

## 2026-12-17 진행 현황

- **KeepSignal 교육·실습**을 [하나의 메뉴](https://keep121.co.kr/signal/learn/)로 통합했습니다. 해외영업 워크북 11장, 이틀간의 16교시 실습, 강의 자료, 수업 후 AX 적용을 순서대로 이용할 수 있습니다.
- [강의 자료실](https://keep121.co.kr/signal/learn/board/)에서 20개 주제의 카드 139개를 검색하고 프롬프트 44개를 복사하거나 자료 52개를 개별로 받을 수 있습니다. 본문과 파일은 이 저장소에서 제공합니다. [파일 구성 및 미확보 내역](signal/learn/board/README.md)을 구분해 기록했습니다.
- [교육 메뉴 통합 #243](https://github.com/holyjoekang/keep121/pull/243) · [독립 자료실 #245](https://github.com/holyjoekang/keep121/pull/245) · [수출 사례 출처 검토 #244](https://github.com/holyjoekang/keep121/pull/244)

## 메뉴 변경과 README 운영

1. 새 화면이나 기능을 수정할 때 해당 폴더의 README에 목적·사용법·제약을 적고, 빌드 원본과 배포 파일을 함께 갱신합니다. 화면 변경은 [공통 UI 및 QA 지침](docs/keep-family-ci.md)에 따라 대상 주소와 검사 결과를 PR에 남깁니다.
2. `main`에 변경이 들어오면 [Keep121 menu README](https://github.com/holyjoekang/keep121/actions/workflows/menu-readmes.yml)가 변경된 HTML 메뉴 폴더와 HTML을 가진 상위 폴더, 루트의 `README.md`에 최근 5건을 기록합니다. 새 메뉴에는 문서를 만듭니다. 예를 들어 자료실 파일 교체는 `signal/learn/board`, `signal/learn`, `signal`, 루트에 기록됩니다.
3. 한국 시각의 커밋 일시, 제목, 변경 파일, 커밋 링크를 표시합니다. 작성자가 쓴 설명은 유지합니다. README만 바뀐 커밋은 건너뜁니다. 메뉴가 없는 자료 폴더의 변경은 가장 가까운 메뉴에서 확인합니다. 다른 워크플로가 만든 커밋 등 누락분은 6시간 간격으로 재확인합니다.

[자동 기록 코드](scripts/sync_menu_readmes.py) · [테스트](scripts/test_menu_readmes.py) · [실행 설정](.github/workflows/menu-readmes.yml)

저장소 루트에서 Python 3.9 이상과 전체 Git 이력으로 점검합니다. `--check`는 누락된 경로를 표시하고 파일을 수정하지 않습니다. 초기 기준은 교육 메뉴 통합 직전이며 이후에는 루트 문서 안의 마지막 처리 커밋을 읽습니다.

```bash
python3 scripts/test_menu_readmes.py -v
python3 scripts/sync_menu_readmes.py --before e1103b61be700d54440e5b11f125ed77db9bd125 --check
```

## Keep121 본사이트와 이전 변경 기록

## 2026-11-12 시장 규모·연도별 목표 재산정

- 공식 통계(교육기본통계·국민여행조사·노인복지시설 등)와 단가 가정으로 TAM 약 6,611억·SAM 약 698억 원, SOM 2029년 4.7억·2031년 15억 원을 추정했습니다(Guide+Track+Enterprise).
- 수치·산식은 `data/market.json`, 계산은 `scripts/update_market_targets.py`, 화면은 `assets/js/market.js`(시장 #size·확장 경로, 실증 #growth).
- 손익표·시나리오·자금 조달은 `scripts/update_pnl.py`가 `data/pnl.json`으로 계산(실증 #finance). 기본 시나리오: EBITDA 흑자 2030, 영업이익 흑자 2031(+0.42억), 누적 현금 최저 −11.71억, 조달 13.02억 원.

## 2026-11-11 Guide 위치 연동 재설계

- [Guide v3 MVP 설계 및 2026 Q4~2027 Q1 일정](docs/guide-v3-mvp.md)
- 현재 Guide v2 데모에 위치 탭을 추가해 삼성 앱에서 수동 확인한 참고 위치·원본 갱신 시각을 기록합니다. 삼성 API 자동 위치 조회는 지원하지 않습니다.
- 사람 직접 점호와 기기 위치는 분리하며, 위치 수집 어댑터는 향후 검증 단계입니다.

## 2026-11-07 국내 사업 전환

현재 우선 시장은 **국내 기관·학교·아카데미·여행사의 단체이동 안전관리**입니다. 기존 해외 시니어 패키지 중심 계획 및 2026-10-17 수치 가정은 더 이상 현재 사업계획의 근거가 아닙니다.

- 초기 실증 후보: 사랑글로벌아카데미 국내 1일·제주 2박 3일 프로그램(적용 협의 예정)
- 고객 인터뷰 예정: 갈릴리여행사 대표, 일산 지역 중학교 교장, 제주 지역 여행사
- 초기 제품: 모바일 점호·승하차 확인·미확인자 대응·보고서. NFC/GPS는 후속 검증
- KPI: 점호 소요시간·미확인자 인지시간·사용성·유료 도입 의향
- 시장·가격·재무 수치는 국내 데이터 확보 전까지 미확정. 실증 및 계약 실적을 주장하지 않음
- KeepTrip은 별도 자매 앱 구상이며 핵심 MVP 범위에서 제외

> 이전 README의 일부 기능 설명과 보관된 story/ 및 data/expansion.json은 과거 계획의 기록입니다. 현재 공개 본문은 content/pages/ 기준입니다.

## 구성

2026년 11월 국내 사업 전환 계획을 반영한 한국어 사이트입니다.

- `index.html` — 홈 (히어로 · 문제 · 제품 4종 · 작동 방식 · 여행사 가치 · 파일럿 KPI)
- `solution.html` — 문제 정의 · 해법과 해자 · 점호 체험(인터랙티브) · 설계 원칙
- `product.html` — 제품 체계 · 가이드 앱 · 명찰(Keep Tag · Keep Check) · 9주 MVP · 2027 출시 계획 · 하드웨어 전략
- `family.html` — 신뢰·개인정보: 가족 알림 · 동의 설계 · 책임 구조 · 규제 단계 · 보험 제휴
- `usecases.html` — 시장: 1차 세그먼트 · 시장 규모 · 경쟁 · 고객 획득 · 확장 경로
- `b2b.html` — B2B 확장 전략: Sensing 기반 Guide·Track·Enterprise, 10개 시장 평가, 렌털·수하물 잠재고객, 초기 3개 시장, 센서 로드맵, 30일 실행 계획. 데이터 `data/b2b.json`, 렌더 `assets/js/b2b.js`, 생성 `scripts/add_b2b_page.py`. 홈·솔루션·제품·운영 설계·시장·사업 모델·실증·회사 페이지의 관련 섹션에도 `[data-b2b-insert]` 자리로 반영(`data/b2b-inserts.json`, `assets/js/b2b-inserts.js`, `scripts/spread_b2b_content.py`)
- `business.html` — 비즈니스 모델: 가격 · 견적 계산기 · 단위경제 · 운영·분실 정책 · 본사 관제
- `evidence.html` — 파일럿·로드맵: 파일럿 설계 · Gate 0 KPI · 9주 실행표 · 성장 로드맵 · 재무 계획 · 리스크
- `keeptrip.html` — 자매 앱 KeepTrip(설치 없는 개인 여행 가이드): 브랜드 · 다섯 가지 기능 · 여행 중 · 여행 후 · Keep121 연동. 생성은 `scripts/add_keeptrip_page.py`
- `guide/` — **Keep121 Guide v0 앱**(MVP 데모 PWA, 빌드 없음): 점호(NFC 탭·Keep Tag 후보·직접 확인) · 출발 3분 미승차 경보 · 원탭 라벨 · 종료 리포트 · 이벤트 로그 CSV. KeepTrip UI 골격 계승. 사이트 바로가기는 `scripts/add_app_links.py`
- `company.html` — 비전·가치 · 브랜드 · 창업자·자문 · 팀 구성 계획 · 파일럿 문의
- `modoo.html` — 모두의 창업 2기 1라운드 진행: 지금 할 일 · 일정 · 책임멘토링 · 창업활동자금 · AI 솔루션 · 사업계획서 · 진행 로그. 상태는 `data/modoo.json`, 갱신은 `scripts/modoo.py`, 메일 요약·받은 자료는 `모두의창업/`
- `assets/css/style.css`, `assets/js/main.js` — 스타일과 인터랙션 (히어로 영상, 점호 체험, 견적 계산기)

### 동적 구성

- 각 `*.html`은 머리말(제목·SEO)과 빈 자리만 담은 껍데기입니다. `assets/js/render.js`가 열릴 때 내용을 받아 그립니다.
- `data/site.json` — 상단 메뉴, 파일럿 문의 단추, 바닥글, 페이지 순서(이전/다음 단추는 이 순서로 자동 생성)
- `content/pages/<페이지>.html` — 페이지 본문. 문구는 여기서 고칩니다.
- 그린 뒤 `assets/js/main.js`(히어로 영상·점호 체험·견적 계산기)를 붙입니다.
- 전환은 `scripts/make_dynamic.py`로 한 번 했습니다. 파일로 직접 열면 내용이 안 뜨니 아래처럼 서버로 여세요.
- `Keep121_솔루션_재설계.html`, `story/` — 이전 버전 문서

## 로컬 실행

```bash
python -m http.server 5173
```

Keep121은 인원 확인 보조 도구이며 안전·구조를 보장하지 않습니다. 시장·재무 수치는 가정이며, 시뮬레이션 수치는 “추정”, 파일럿 결과는 “실측”, 파일럿 목표는 “목표”로 구분해 표기합니다.

<!-- pages rebuild 2026-11-18 -->

## 2026-12-03 KeepTrend

- [KeepTrend](https://keep121.co.kr/trend/) — 세대별 트렌드 학습 퀴즈 자매 서비스. [설계 및 변경 기록](docs/keeptrend-v1.md)

## 2026-12-03 Keep Family 관련 사이트

- `related.html` / `content/pages/related.html` — KeepTrip·KeepMentor·KeepTrend 자매 서비스 소개 및 바로가기, 핵심 Guide 체험 링크. 공통 메뉴·푸터·홈 CTA 연결. 서비스 계정 및 데이터는 통합하지 않음.

## KeepTrend v2.0 (2026-12-03)
100문제·10분야·주간 챌린지·일일 퀴즈·개인 XP·연속 정답·공용 랭킹 연결 준비. [운영 및 연결 안내](docs/keeptrend-v2.md)

## 2026-12-06 서비스 분리와 주소 정리

- [KeepHome](https://keep121.co.kr/home/) — Joyhouse처럼 취향과 삶을 자유롭게 담는 맞춤 개인 홈페이지.
- [KeepExpert](https://keep121.co.kr/expert/) — 디지털 이력서 기반 전문가 홈페이지, 12개 디자인·편집 체험. 네트워크 연계는 계획 단계.
- [KeepTrend](https://keep121.co.kr/trend/), [KeepNews](https://keep121.co.kr/news/) — 주소에서 Keep 접두어만 제거, 화면 브랜드 유지.
- 이전 HTML 주소는 query/hash를 보존하며 새 주소로 이동합니다. 기존 자산 주소는 호환성을 위해 유지합니다. GitHub Pages 정적 호스팅이므로 HTTP 301 대신 HTML/JavaScript 리디렉션입니다.
- `/home/`는 `/home/`으로, 기존 전문가 샘플·템플릿·개별 프로필은 `/expert/` 하위로 연결합니다.
- 생성·통합: `scripts/build_home_service.py`, `scripts/build_expert_service.py`, `scripts/integrate_service_routes.py`. 기존 HTML 리디렉션 설치는 통합 스크립트에 `--legacy` 인자를 사용합니다.

<!-- keep121-menu-log:begin -->
<!-- keep121-menu-through: a3c329323c6dfd65c65e3b05bf13bab5547fb353 -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-19 06:39 | #302 KeepExpert 2026-12-19 — Song Myungjoo rolling brief | expert/brief/archive/2026-12-19.json, expert/brief/latest.json, expert/brief/trends/2026-12-19/myungjoo-song.json | [a3c32932](https://github.com/holyjoekang/keep121/commit/a3c329323c6dfd65c65e3b05bf13bab5547fb353) |
| 2026-12-19 06:29 | #271 KeepExpert 2026-12-18 — five rolling briefs and Harry zh reader wrapping | expert/brief/archive/2026-12-18.json, expert/brief/latest.json, expert/brief/trends/2026-12-18/boo-yun-cho.json 외 5개 | [0850f9ab](https://github.com/holyjoekang/keep121/commit/0850f9ab58ce8fe3e892729aba57a7128958add0) |
| 2026-12-19 06:00 | Publish KeepNews 2026-12-19 verified regular edition | news/archive/2026-12-19.json, news/archive/index.json, news/latest.json | [720867b1](https://github.com/holyjoekang/keep121/commit/720867b1a01668b64c9f80bfb18e1f31566eddea) |
| 2026-12-19 05:38 | KeepSignal export audit 118: restore Mijin and reach 100 paired sources (#300) | scripts/signal\_export/build.py, signal/assets/signal-export.js, signal/export-cases.json 외 1개 | [51aeac21](https://github.com/holyjoekang/keep121/commit/51aeac21b025fe104d3efd00edff4c5660d09293) |
| 2026-12-19 04:53 | #299 KeepSignal export audit 117: replace held J&amp;Coceu with LAB021 | scripts/signal\_export/build.py, signal/assets/signal-export.js, signal/export-cases.json 외 1개 | [27c58ef8](https://github.com/holyjoekang/keep121/commit/27c58ef80672cfa89c86d049b22f0bcc1a6891f0) |
<!-- keep121-menu-log:end -->
