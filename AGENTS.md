# Keep121 사이트 변경

페이지, 메뉴, 공통 스타일, 개인 프로필 또는 브리프를 변경할 때는 `docs/keep-family-ci.md`의 공통 UI·공간 사용·QA 절차를 따른다. 변경 대상 URL과 QA 결과를 PR에 기록하고 UI 검사가 통과한 뒤 병합한다. 정적 HTML과 생성기가 함께 있으면 양쪽을 반영한다. 브리프의 발행 계약은 `expert/brief/README.md`에 있다.

## KeepNews 발행

`docs/keepnews-archive.md`의 "매일 발행 절차"를 따른다.

## 메뉴별 README 관리

- 모든 서비스와 하위 메뉴를 변경할 때 해당 폴더의 README.md를 확인한다. 기능, 운영 방법, 제약, 검증 방법이 달라지면 사람이 읽는 설명도 같은 PR에서 수정한다. 새 메뉴는 목적과 진입 주소를 함께 적는다.
- main 반영 후 .github/workflows/menu-readmes.yml이 각 메뉴와 상위 메뉴, 루트 README의 최근 변경 표를 갱신한다. keep121-menu-log 주석 사이의 표와 루트의 처리 커밋은 자동 기록용이다. 수동 설명은 표 바깥에 둔다.
- 새 생성기가 메뉴 바깥에 있다면 scripts/sync_menu_readmes.py의 BUILDERS에 대상 폴더를 연결하고 python3 scripts/test_menu_readmes.py -v로 점검한다. README 갱신만을 위한 별도 사이트 배포는 필요 없다.
