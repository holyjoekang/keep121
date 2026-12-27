# KeepSignal 베트남 GTM

운영 URL: https://keep121.co.kr/signal/gtm/vietnam/

- 입력: `scripts/gtm/vietnam-source.json` (원문 확인한 공개 사실·평가) + `signal/signals.json`의 베트남 신호 3건
- 생성: `python3 scripts/gtm/build_vietnam.py` → `data.json`, `signal/gtm-modules.json`의 VN 줄만 갱신
- 화면: `index.html` + `vn.js`가 `data.json`을 읽어 렌더링. 점수는 `../../assets/signal-ops.js` 공통 6요소를 중국 GTM과 같은 방식(사업성 90 + 접근 10, 인물·보너스 20 미확정)으로 환산
- 시장 지표: 베트남 통계청 2026년 1~11월 FDI(VNA 2026-12-03), 박닌 한국 투자(VNA 2026-02-11), 박닌 투자 인증(The Investor 2026-08-08)
- 지도: Google 지도 공개 임베드. 산단·도시 수준 위치이며 확정 주소가 아님
- 중국 GTM(`signal/gtm/`) 파일은 사용하거나 수정하지 않는다.

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-28 08:57 | KeepSignal 12/28 자정 회차 · 신규 8건 중 유효 7건, 보류 1건, 기존 2건 마감 (#350) | data.json | [c8792b02](https://github.com/holyjoekang/keep121/commit/c8792b02abea8462215bb56d8df855a6eb131383) |
| 2026-12-27 09:25 | KeepSignal 12/27 자정 회차 · 한중일 5건, 스마트팜 기한 정정과 기보류 2건 마감 (#345) | data.json | [1422220e](https://github.com/holyjoekang/keep121/commit/1422220e198cd90686fd5d15449551a94ca5f5bf) |
| 2026-12-26 12:19 | KeepSignal 12/26 정오 · 4YFN·수출바우처·JETRO 4건 추가 및 55건 갱신 (#343) | data.json | [b069373e](https://github.com/holyjoekang/keep121/commit/b069373e31cdea0ae2594a5b6f8db9cbf72cec9b) |
| 2026-12-23 17:37 | KeepSignal 12월 23일 정오 싱가포르 신규 3건, 연장 2건과 기한 경과 반영 (#332) | data.json | [8ebf170f](https://github.com/holyjoekang/keep121/commit/8ebf170fd01f6c13de4554bebcb4f10c07d7361f) |
| 2026-12-21 06:37 | KeepSignal 12월 21일 자정 회차 신규 14건, 기존 209건 재검증 및 기한 반영 (#325) | data.json | [28b5de58](https://github.com/holyjoekang/keep121/commit/28b5de58c06b887b1c5fdab684b00aa43b9d3529) |
<!-- keep121-menu-log:end -->
