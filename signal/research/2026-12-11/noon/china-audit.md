# 중국 2026-12-11 정오 지연 회차 감사

입력 current.json 119건. **기존 12건 재검증 + 신규 3건 = delta 15건**. 실제 읽기 시각은 기존 2026-12-11T14:48:40+09:00, 신규 14:48:54+09:00. 원문을 읽은 source.checkedAt만 갱신했다. 기존 ID·발표일·행사일·마감·상태·assessment 보존 assertion 및 ranks 제거 검사 통과. signal_ops.verify(..., fresh=True) 15건 통과. 앱·발행·외부 연락 없음.

## 상위 및 순환 재검증

7개 프로필 top5의 중국 합집합 7건은 BOE/Yiyuan/JLC/Hengrong/SEW/Haier/Yanmu다. 최초 12/9 확인에 머물렀던 Jingding/Snibe/GCL/Liandong/Huilongsen 5건을 순환했고, 자정에 확인한 Laplace/Fibocom/Airland/Siemens/Zhouliufu는 반복 순환하지 않았다.

| 공식 원문 | 확인한 레코드 및 내용 |
|---|---|
| [선양시 12/6](https://www.shenyang.gov.cn/zwgk/zwdt/qxdt/202612/t20261206_5128718.html) | BOE 교육용 단말 10억 위안, GCL 제로탄소55억 위안, Liandong 톄시 제조밸리, Huilongsen 중독생명건강혁신기지. 12/4 협약 발표로 공사·조달 현재 집행은 미검증 |
| [주하이시 12/5](https://www.zhuhai.gov.cn/xw/xwzx/zhyw/content/post_3964769.html) | Yiyuan 12/4 2단계 착공·50억 위안·석영기판/블랭크마스크 목표. 이미 가동된 1기와 구분 |
| [선전 공업정보화국 12/4](https://gxj.sz.gov.cn/szsgyhxxhjwzgkml/szsgyhxxhjwzgkml/qt/tzgg/content/post_13098710.html) | 신청 접수·이의 공시 본문 및 표의 JLC/Jingding/Snibe 각 행. 최종 승인·구매공고가 아니며 이의 담당 연락처를 구매창구로 쓰지 않음 |
| [푸젠 투자촉진망 12/3](https://fdi.swt.fujian.gov.cn/show-32460.html) | Hengrong 생분해성 생산라인·환경시설·디지털 관리 계획, 중국화공보 전재 |
| [쑤저우공업원구 12/1](https://www.sipac.gov.cn/szgyyq/mtjj/202612/2340e89f7bc54e38a77391af5a906dcf.shtml) | SEW 전날 협약·15억 위안 구동장치 제조·R&D 계획 |
| [하이얼 공급사 경로](https://www.haier.com/contact-us/gyslx/) 및 [통합 포털](https://cgwyh.haier.net/) | IT/물류와 가전/모듈/원료 경로 구분. 동적0건·로딩을 실제 발주 부재로 추론하지 않음 |
| [쑹장구 12/9](https://www.songjiang.gov.cn/zjsj/002004/002004001/20261209/3c4ee508-7ded-4184-a838-a03bec0d744e.html) | Yanmu 최근 착공·11.62억 위안·청정시설·3084대/세트 목표. 정확한 착공일·조달 미공개 |

재열람 성공은 과거 발표의 확인이며 이후 모든 변경·취소 부재나 현재 구매 의사 확인이 아니다. 기존 source-only의 접근 점수를 올리지 않았다. 전체레코드가 delta에 있어도 기존 rank 계산은 총괄 생성기의 몫이다.

## 신규 3건

### ams OSRAM 우시 모듈 협약

[장쑤성 당위원회 뉴스망 12/10 게시 원문](https://www.zgjssw.gov.cn/shixianchuanzhen/wuxi/202612/t20261210_8600734.shtml)의 본문에 12/8 EVIYOS 차량용 microLED 모듈 프로젝트 협약 및 우시 연구개발·제조 기능 강화 방향이 명시됐다. 자정 실패 후 이번에는 직접 원문 열람 성공. 발표일12/10·행사일12/8을 구분했다. 투자액·양산·외부구매는 미공개이므로 announced-project, access2, demand10/timing9/value6/evidence8. 기존 119건에서 같은 기업·프로젝트를 찾지 못했다.

### 룽강 AI Hub 1기·공유공장 현황

[룽강구 정부 12/10 원문](https://www.lg.gov.cn/bmzz/lcjdb/csjs/content/post_13106434.html)을 실제 읽었다. 이번 새 레코드는 12/10 진행상황 기사이며 AI Hub 자체 최초발표나 공유공장 개방을 이날로 바꾸지 않았다. 12/2 선정 용역은 지질·지하관로 조사(勘察)이고 수행사는 이미 선정됐다. 선도구역 공유공장은9월 운영 시작, 본체는2027상반기착공·2030년1기완공 계획. 12/4 발표된 검사인증·물류센터도 파트너 기선정 상태다. 공개 공사·입주·구매모집으로 표현하지 않았다. announced-project, access2, demand8/timing7/value5/evidence8. 기존 JLC 공시와는 별개의 산업단지/서비스 프로젝트이며 동일기업 목록 항목을 분할한 것이 아니다.

### 중국민항대학 명절 선물품 공급사 공고

[학교 입찰구매센터 12/11 공식 공고](https://www.cauc.edu.cn/zbcgzx/info/1181/8491.htm)의 본문 전체를 직접 읽었다. 중국 내 등록 독립법인 필수, 제품별 판매승인·시험성적·브랜드·판매채널·배송 조건을 확인했다. 12/22 09:00 중국시간 현장 서류/견적 제출, 같은 날14시 샘플평가, 2027/1/15전 납품·배포. deadline은 `2026-12-22T09:00:00+08:00`이며 한국시간10시다. 한국 법인 단독 신청이나 한국 브랜드 동급품 허용을 확정하지 않았다. 1인당500위안 기준만 있고 전체예산·수량은 미공개다. 최소26개교내지점과 타지역 비행단위 무상배송 및24시간 내 보충 대응도 미확인사항/자격검토에 명시했다. 첨부 신청·견적 서식 파일은 읽지 않았으므로 검증 범위에 포함하지 않는다. open-call, demand17/timing11/access10/value4/evidence9. 접근점수는 실제 신청장소·평가일정·공식연락 안내를 근거로 했고 중국 현지법인 제약을 반영했다.

## 제외·실패

- Shudao 칭바이장: [국자위 모바일](https://wap.sasac.gov.cn/n2588025/n2588129/c36321813/content.html) 및 [데스크톱](https://www.sasac.gov.cn/n2588025/n2588129/c36321813/content.html) 모두 Internal Error. 신규 레코드·확인시각 생성 없이 china-failures.json에 별도 실패시도만 기록했다.
- [광밍 과학기기 12/10 기사](https://www.sz.gov.cn/cn/xxgk/zfxxgj/bmdt/content/post_13106831.html)는 이번에 직접 읽기 성공했지만 12/4 행사·13개 기선정 개념검증 과제·7개 발표행사에 관한 기사다. 새 모집 또는 특정 신규 사업접점을 확인하지 못해 추가하지 않았다.
- 오늘 공개모집 검색의 제3자 집계만 있는 메이퇀/차이나모바일 등의 공고 및 이미 지난 마감 건은 공식 상세 검증 없이 편입하지 않았다.

기존 대상 원문 실패0건, 신규 후보 실패1건(공식URL2개), 본문 읽었지만 편입 제외1건. 신규3건의 ID·URL과 기존119건을 대조했고 중복을 발견하지 않았다.
