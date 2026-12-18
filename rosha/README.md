# KeepRosha · 킵로샤

[운영 화면](https://keep121.co.kr/rosha/) · [관련 사이트](https://keep121.co.kr/related.html#keeprosha) · 본사이트의 관련 사이트 메뉴와 Keep Family 푸터

성인이 창작 잉크 그림을 보며 약 3분짜리 게임이나 30~60분짜리 마음 노트를 선택합니다. 제한 시간은 없습니다. 실제 로르샤흐 카드, 채점 체계, 규준, 정신건강 판정, 상담자 대체 기능은 없습니다. 고려대학교나 연구팀의 공식 프로그램이 아닙니다.

## 오늘의 마음 카드

1. 첫 화면에서 사례를 넘겨 보거나 바로 게임을 시작합니다. cases.js에는 2026-12-18 가상 페르소나 10인 리포트의 첫인상과 다시 보기를 그림마다 세 쌍씩 각색해 담았습니다. 실제 이용자 통계가 아닙니다.
2. game.js는 첫 판에 그림 1·3·6·7·10을, 다음 판에 2·4·5·8·9를 보여 줍니다. 매번 보기를 고르거나 160자 이내로 씁니다. 아직 안 보인다는 답도 가능합니다. 객관식 사례에 붙은 추천 단서는 바꾸거나 해제할 수 있습니다.
3. 각 장에서 직접 고른 기분 중 가장 자주 나온 값으로 카드 제목과 미션을 정하고, 단서는 별명과 질문에만 사용합니다. 동률과 단서 없음은 따로 표시합니다. 주관식 문장을 자동 분석하지 않습니다. 게임은 서버 호출이나 브라우저 영구 저장 없이 이 탭에서 동작합니다.
4. 결과에서 기록을 검토하고 수정할 수 있습니다. 다른 판을 시작하거나 기록 지우기를 확인하면 이전 판의 답을 지웁니다. 새로고침이나 탭 닫기로 잃은 답은 복구할 수 없습니다.

## 마음 노트

1. 표지와 별개인 그림 10장을 고정 순서로 봅니다. 한국어 음성 인식 또는 직접 입력으로 각 그림에 떠오르는 내용을 한 칸에 자유롭게 적습니다. 각 칸은 최대 2,000자입니다.
2. 같은 그림을 다시 보고 어느 부분이 왜 그렇게 보였는지와 느낌을 기록합니다. 회전과 위치 표시가 가능합니다. 탭을 유지하면 잠시 쉬었다가 이어갈 수 있습니다.
3. 답변 20개를 검토하고 수정합니다. 기기에서 보기로 원문과 반복 어절을 모아 보고 텍스트 파일을 저장하거나 지웁니다. 자동 저장은 하지 않습니다. 새로고침과 페이지 이탈 시 복구할 수 없습니다.
4. AI 시범 참여자는 동의 후 별도로 전송할 수 있습니다. Astra가 주제를 고르고 실제로 적은 구절을 최대 세 쌍까지 연결합니다. 서버와 화면이 원문 일치를 검사하며 미리 작성한 주제별 성찰 질문을 보여줍니다. API 장애 시 자동 재전송하지 않습니다.

## 운영

- GitHub Pages 정적 화면입니다. ink.js의 좌표와 난수 시드로 자체 그림을 그립니다. 공통 로고 원본은 assets/brand/keep-family.svg입니다. 메뉴는 data/site.json과 scripts/integrate_service_routes.py, 소개는 content/pages/related.html에서 관리합니다.
- 브라우저의 SpeechRecognition을 사용합니다. HTTPS 및 권한이 필요하며 음성이 브라우저 제공업체로 전송될 수 있습니다. 앱은 원음 파일을 생성하지 않습니다. 인식 실패 시 직접 입력할 수 있습니다.
- Supabase Edge Function 소스는 [index.ts](../supabase/functions/rosha/index.ts)에 있습니다. GET은 준비 여부만 반환합니다. POST는 허용 출처, 전용 참여 코드, 동의 버전, 입력 크기를 확인합니다. 공개 GET과 별도 인증을 사용하므로 재배포 시 플랫폼 JWT 검사를 끕니다. DB 변경은 없습니다.
- Supabase Edge Functions의 Secrets에 ROSHA_OPENAI_API_KEY와 ROSHA_ACCESS_CODE를 등록합니다. 참여 코드는 추측이 어려운 무작위 영문·숫자·밑줄·하이픈 20~128자입니다. 키나 코드는 저장소, URL, 로그에 넣지 않습니다. 상태가 true여도 실제 모델 이용 권한과 할당량은 별도로 검증합니다.
- API는 gpt-6.3-astra, Responses API, store=false입니다. 그림 번호와 글만 전송하고 좌표, 녹음, 타이머, 참여 코드는 모델에 보내지 않습니다. 앱은 요청 본문을 로그나 DB에 남기지 않습니다. 인프라 접속 기록 및 [OpenAI 데이터 정책](https://developers.openai.com/api/docs/guides/your-data)이 별도로 적용됩니다.
- 참여 코드는 소규모 시범용입니다. 코드가 노출되면 교체합니다. 일반 공개 전 사용자 인증과 호출량 제한, 개인정보 처리 고지·동의와 국외 이전 검토가 필요합니다. 정식 검사로 확장하려면 검사도구 사용 권한, 전문가 주도 실시·해석, 연구윤리와 타당성 검증을 별도로 검토합니다.

## 검증

루트에서 python -m http.server 4173 실행 후 Playwright가 설치된 환경에서 아래 명령을 실행합니다. 서버 모의 테스트는 Node 24를 사용합니다.

```sh
node scripts/test_rosha.mjs
node scripts/qa_rosha.cjs
python scripts/test_menu_readmes.py -v
```

UI 테스트는 320·390·768·1440px 메뉴와 본문, 사례와 게임 두 판, 답변 전환, 결과와 수정, 음성 모의 입력, 일시정지, 그림 회전과 표시, 전송 동의, 파일 저장, 삭제를 확인합니다. QA_CHROME으로 브라우저 경로를 지정할 수 있습니다. 실제 음성과 모델 호출은 각각 지원 기기와 비밀 설정이 필요합니다.

## 참고

- [Hogrefe 검사 안내](https://www.hogrefe.com/us/shop/rorschachr-test-102771.html)
- [R-PAS 원격 실시 권고](https://r-pas.org/docs/remote%20administration%20of%20the%20rorschach.pdf)
- [고영건 외, 로르샤흐 검사의 투사지표 개발 연구](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003254412)

<!-- keep121-menu-log:begin -->
## 최근 메뉴 변경

한국 시간 기준으로 최근 변경 5건을 표시합니다. 커밋에서 전체 수정 내용을 확인할 수 있습니다.

| 반영 시각 | 변경 내용 | 주요 파일 | 커밋 |
|---|---|---|---|
| 2026-12-19 07:15 | KeepRosha · 가상 사례 30개와 주관식·객관식으로 즐기는 오늘의 마음 카드 (#307) | app.js, cases.js, game.css 외 2개 | [0d2fef6d](https://github.com/holyjoekang/keep121/commit/0d2fef6d45685a3c968c43703d48876d5cbd54a5) |
| 2026-12-18 13:12 | KeepRosha · 로샤 마음 노트, 음성 입력과 Astra 시범 연동 (#281) | app.js, index.html, ink.js 외 2개 | [10bad8ad](https://github.com/holyjoekang/keep121/commit/10bad8adfd30d2c5095d95999ff5f0d191ec20b7) |
<!-- keep121-menu-log:end -->
