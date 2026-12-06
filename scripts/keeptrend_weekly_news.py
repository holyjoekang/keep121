"""Weekly public reading feed. No invented headlines or automatic factual quiz claims."""
import json, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlparse
now=datetime.now(timezone.utc)
items=[]
feeds=[("NASA","https://www.nasa.gov/news-release/feed/","nasa.gov")]
for name,url,domain in feeds:
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"KeepTrend weekly reading/2.0"})
        with urllib.request.urlopen(req,timeout=25) as resp:
            root=ET.fromstring(resp.read())
        for item in root.findall(".//item"):
            title=(item.findtext("title") or "").strip()
            link=(item.findtext("link") or "").strip()
            dt=parsedate_to_datetime(item.findtext("pubDate") or "")
            if dt.tzinfo is None: dt=dt.replace(tzinfo=timezone.utc)
            u=urlparse(link)
            if title and u.scheme=="https" and (u.hostname==domain or (u.hostname or "").endswith("."+domain)) and now-timedelta(days=7)<=dt<=now:
                items.append({"title":title,"url":link,"source":name,"date":dt.date().isoformat()})
    except Exception as exc:
        print(name, str(exc))
if not items:
    raise SystemExit("No verified recent items; existing file kept")
payload=json.dumps({"updated":now.date().isoformat(),"items":items[:5]},ensure_ascii=False,indent=2)+"\n"
# The short route is canonical. Keep the former data endpoint compatible.
for output in ("trend/weekly-news.json", "keeptrend/weekly-news.json"):
    Path(output).write_text(payload,encoding="utf-8")
