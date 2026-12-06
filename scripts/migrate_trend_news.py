"""Publish KeepTrend/KeepNews at short routes, preserving old entry points.

Run once or re-run safely after migration. Existing new-route content wins;
legacy HTML is a redirect and legacy data/assets stay available for old clients.
"""
from pathlib import Path
import html
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
ROUTES = {"keeptrend": "trend", "keepnews": "news"}
TEXT_EXTENSIONS = {".html", ".js", ".css", ".json", ".svg", ".md"}
DESCRIPTIONS = {
    "trend/index.html": "매일 5분, 퀴즈와 뉴스와 책으로 세상의 변화를 읽습니다.",
    "trend/2027/index.html": "베스트셀러와 공개 자료로 읽는 2027년의 변화. 트렌드 해설과 생활 속 실천 아이디어를 만나보세요.",
    "trend/jokes/index.html": "매일 즐기는 아재개그와 넌센스 퀴즈. 정답을 확인하고 마음에 드는 개그를 보관하세요.",
    "news/index.html": "지난 24시간, 꼭 알아야 할 세계 뉴스. 출처와 함께 읽는 KeepNews의 아침 브리핑.",
}


def rewrite_links(text):
    # Restrict replacements to path segments; retain localStorage keys and brands.
    for old, new in ROUTES.items():
        text = text.replace(old + "/", new + "/")
    return text


def metadata(text, path):
    route = "/" + path.as_posix().removesuffix("index.html")
    url = "https://keep121.co.kr" + route
    title = html.unescape(re.search(r"<title>(.*?)</title>", text, re.S)[1])
    brand = "KeepTrend" if path.parts[0] == "trend" else "KeepNews"
    desc = DESCRIPTIONS.get(path.as_posix(), title)
    # Pages currently have no canonical/OG metadata; make reruns deterministic.
    text = re.sub(r'<link\b(?=[^>]*\brel=[\"\']canonical[\"\'])[^>]*>', "", text, flags=re.I)
    text = re.sub(r'<meta\b(?=[^>]*\bproperty=[\"\']og:(?:url|title|description|site_name|type|locale)[\"\'])[^>]*>', "", text, flags=re.I)
    tags = [f'<link rel="canonical" href="{url}">']
    for prop, value in {"type": "website", "url": url, "title": title, "description": desc, "site_name": brand, "locale": "ko_KR"}.items():
        tags.append(f'<meta property="og:{prop}" content="{html.escape(value, quote=True)}">')
    return text.replace("</head>", "\n" + "\n".join(tags) + "\n</head>", 1)


