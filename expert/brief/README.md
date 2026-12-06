# KeepExpert Daily Brief

Independent editorial service inspired by the conclusion-first structure of the President's Daily Brief. Not an official government briefing.

## Publication
Every day at 07:00 Asia/Seoul. Research window: previous 07:00 to current 07:00 KST; label older context and distinguish publication and event dates. 12 independently researched profile briefs, each targeting 19 minutes of reading (4,500–6,500 Korean characters as an initial editorial target, not a guarantee). Six sections in order: Executive Summary, Key Developments, Strategic Intelligence, Opportunity & Risk, Today's Action, Forward Watch. Target section minutes: 2/5/5/3/2/2. Each has at least five verified relevant primary or reliable sources. Distinguish reported facts, analytical judgments, unknowns and actions; do not fabricate sources, dates or opportunities.

## Data contract
`latest.json` and `archive/YYYY-MM-DD.json` share schemaVersion 1. Root keys: date (KST YYYY-MM-DD), asOf (ISO timestamp), edition (정규판 or 창간 프리뷰), status (regular or preview), targetMinutes (19), note (scope and limitations), sources (object keyed by source ID, each {date,title,url}), profiles (array of exactly 12 objects {slug,role,name,headline,sourceIds,sections}, sections array of six {title,body} objects; body is plain text with newline-separated paragraphs). Preserve profile slugs and order: academic, mentor, executive, founder, author, educator, creative, tech, health, professional, next-chapter, portfolio. Reader accepts ?profile=slug&date=YYYY-MM-DD. Do not put HTML in bodies. No new data means explicitly say so; use verified older context when appropriate.

## Publication QA
Validate 12 unique slugs, six ordered sections per profile, relevant resolvable HTTP(S) sources, dates, character counts, distinct analysis and action items. Do not mark an abbreviated edition regular. Write dated archive first, then latest.json with identical validated content. On 2026-12-07, replace the existing preview archive with the full regular edition once ready. Preserve existing valid edition on failure and report incomplete work. Do not edit unrelated pages.

## Profile-first delivery (2026-12-07)
KeepExpert's primary product is the digital profile. Daily Brief is a supplementary service reached from each expert profile's existing menu, not from the main homepage or gallery. Fixed reader pages: `/expert/demos/{slug}/brief.html` for all 12 slugs, plus `/expert/bycho/brief.html` (academic) and `/expert/mjsong/brief.html` (mentor). These share `expert/brief/profile.js` and `profile.css` and load the same existing latest/archive JSON. Date selection accepts `?date=YYYY-MM-DD`. Legacy `/expert/brief/?profile=slug` URLs redirect to the corresponding reader (preserving valid date and supported showcase context). Daily publishing must only update JSON and archives; do not regenerate the reader pages or reintroduce homepage promotion.
