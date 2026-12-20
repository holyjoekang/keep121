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
| 2026-12-21 06:37 | KeepSignal 12월 21일 자정 회차 신규 14건, 기존 209건 재검증 및 기한 반영 (#325) | data.json | [28b5de58](https://github.com/holyjoekang/keep121/commit/28b5de58c06b887b1c5fdab684b00aa43b9d3529) |
| 2026-12-20 14:48 | KeepSignal 12월 20일 정오 신규 12건과 기존 195건의 검증 근거·순위 갱신 (#322) | data.json | [f3a72d05](https://github.com/holyjoekang/keep121/commit/f3a72d05e675364755f25f61ce6b5d6624a2bbb0) |
| 2026-12-20 08:25 | KeepSignal 12월 20일 자정 회차 · 신규 기회 10건, 기존 185건 갱신 (#321) | data.json | [b1bd76b4](https://github.com/holyjoekang/keep121/commit/b1bd76b4b94ddd4cfd1c709d82819a6e7d94838f) |
| 2026-12-19 17:39 | KeepSignal 12월 19일 정오 회차 · 신규 기회 12건, 기존 178건 갱신 (#316) | data.json | [84faa07d](https://github.com/holyjoekang/keep121/commit/84faa07d66285aac6a1ee2b8f8339bac920358bf) |
| 2026-12-19 06:45 | KeepSignal 12월 19일 자정 회차 · 신규 기회 9건, 163건 재확인, 4건 마감 (#303) | data.json | [05a45300](https://github.com/holyjoekang/keep121/commit/05a4530070ea3c9fe6e9dcfe2e1feeaa85a1be5d) |
<!-- keep121-menu-log:end -->
