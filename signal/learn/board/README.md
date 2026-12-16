# 직무별 Agent 활용 영업 · 강의 자료실

[강의 보드](https://keep121.co.kr/signal/learn/board/) · [프롬프트](https://keep121.co.kr/signal/learn/board/#prompts) · [파일](https://keep121.co.kr/signal/learn/board/#downloads) · [과정 안내](../README.md)

2026년 12월 16–17일 수업 자료를 20개 주제, 139개 카드로 정리했습니다. 44개 프롬프트의 전문과 비식별 수강생 예시 32개가 포함됩니다. 전체 보드, 검색, 미리보기, 다운로드는 이 저장소의 HTML·JS·파일로 동작합니다.

## 12월 17일 자료 대조

| 구분 | 개수 | 상태 |
|---|---:|---|
| 수업 첨부 항목에 대응한 파일 | 44 | 개별 첨부와 제공받은 실습 압축 파일에서 확인 |
| 디자인 지침 | 3 | Claude, Airbnb, Ferrari 문서를 [VoltAgent 공개 버전](https://github.com/VoltAgent/awesome-design-md/tree/f263c872e7ca1d41581cfee762df0017ce9018cc)에서 가져와 MIT 고지 포함. 수업본과 버전 차이 가능 |
| 미확보 원본 | 6 | 출결 PDF, As-Is/To-Be 워크시트, 채팅 이메일 취합 결과, 분기 보고 SKILL.md, 업무분장표 PNG, 강사용 464MB ZIP |
| 추가 실습 파일 | 5 | 제공된 실습 자료에서 추출해 개별 다운로드로 추가 |

수업 첨부 53개는 44 + 3 + 6으로 대조합니다. 자료실 다운로드 52개는 44 + 3 + 5입니다. 기본 21개 묶음에는 전체 강의안이 들어 있지 않습니다. 미확보 항목에는 원본 다운로드 버튼을 만들지 않습니다.

## 교체와 검수

1. 공개 가능한 자료인지 확인하고 개인 연락처, 참가자 신원, 사내 기밀을 제거합니다. 학생 사례의 식별 정보는 복원하지 않습니다. 디자인 자료는 출처와 이용 조건을 보존합니다.
2. [files](files/)에 파일을 두고 [downloads.js](downloads.js)의 이름, 바이트 수, SHA-256과 조각 순서를 맞춥니다. 개별 파일과 분할 파일 모두 브라우저가 길이와 해시를 검증한 뒤 저장합니다. HTML 예제는 이 사이트에서 스크립트로 실행하지 않습니다.
3. [index.html](index.html) 카드 본문과 자료실 목록, 다운로드 인덱스, 숫자, [과정 안내](../index.html)를 함께 고칩니다. 기본 묶음을 바꿀 때는 `order`와 안내 문구도 대조합니다.
4. [board.js](board.js) 검색과 유형·주제 필터, 본문 복사, 미리보기, 다운로드 실패 후 재시도를 확인합니다. 분할 교안은 압축을 풀어 PPTX 14개·6개·14개 구성을 대조합니다. HTTPS 또는 로컬 서버에서 실행합니다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-17 07:41 | KeepSignal 강의 본문과 실습 파일을 자체 자료실로 이전 (#245) | board.css, board.js, downloads.js 외 130개 | [af4b47e5](https://github.com/holyjoekang/keep121/commit/af4b47e5a4e6a0e20aace88d33c1ec1faf46e0ad) |
| 2026-12-17 06:53 | Unify KeepSignal learning and connect original workshop resources (#243) | board.css, board.js, downloads.js 외 29개 | [a86f8f2a](https://github.com/holyjoekang/keep121/commit/a86f8f2ac1a80a0730c5bcec3830834fcf402870) |
<!-- keep121-menu-log:end -->
