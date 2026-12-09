# KeepSignal 베트남 GTM

운영 URL: https://keep121.co.kr/signal/gtm/vietnam/

- 입력: `scripts/gtm/vietnam-source.json` (원문 확인한 공개 사실·평가) + `signal/signals.json`의 베트남 신호 3건
- 생성: `python3 scripts/gtm/build_vietnam.py` → `data.json`, `signal/gtm-modules.json`의 VN 줄만 갱신
- 화면: `index.html` + `vn.js`가 `data.json`을 읽어 렌더링. 점수는 `../../assets/signal-ops.js` 공통 6요소를 중국 GTM과 같은 방식(사업성 90 + 접근 10, 인물·보너스 20 미확정)으로 환산
- 시장 지표: 베트남 통계청 2026년 1~11월 FDI(VNA 2026-12-03), 박닌 한국 투자(VNA 2026-02-11), 박닌 투자 인증(The Investor 2026-08-08)
- 지도: Google 지도 공개 임베드. 산단·도시 수준 위치이며 확정 주소가 아님
- 중국 GTM(`signal/gtm/`) 파일은 사용하거나 수정하지 않는다.
