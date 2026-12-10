# 중국 2026-12-11 자정 지연 회차 감사

입력 current.json 115건. 상위 7개 프로필 top5 중국 합집합 7건과 최초 확인에 머문 5건을 순환 재검증했다. **기존 재검증 12건, 신규 0건, 기존 원문 실패 0건**. 성공한 공식 본문 8개 URL로 12개 레코드를 대조했다. 8개는 하이얼 보조 포털을 포함한 수이며, 선전의 공시 하나에 있는 서로 다른 6개 사업을 각 행별로 확인했다. 확인시각 2026-12-11T05:19:07+09:00. 기존 ID·날짜·상태·점수를 보존하고 ranks를 제거했다.

## 공식 원문 대조

| 항목 | 원문과 직접 확인한 범위 |
|---|---|
| BOE | [선양시 12/6 기사](https://www.shenyang.gov.cn/zwgk/zwdt/qxdt/202612/t20261206_5128718.html): 12/4 협약, 교육용 스마트 단말기지 10억 위안 계획. 공개 발주 아님 |
| Yiyuan | [주하이시 12/5 기사](https://www.zhuhai.gov.cn/xw/xwzx/zhyw/content/post_3964769.html): 12/4 2단계 착공, 50억 위안·석영기판·블랭크 마스크 목표. 1기 가동과 구분 |
| JLC 및 순환 5건 | [선전 공업정보화국 12/4 공시](https://gxj.sz.gov.cn/szsgyhxxhjwzgkml/szsgyhxxhjwzgkml/qt/tzgg/content/post_13098710.html): 본문 신청접수·이의절차와 표의 JLC·Laplace·Fibocom·Airland·Siemens MRI·Zhouliufu 각 행 대조. 최종 승인·착공·구매공고 아님 |
| Hengrong | [푸젠 투자촉진망 12/3 전재](https://fdi.swt.fujian.gov.cn/show-32460.html): 중국화공보 전재로 5.8억 위안 생분해성 생산라인·환경시설·디지털 관리 계획. 이후 집행 단계 미확인 |
| SEW | [쑤저우공업원구 12/1 기사](https://www.sipac.gov.cn/szgyyq/mtjj/202612/2340e89f7bc54e38a77391af5a906dcf.shtml): 전날 협약, 15억 위안 구동장치 스마트 제조·R&D 계획. 구매 단계 미확인 |
| Haier | [공급사 연락 본문](https://www.haier.com/contact-us/gyslx/)의 IT/물류 및 가전/모듈/원료 경로와 [통합 공급사 포털](https://cgwyh.haier.net/) 본문을 각각 열람. 동적 0건/로딩을 실제 입찰 부재로 해석하지 않음 |
| Yanmu | [쑹장구 12/9 기사](https://www.songjiang.gov.cn/zjsj/002004/002004001/20261209/3c4ee508-7ded-4184-a838-a03bec0d744e.html): 上海延目光电技术有限公司 최근 착공, 11.62억 위안·고청정시설·연3084대/세트 목표. 정확한 착공일·공모 미공개 |

순환 5건은 Laplace/Fibocom/Airland/Siemens MRI/Zhouliufu이며 직전 verifiedAt이 모두 2026-12-09T06:32:26+09:00였다. 행별 회사·프로젝트 명칭과 현재 데이터가 일치했다. 이의제기 공시기한을 공급사 접수기한으로 전환하지 않았다. 원문 재열람은 그 이후의 모든 변경·취소 부재 또는 구매 의사를 검증한 것이 아니다.

## 신규 탐색과 제외

12/10~11 공식 투자·협약·착공 및 공급사 모집 키워드로 검색했다. 다음 4개 후보를 발견했으나 공식 상세 열람에 실패하여 **검색 내용만으로 신규 레코드를 만들지 않았다**. 기존 데이터의 verifiedAt도 영향받지 않았다.

- ams OSRAM 우시 차량 microLED 모듈 협약: [장쑤성 당위원회 뉴스 원문](https://www.zgjssw.gov.cn/shixianchuanzhen/wuxi/202612/t20261210_8600734.shtml) 2회 및 www 없는 동일 경로 1회 Internal Error.
- Shudao 칭바이장 물류단지: [국자위 모바일 원문](https://wap.sasac.gov.cn/n2588025/n2588129/c36321813/content.html) 2회 및 www 경로 1회 Internal Error.
- 룽강 AI Hub: [룽강구 원문](https://www.lg.gov.cn/bmzz/lcjdb/csjs/content/post_13106434.html) 1회 Internal Error. 검색에 보이는 기선정 설계·조사 업체 정보를 신규 공개 모집으로 해석하지 않았다.
- 광밍 과학기기 개념검증 협약: [선전시 원문](https://www.sz.gov.cn/cn/xxgk/zfxxgj/bmdt/content/post_13106831.html) 1회 Internal Error. 실제 신규 모집 상태 미검증.

관련 후보는 china-failures.json에 URL별 묶음과 시도 수를 남겼다. 공식 원문 열람을 우회해 검색 본문·제3자 집계에서 날짜·예산·자격을 확정하지 않았다. 이미 지난 12/10 물류 모집 마감 및 제3자 집계만 있는 건도 추가하지 않았다.

## 반증 탐색 한계

JLC 취소·Yiyuan 2기 중단·SEW 쑤저우 후속 검색에서는 이번 상태/점수를 바꿀 공식 근거를 직접 확보하지 못했다. 검색에서 발견한 과거 사업보고서의 공사 진척·별도 조달 집계는 상세 공식 원문을 읽지 않았으므로 현 데이터에 추가하지 않았다. 취소가 없다고 단정하지 않는다.

## 산출물 검사

build_china_delta.py는 기존 주요 필드 보존과 ranks 제거를 assertion으로 확인했다. 앱 코드·발행·외부 연락은 수행하지 않았다. 생성 후 signal_ops.verify(..., fresh=True) 검사 결과 12건 전부 통과했다.
