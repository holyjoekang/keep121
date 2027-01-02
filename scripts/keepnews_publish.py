#!/usr/bin/env python3
"""수집 결과 + 편집 선택(picks)으로 news 발행판 갱신.
usage: keepnews_publish.py DATE candidates.json picks.json
picks: {"note": str, "picks": [[url, category, title, summary, why], ...]}
URL·매체·발행시각은 수집 데이터에서 가져온다. 기존 당일 기사는 유지한다."""
import json, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "news"
date, cand, picks = sys.argv[1:4]
if datetime.now(timezone.utc) < datetime.fromisoformat(date + "T06:00:00+09:00"):
    sys.exit(f"{date} 06:00 KST 이전에는 발행하지 않습니다.")
found = {i["url"]: i for i in json.load(open(cand))}
spec = json.load(open(picks))
path = root / "archive" / f"{date}.json"
old = json.loads(path.read_text()) if path.exists() else {"articles": []}
arts = old["articles"]
urls = {a["url"] for a in arts}
count = {True: 0, False: 0}
for a in arts:
    count[a["category"] == "goodnews"] += 1
for url, cat, title, summary, why in spec["picks"]:
    if url in urls:
        continue
    src, good = found[url], cat == "goodnews"
    count[good] += 1
    n = count[good]
    arts.append({"id": f"{date.replace('-', '')}-{'good-' if good else ''}{n:02d}", "category": cat, "title": title,
                 "summary": summary, "why": why, "source": src["source"], "url": url,
                 "publishedAt": src["publishedAt"], "popularity": None, "related": []})
end = datetime.fromisoformat(date + "T06:00:00+09:00")
edition = {"edition": date, "updatedAt": datetime.now(timezone(timedelta(hours=9))).isoformat(timespec="seconds"),
           "windowStart": (end - timedelta(days=1)).isoformat(), "windowEnd": end.isoformat(),
           "note": f"{spec['note']} 일반 뉴스 {count[False]}건, GoodNews {count[True]}건.", "articles": arts}
text = json.dumps(edition, ensure_ascii=False, indent=1) + "\n"
path.write_text(text)
index = json.loads((root / "archive/index.json").read_text())
index["dates"] = sorted(set(index["dates"]) | {date}, reverse=True)
index["latest"] = index["dates"][0]
(root / "archive/index.json").write_text(json.dumps(index, indent=2) + "\n")
if index["latest"] == date:
    (root / "latest.json").write_text(text)
print(count)
