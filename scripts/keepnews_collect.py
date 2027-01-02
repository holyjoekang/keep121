#!/usr/bin/env python3
"""KeepNews 후보 수집: RSS 발행시각 기준 24시간(전날 06:00~당일 06:00 KST).
usage: keepnews_collect.py [YYYY-MM-DD] [--out file.json]"""
import argparse, html, json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

KST = timezone(timedelta(hours=9))
YNA = "https://www.yna.co.kr/rss/%s.xml"
BBC = "https://feeds.bbci.co.uk/%s/rss.xml"
GDN = "https://www.theguardian.com/%s/rss"
FEEDS = [("연합뉴스", YNA % s) for s in ("politics", "economy", "industry", "society", "local", "international", "culture", "health", "sports", "northkorea")]
FEEDS += [("BBC", BBC % s) for s in ("news/world", "news/business", "news/technology", "news/science_and_environment", "news/health", "sport")]
FEEDS += [("The Guardian", GDN % s) for s in ("world", "business", "technology", "science", "society", "environment", "world/series/the-upside")]
FEEDS += [("Good News Network", "https://www.goodnewsnetwork.org/feed/")]
GOOD = re.compile(r"구조했|목숨 구|살렸|기부|성금|선행|나눔|의인|온정|헌혈|장기기증|봉사|rescue|saved|donat|volunteer|breakthrough|recover|kindness|hero", re.I)

def fetch(feed):
    source, url = feed
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (KeepNews RSS reader)"})
        root = ET.fromstring(urllib.request.urlopen(req, timeout=20).read())
    except Exception as e:
        return url, [], str(e)
    rows = []
    for it in root.iter("item"):
        get = lambda k: (it.findtext(k) or "").strip()
        try:
            raw = get("pubDate")
            when = parsedate_to_datetime(raw) if raw else datetime.fromisoformat(get("{http://purl.org/dc/elements/1.1/}date").replace("Z", "+00:00"))
            if when.tzinfo is None:
                continue
        except ValueError:
            continue
        desc = re.sub(r"<[^>]+>", " ", html.unescape(get("description")))
        rows.append({"source": source, "feed": url, "title": html.unescape(get("title")), "url": get("link"),
                     "publishedAt": when.astimezone(KST).isoformat(), "desc": " ".join(desc.split())[:400]})
    return url, rows, None

def main():
    p = argparse.ArgumentParser()
    p.add_argument("date", nargs="?", default=datetime.now(KST).date().isoformat())
    p.add_argument("--out")
    a = p.parse_args()
    end = datetime.fromisoformat(a.date + "T06:00:00+09:00")
    start = end - timedelta(days=1)
    items, seen = [], set()
    with ThreadPoolExecutor(8) as pool:
        for url, rows, err in pool.map(fetch, FEEDS):
            if err:
                print("FAIL", url, err, file=sys.stderr)
            for r in rows:
                if start <= datetime.fromisoformat(r["publishedAt"]) < end and r["url"] not in seen:
                    seen.add(r["url"])
                    r["good"] = r["source"] == "Good News Network" or "upside" in r["feed"] or bool(GOOD.search(r["title"]))
                    items.append(r)
    print(f"{a.date}: {len(items)} items, good candidates {sum(i['good'] for i in items)}", file=sys.stderr)
    if len(items) < 50:
        sys.exit("수집 결과가 너무 적습니다. 피드 접속을 확인하세요.")
    out = json.dumps(items, ensure_ascii=False, indent=1)
    open(a.out, "w").write(out) if a.out else print(out)

if __name__ == "__main__":
    main()
