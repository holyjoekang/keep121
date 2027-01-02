#!/usr/bin/env python3
"""KeepNews 자동화 보강: 마감 전 발행 차단, 후보 수집 워크플로, 운영 지침."""
from pathlib import Path

root = Path(__file__).resolve().parent.parent

def sub(name, old, new):
    p = root / name
    t = p.read_text()
    if new not in t:
        assert old in t, (name, old)
        p.write_text(t.replace(old, new, 1))

sub("scripts/keepnews_publish.py", "found = {",
    'if datetime.now(timezone.utc) < datetime.fromisoformat(date + "T06:00:00+09:00"):\n'
    '    sys.exit(f"{date} 06:00 KST 이전에는 발행하지 않습니다.")\nfound = {')
sub("scripts/sync_menu_readmes.py", '"scripts/refresh_goodnews": "news",',
    '"scripts/refresh_goodnews": "news",\n    "scripts/keepnews_": "news",')

(root / ".github/workflows/keepnews-candidates.yml").write_text("""name: KeepNews candidates
on:
  schedule:
    - cron: '2 21 * * *' # 06:02 KST
  workflow_dispatch:
permissions:
  contents: write
concurrency:
  group: keepnews-candidates
jobs:
  collect:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: python3 scripts/keepnews_collect.py "$(TZ=Asia/Seoul date +%F)" --out news/candidates.json
      - run: |
          git config user.name github-actions[bot]
          git config user.email 41898282+github-actions[bot]@users.noreply.github.com
          git add news/candidates.json
          git diff --cached --quiet && exit 0
          git commit -m "news: collect KeepNews candidates"
          git pull --rebase
          git push
""")

# 빈 수집 결과가 기존 후보를 덮지 않도록
sub("scripts/keepnews_collect.py", "    out = json.dumps(",
    '    if len(items) < 50:\n        sys.exit("수집 결과가 너무 적습니다. 피드 접속을 확인하세요.")\n    out = json.dumps(')

doc = root / "docs/keepnews-archive.md"
text = doc.read_text().split("- 수집·발행:")[0]
doc.write_text(text + """
## 매일 발행 절차 (발행 에이전트 필수)

1. 06:00 KST 이후에 시작한다. 사전판은 만들지 않는다.
2. 후보는 `news/candidates.json`(06:02 KST 자동 수집, RSS 발행시각)을 쓴다. 당일 06:00 이전 24시간 항목이 아니거나 파일이 없으면 `python3 scripts/keepnews_collect.py DATE --out news/candidates.json`을 실행한다.
3. `publishedAt`, `url`, `source`는 후보 값을 그대로 쓴다. 검색으로 시각을 다시 확인하지 못했다는 이유로 제외하지 않는다.
4. 일반 뉴스 약 20건, GoodNews 5건 이상(`good: true`는 참고용)을 고른다. 요약은 원문에서 확인한 사실만 쓴다.
5. `python3 scripts/keepnews_publish.py DATE news/candidates.json picks.json`으로 발행한다. 스크립트를 실행할 수 없으면 같은 스키마로 `news/latest.json`, `news/archive/DATE.json`, `news/archive/index.json`을 함께 갱신한다.
""")
sub("AGENTS.md", "## 메뉴별 README 관리",
    "## KeepNews 발행\n\n`docs/keepnews-archive.md`의 \"매일 발행 절차\"를 따른다.\n\n## 메뉴별 README 관리")
