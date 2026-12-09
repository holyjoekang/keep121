# 중국 2026-12-10 자정 회차 검증

지연 진입 후 실제 원문 열람: 2026-12-10 04:46:01~04:46:57 KST. 정시 열람으로 소급하지 않았다. 결과는 기존 11건 재검증(상위8+순환3), 신규2건, delta13건이다. 기존 항목의 ID·발표일·assessment 숫자·상태는 그대로 유지했다. 재열람은 새 발표나 새 구매 수요를 뜻하지 않는다.

## 재검증

| 대상 | 공식 본문 | 대조 결과 |
|---|---|---|
| BOE | [선양시](https://www.shenyang.gov.cn/zwgk/zwdt/qxdt/202612/t20261206_5128718.html) | 12/4 협약·10억 위안. 가동·조달일 미공개. |
| Heyuan | [우한시](https://www.wuhan.gov.cn/sy/whyw/202612/t20261206_2889812.shtml) | 12/5 가동, 120톤·완전 가동 시 1,200만 병. 디지털 생산·추적 시스템은 이미 존재. |
| Yiyuan | [주하이시](https://www.zhuhai.gov.cn/xw/xwzx/zhyw/content/post_3964769.html) | 2단계12/4착공·50억 위안·기판50만/마스크40만 장. 1단계는 이미 생산. |
| JLC | [선전 공업정보화국](https://gxj.sz.gov.cn/szsgyhxxhjwzgkml/szsgyhxxhjwzgkml/qt/tzgg/content/post_13098710.html) | 의견수렴 명단 유지. 7영업일은 이의제기 기간이며 구매 신청기간 아님. |
| Hengrong | [푸젠 투자촉진망](https://fdi.swt.fujian.gov.cn/show-32460.html) | 5.8억 위안·생분해성 라인·환경처리·디지털 관리 계획. 매체 전재. |
| Hehe | [푸젠 투자촉진망](https://fdi.swt.fujian.gov.cn/show-32460.html) | 기존 기반에 재생 나일론 1만 톤 증설·개질 플라스틱1만 톤 계획. Hengrong과 별개 사업. |
| SEW | [쑤저우공업원구](https://www.sipac.gov.cn/szgyyq/mtjj/202612/2340e89f7bc54e38a77391af5a906dcf.shtml) | 11/30협약·15억 위안·구동장치 생산/R&D 확대. 설비 선정 미확인. |
| Haier | [공급사 연락](https://www.haier.com/contact-us/gyslx/)·[통합포털](https://cgwyh.haier.net/) | IT/물류 및 모듈/원료 경로 구분 유지. 상시경로 확인이며 품목 발주·승인 미확인. |
| Hema 순환 | [창더시](https://www.changde.gov.cn/cdzx/qxdt/content_78230486) | 979.6㎡·12/2협약·12월말운영목표·기존 허마체계 사용. 신규WMS 수요 추정하지 않음. |
| Lingang BCI 순환 | [상하이시](https://www.shanghai.gov.cn/nw4411/20261206/039b6eba08374707bc38cfcdbe8d79bb.html) | 12/5 구축준비 발표, 데이터관리·프라이버시 분석·모델훈련 목표. 실제 발주 미확인. |
| Shiseido 순환 | [기업 뉴스룸](https://corp.shiseido.com/en/news/detail.html?n=00000000004262) | 12월말 생산종료 예정·그룹공장 이전·선별 중국OEM·2027하반기 R&D 이전 목표. HTML의 일정까지 재확인. PDF는 재열람하지 않아 이전 checkedAt 유지. |

취소·후속 변경 탐색에는 BOE/톄시, Yiyuan/JLC, Hengrong/Hehe, Heyuan, SEW, Hema 관련 기업명+취소·변경·12/9 검색을 포함했다. 관련 없는 금융공시·브랜드 부품 구매·과거 매장폐점은 해당 프로젝트 변경 근거로 쓰지 않았다. 관련 취소를 찾지 못한 것은 취소 부재를 보증하지 않는다.

## 신규 후보 검토

- **Yanmu Songjiang atomic optics**: [쑹장구 12/9 원문](https://www.songjiang.gov.cn/zjsj/002004/002004001/20261209/3c4ee508-7ded-4184-a838-a03bec0d744e.html) 직접 본문 열람. 11.62억 위안, 최근 착공, 고청정시설·광학제품 3,084대/세트 목표. 정확한 착공일은 없어 eventDate=null. 국산화 및 전략산업 관련성을 unknowns에 반영. 발표기관만 있으므로 announced-project/access2. 구매담당자·미선정 설비를 추정하지 않음.
- **Judeding special cable phase1**: [창저우시 12/9 원문](https://www.changzhou.gov.cn/ns_news/65179678074953) 직접 본문 열람. 착공12/8, 전체2단계10억 위안 초과와 이번1기3억 위안을 구분. 능력은 사업 완전가동 목표로만 기재. announced-project/access2.
- 전체 current.json와 신규 두 ID·기업/프로젝트를 대조했으며 기존 기회의 재전재·분할이 아니다. 신규 목표를 채우려고 세 번째 항목을 넣지 않았다. 신설업체 구매 의사나 한국 업체 참가 가능성을 확정하지 않았다.

## 실패 및 제외

`china-failures.json`에 별도 기록했다. 기존11건의 필수 원문 실패는0건이다.

- [동풍 운송사 모집 후보](https://etp.dfmc.com.cn/tzgg/001002/20261209/c4d24e5f-b1fc-48b2-b87d-07a354ecd1f1.html): 검색에서 발견했으나 본문 open2회 Internal Error. 접수·자격 확인 성공으로 처리하지 않고 신규에서 제외, verifiedAt 없음.
- [Heyuan 신화재경 후속 인터뷰](https://m.cnfin.com/yw-lb/zixun/20261209/4506520_1.html): 본문 open 실패. 검색 요약의 MES/SCADA 상세를 기존 데이터 변경에 사용하지 않음. 기존 우한시 원문은 성공 재검증.
- 12/10 모집 검색 결과의 과거 공개·임박마감·상업 재전재 후보는 공식본문 미검증으로 제외. 조사범위에서 검증 가능한 신규2건만 채택.

사이트·배포 파일은 수정하지 않았다. 13건은 ranks 없는 전체 레코드이며 검증기 fresh 모드로 점검한다.