def redirect(destination, brand):
    safe = html.escape(destination, quote=True)
    canonical = "https://keep121.co.kr" + safe
    return f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{brand} | 새 주소로 이동</title>
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="{canonical}">
<meta http-equiv="refresh" content="0;url={safe}">
<style>body{{max-width:40rem;margin:12vh auto;padding:1.5rem;font:1rem/1.7 system-ui,sans-serif;color:#14213d}}a{{color:#23306b}}</style>
</head><body><h1>{brand}</h1><p>사이트 주소가 변경되었습니다. 새 주소로 이동합니다.</p>
<p><a id="destination" href="{safe}">{brand} 계속 이용하기</a></p>
<script>(()=>{{const target={json.dumps(destination)}+location.search+location.hash;document.getElementById('destination').href=target;location.replace(target)}})();</script>
</body></html>
'''


def preserve_news_publisher_compatibility(text):
    # A scheduled external publisher may still commit to keepnews/. Read both
    # data endpoints until that publisher has been migrated, choosing fresh data.
    archive = '''async function refreshArchiveIndex(){
const results=await Promise.allSettled(['archive/index.json','../keepnews/archive/index.json'].map(async path=>{const resp=await fetch(path,{cache:'no-store'});if(!resp.ok)throw Error('not found');const data=await resp.json();if(!Array.isArray(data.dates))throw Error('invalid archive');return data}));
for(const result of results){if(result.status!=='fulfilled')continue;const data=result.value;for(const v of data.dates)addDate(v);if(validDate(data.latest)&&data.dates.includes(data.latest)&&(!latestKnown||data.latest>latestKnown))latestKnown=data.latest}updateEditionNav();
}
'''
    edition = '''async function getEdition(path){
// Both paths are public copies of this service; prefer the newer valid issue.
// Stable ties retain the canonical /news/ source, listed first.
const expected=path.match(/^archive\\/(\\d{4}-\\d{2}-\\d{2})\\.json$/)?.[1];
const results=await Promise.allSettled([path,'../keepnews/'+path].map(async source=>{const resp=await fetch(source,{cache:'no-store'});if(!resp.ok)throw Error('not found');const x=await resp.json();if(!x||!validDate(x.edition)||!Array.isArray(x.articles)||!Number.isFinite(Date.parse(x.updatedAt))||(expected&&x.edition!==expected))throw Error('invalid edition');return x}));
const issues=results.filter(r=>r.status==='fulfilled').map(r=>r.value);if(!issues.length)throw Error('not found');issues.sort((a,b)=>b.edition.localeCompare(a.edition)||Date.parse(b.updatedAt)-Date.parse(a.updatedAt));return issues[0];
}
'''
    text = re.sub(r"async function refreshArchiveIndex\(\).*?\n(?=function alertEdition)", lambda _: archive, text, flags=re.S)
    text = re.sub(r"async function getEdition\(path\).*?\n(?=async function load)", lambda _: edition, text, flags=re.S)
    return text


def main():
    count = 0
    for old, new in ROUTES.items():
        source, destination = ROOT / old, ROOT / new
        if not destination.exists():
            shutil.copytree(source, destination)
        for file in sorted(destination.rglob("*")):
            if not file.is_file() or file.suffix.lower() not in TEXT_EXTENSIONS:
                continue
            text = rewrite_links(file.read_text(encoding="utf-8"))
            if file.relative_to(ROOT).as_posix() == "news/index.html":
                text = preserve_news_publisher_compatibility(text)
            if file.suffix == ".html":
                text = metadata(text, file.relative_to(ROOT))
                relative = file.relative_to(destination)
                target = "/" + new + "/" + relative.as_posix()
                if target.endswith("index.html"):
                    target = target.removesuffix("index.html")
                legacy = source / relative
                legacy.parent.mkdir(parents=True, exist_ok=True)
                legacy.write_text(redirect(target, "KeepTrend" if new == "trend" else "KeepNews"), encoding="utf-8")
                count += 1
            file.write_text(text, encoding="utf-8")

    script = ROOT / "scripts/keeptrend_weekly_news.py"
    text = script.read_text(encoding="utf-8")
    previous = 'Path("keeptrend/weekly-news.json").write_text(json.dumps({"updated":now.date().isoformat(),"items":items[:5]},ensure_ascii=False,indent=2)+"\\n",encoding="utf-8")'
    replacement = '''payload=json.dumps({"updated":now.date().isoformat(),"items":items[:5]},ensure_ascii=False,indent=2)+"\\n"
# The short route is canonical. Keep the former data endpoint compatible.
for output in ("trend/weekly-news.json", "keeptrend/weekly-news.json"):
    Path(output).write_text(payload,encoding="utf-8")'''
    text = text.replace(previous, replacement)
    script.write_text(text, encoding="utf-8")
    workflow = ROOT / ".github/workflows/keeptrend-weekly.yml"
    text = workflow.read_text(encoding="utf-8")
    text = text.replace("git add keeptrend/weekly-news.json", "git add trend/weekly-news.json keeptrend/weekly-news.json")
    workflow.write_text(text, encoding="utf-8")
    notes = ROOT / "docs/keeptrend-routes.md"
    notes.write_text('''# KeepTrend / KeepNews short routes

- KeepTrend: `/trend/`, `/trend/2027/`, `/trend/jokes/`.
- KeepNews: `/news/`; issue links retain `?date=YYYY-MM-DD`.
- Brand names, quiz history, saved-news keys, content and service design remain unchanged.
- The previous `/keeptrend/` and `/keepnews/` HTML entry points redirect with query strings and fragments. Canonical metadata points at the new URLs. This is a static-host HTML/JavaScript redirect, not an HTTP 301.
- Existing non-HTML assets and JSON remain at legacy paths for older consumers.
- The weekly GitHub workflow writes `trend/weekly-news.json` plus its compatibility copy `keeptrend/weekly-news.json`.
- KeepNews reads canonical and legacy issue JSON in parallel and selects the newest valid edition, then `updatedAt`; equal copies prefer the new path. Archive date lists are combined. This allows an external publisher still writing `keepnews/` to continue reaching the new site.
- External KeepNews automation configuration was not verified or changed by this migration. Future publishers should write `news/latest.json` and `news/archive/`, retaining compatibility copies if older clients depend on them.
- Re-run `python scripts/migrate_trend_news.py` safely; existing new-route content is preserved and legacy HTML redirects are regenerated.
''', encoding="utf-8")
    print(f"Migrated {len(ROUTES)} services; {count} legacy HTML entry points redirect with query/fragment preservation.")


if __name__ == "__main__":
    main()
