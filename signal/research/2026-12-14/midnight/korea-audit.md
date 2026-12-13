# Korea audit — 2026-12-14 0000 KST

Scheduled midnight run was triggered at 06:28 KST. Research occurred after the actual trigger; delta timestamps reflect the actual completion time, not midnight. Baseline is current.json (133 signals). Read site/signal/OPERATIONS.md and prior Korea delta/audit. No publication or external contact performed by this researcher.

## Result

- 18 existing records successfully reread, 1 independently identified new opportunity. Existing IDs preserved. No newly closed/withdrawn/on-hold record; failures do not establish closure.
- Korea top-five union covered: KDI, KAIST, KIRIA robot manufacturing. Parent performs independent counter-review before publication.
- Imminent deadlines: Hecto today December 14 at 18:00; new GICON today at 16:00; Welstory December 15; BKR/HL D&I/Hanwha/CAMTIC/KAIST December 18; KOTRA December 20; KDI and Incheon December 21. These remain future at the actual research time. Date-only deadlines retain their uncertainty.
- Oldest rotation: PAYCO attempted unsuccessfully, then Seoul Tech trade-on, Samsung, LG, Jeju, IPARK successfully read. Refreshing an ongoing policy does not make it a new procurement announcement.
- Each row has exactly three next actions; source-only contacts remain at access <=4. Existing customer scoring inputs are retained. GICON uses one record for its two tracks, with eligibility, service support and investment/purchase hypotheses separated.

## Successful original-body reads

| Record | Body read and result | Timestamp scope |
|---|---|---|
| Hecto | K-Startup official notice: eligible 2023–26 initial-startup participants/graduates, email application, December 14 18:00. Urgent stage label added. No submission test. | Primary URL only |
| KDI | Official notice: December 21 10:00, KRW400m VAT included, seven months, software and direct-production eligibility. Separate RFP unexamined. | Primary URL only |
| KAIST | Official G2B eight-page purchase notice; core pages identify December 18 10:00 bid cutoff, previous-day18:00 registration, SME/product-class eligibility, no joint bid, budget/base price distinction. Separate specification unexamined. | Primary PDF only |
| KIRIA robot | Official 12-page PDF fetched directly over HTTPS; January21 17:00, registered SI partner, 50%/KRW250m cap, ownership exclusion and AI cost restrictions confirmed. Web HTML and web PDF failed; direct PDF succeeded. | PDF source only; HTML and Bizinfo sources keep old times |
| Welstory / BKR | KOSCA respective official bodies: December15 and18, trades and email submission. Attached detailed qualification documents not reread. | Primary URL each |
| HL D&I / Hanwha / Ecredible / DL E&C | Operator's Widuspool list/body. HL November26–December18 and portal link; Hanwha December9–18; Ecredible December7–28. Those image-only notices remain limited to title/period. DL has full requirements, credit conditions and December31 intake. No image detail invented. | Matching primary URL only; all separate sources unchanged |
| CAMTIC | Bizinfo official body: Jeonbuk establishment, SME/midcap and technology conditions, prototype/BM support and email plus receipt-check instruction, December18. | Primary URL only |
| KOTRA | Official business body: December20, 2027January–October joint warehouse program, logistics contact, ordinary corporate member application. Attached PDF not reread. | Primary URL only |
| Incheon MWC | Web failed, direct HTTPS body succeeded; December21 16:00 sharp, archive upload instructions, timestamped error evidence route. Attachments and actual submission not tested. | Primary URL only |
| Seoul Tech trade-on | Official body: December31 18:00, demand survey and online/email application. No publication date present. | Primary URL only; auxiliary KAIA unchanged |
| Samsung | Official supplier policy identifies continuous proposals and supplier portal; registration conditions. No particular open order or portal transaction verified. | Primary policy only |
| LG | Official policy identifies request, procurement review, sanction screening and follow-up. Portal itself not reread. | Primary policy only |
| Jeju | Official ongoing demand-company/startup matching and conditional PoC/commercialization support. No specific partner procurement identified. | Primary URL only |
| IPARK | Official Hub policy: credit report and information-transfer consent, sourcing pool, public external-purchase inquiry. Registration does not guarantee invitations/contracts. | Primary URL only |

## New candidate and counter-review handoff

`gicon-all-in-one-ai-commercialization-20261208`:

- [Provider notice](https://www.gicon.or.kr/board.es?act=view&bid=0003&list_no=32392&mid=a10204000000), [three-page official PDF](https://www.gicon.or.kr/boardDownload.es?bid=0003&list_no=32392&seq=3), and [Bizinfo body](https://www.bizinfo.go.kr/sii/siia/selectSIIA200Detail.do?pblancId=PBLN_000000000128317) all read.
- December8 announcement; deadline December14 16:00 KST from PDF, more precise than date-only listing. Eligible regional AI/AX businesses can apply to investment readiness/matching or overseas-buyer discovery. Programs are one call and one ID. Investor/buyer interest, selection, costs and contract are not guaranteed. All three successful URLs receive actual timestamps.
- Provider and PDF URLs sent to parent for independent review. Do not publish if counter-review fails.

## Failures and exclusions

- PAYCO official welfare seller URL: web error, direct HTTPS SSL certificate verification failure. No TLS bypass. Entire record and all source timestamps preserved; retry a later cycle. Previous successful body check remains December10.
- KIRIA HTML web error; success of separate PDF does not refresh HTML or Bizinfo source timestamps.
- Incheon web error recovered using its exact official primary URL over direct HTTPS; no unsupported failure/hold imposed.
- Search also surfaced KT Alpha shopping, Bangkok inventions expo, and Gangwon BIZ-UP snippets. They were not added because current provider-body qualification was not completed. No quantity padding.
- No cancellation was established by the pages read. No broad claim of full attachment review, contact response, successful application, investment or customer purchase was made.

## Validation

Python `signal_ops.verify(rows, timestamp, fresh=True)` passed all 19 rows. Exactly three actions per row; source-only access cap checked in builder. Parent is responsible for scoring, duplicate review, merge with other regions, UI/data checks, publication and public verification.
