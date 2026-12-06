# Keep Family CI · 2026-12-04

- Master: Keep121 original 48×48 arch, path `M12 40V22a12 12 0 0 1 24 0v18`, 5-unit stroke, round ends.
- Brand: #23306B (indigo), #F2A541 (dawn); use white outline on dark backgrounds.
- Keep wordmark: exact Keep121 original Keep strokes, then rounded monoline service suffix.
- Internal accents: Keep121 dot; Trend rising arrow; News compact lightning-shaped N; Mentor plus sign; Trip location pin; Guide check; Fun Lab smile.
- Header marks are inline SVG, decorative to assistive technology; links carry accessible names. No external font or image requests are needed for these marks.
- The separate keepmentor and keeptrip repositories use the same master geometry in their logo components.

## 공통 UI와 공간 사용

Keep121 본사이트와 모든 자매 서비스의 신규·변경 화면에 적용한다. 헤더, 메뉴, 버튼, 폼, 본문에는 공통 한국어 시스템 글꼴을 사용한다. 개인 홈페이지의 이름과 작품 제목에는 템플릿의 개성을 반영할 수 있다. 서비스 로고는 인디고 아치, 골드 내부 기호, 원본 Keep 획과 같은 굵기의 서비스명을 사용한다. 어두운 면에서는 흰색으로 표시한다. Expert·Home·Signal 로고 원본은 `assets/brand/keep-family.svg`, UI 글꼴과 크기 규칙은 `assets/css/keep-family-ci.css`에서 관리한다.

데스크톱 열에는 실제 정보나 행동을 배치한다. 인물 사진은 표시 너비에 비례해 높이가 줄어야 한다. 여유 폭은 프로필 요약이나 관련 자료에 사용한다. 장문 본문은 읽기 편한 폭을 유지한다. 보조 콘텐츠가 없으면 열을 접는다. 태블릿과 모바일에서는 인물 소개, 당일 요약, 상세 링크를 의미 있는 순서로 배치하고 가로 스크롤과 겹침을 확인한다.

## 페이지·메뉴 변경 절차

1. 공통 헤더와 브랜드 원본을 재사용하고 실제 메뉴 목적지, 키보드 포커스, 모바일 열기·닫기 및 복귀 경로를 확인한다.
2. 브라우저에서 390·768·1440px로 확인한다. 변경한 화면과 메뉴의 목적지에서 제목, 가로 넘침, 이미지 비율, 빈 열, 링크와 앵커를 점검한다. 개인 브리프는 소유자, 대표 활동, 원문, 날짜, 상세판과 프로필 복귀까지 대조한다.
3. PR에 변경 경로와 QA 결과를 기록한다. `Keep family UI QA` 통과를 확인한 뒤 병합한다. 실패 시 원인을 수정하고 다시 검사한다. 공통 스타일과 생성기를 수정할 때는 해당 산출물도 검사한다.
4. 발행 뒤 운영 주소에서 대표 경로를 열어 새 내용과 개인별 연결을 확인한다. 별도 저장소 자매 서비스에서도 동일한 원본과 점검 기준을 사용한다.
