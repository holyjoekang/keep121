"""Integrate independent Keep services; retain readable legacy redirects."""
from pathlib import Path
import html
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]

def write(path, text):
    path.write_text(text, encoding="utf-8", newline="\n")

def clean_paths(text):
    for old, new in (("keephome/", "home/"), ("keepnews/", "news/"), ("keeptrend/", "trend/")):
        text = text.replace(old, new)
    return text

def shared_navigation():
    path = ROOT / "data/site.json"
    data = json.loads(clean_paths(path.read_text(encoding="utf-8")))
    def visit(value):
        if isinstance(value, dict):
            if value.get("href") == "related.html#keeptrend":
                value["href"] = "trend/"
            for key, child in value.items():
                visit(child)
        elif isinstance(value, list):
            for child in list(value):
                visit(child)
            if any(isinstance(x, dict) and x.get("href") == "signal/" for x in value):
                if not any(isinstance(x, dict) and x.get("href") == "rosha/" for x in value):
                    value.append({"href": "rosha/", "label": "KeepRosha · 로샤 마음 노트"})
            home = next((x for x in value if isinstance(x, dict) and x.get("href") == "home/"), None)
            if home and not any(isinstance(x, dict) and x.get("href") == "expert/" for x in value):
                value.insert(value.index(home) + 1, {"href": "expert/", "label": "KeepExpert · 전문가 홈페이지"})
    visit(data)
    write(path, json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    for path in (ROOT / "content/pages").glob("*.html"):
        text = path.read_text(encoding="utf-8")
        changed = clean_paths(text)
        if changed != text:
            write(path, changed)
    path = ROOT / "content/pages/related.html"
    text = path.read_text(encoding="utf-8")
    text = text.replace("나를 담는 공간, 나를 키우는 공간.", "좋아하는 것들로 채우는, 나만의 집.")
    text = text.replace("Joyhouse 경험을 바탕으로 경력과 지식, 일상, 미래를 담는 맞춤형 개인 홈페이지 제작 서비스입니다. 현재 파일럿 단계입니다.", "Joyhouse처럼 서재와 여행, 취미와 가족, 나만의 프로젝트를 자유롭게 담습니다. 공간 구성부터 디자인까지 한 사람의 취향에 맞춰 만드는 매우 개인적인 홈페이지입니다.")
    home_start = text.index('<article class="related-card" id="keephome">')
    home_end = text.index('</article>', home_start) + len('</article>')
    home = text[home_start:home_end].replace('<span>개인 브랜드</span>', '<span>취향과 삶의 기록</span>')
    text = text[:home_start] + home + text[home_end:]
    if 'id="keepexpert"' not in text:
        expert = '''<article class="related-card" id="keepexpert"><div class="related-art trend" style="background:#112d3b"><span>EXPERTISE &amp; OPPORTUNITY</span><svg viewBox="0 0 300 150" aria-hidden="true"><rect x="60" y="20" width="180" height="114" rx="9" fill="#fff" opacity=".95"/><circle cx="104" cy="65" r="23" fill="#d7bc86"/><g stroke="#18384a" stroke-width="5" stroke-linecap="round"><path d="M145 48h64M145 64h48M145 80h57M84 106h125"/></g></svg></div><div class="related-card-body"><div class="related-lock"><svg class="related-ci" viewBox="0 0 48 48" aria-hidden="true" width="54" height="54"><path d="M12 40V22a12 12 0 0 1 24 0v18" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M18 27h12M18 33h9" fill="none" stroke="#F2A541" stroke-width="3.2" stroke-linecap="round"/></svg><h3>KeepExpert</h3></div><h4>쌓아온 전문성을, 다음 기회로.</h4><p>디지털 이력서를 기반으로 경력·논문·강의·실적을 보여주는 전문가 홈페이지를 만듭니다. 12가지 디자인과 편집 체험을 제공하며, 전문가 네트워크 연계는 향후 확장할 계획입니다.</p><div class="related-tags"><span>전문가 홈페이지</span><span>디지털 이력서</span><span>전문성 브랜딩</span></div><div class="related-actions"><a class="btn btn-primary" href="expert/">사이트 바로가기</a></div></div></article>'''
        text = text[:home_start + len(home)] + expert + text[home_start + len(home):]
    write(path, text)
    for name in ("compact_goodnews_button.py", "refresh_goodnews_ui.py"):
        path = ROOT / "scripts" / name
        write(path, path.read_text(encoding="utf-8").replace('keepnews/', 'news/'))
    path = ROOT / "README.md"
    text = clean_paths(path.read_text(encoding="utf-8"))
    if "## 2026-12-06 서비스 분리와 주소 정리" not in text:
        text += '''\n## 2026-12-06 서비스 분리와 주소 정리\n\n- [KeepHome](https://keep121.co.kr/home/) — Joyhouse처럼 취향과 삶을 자유롭게 담는 맞춤 개인 홈페이지.\n- [KeepExpert](https://keep121.co.kr/expert/) — 디지털 이력서 기반 전문가 홈페이지, 12개 디자인·편집 체험. 네트워크 연계는 계획 단계.\n- [KeepTrend](https://keep121.co.kr/trend/), [KeepNews](https://keep121.co.kr/news/) — 주소에서 Keep 접두어만 제거, 화면 브랜드 유지.\n- 이전 HTML 주소는 query/hash를 보존하며 새 주소로 이동합니다. 기존 자산 주소는 호환성을 위해 유지합니다. GitHub Pages 정적 호스팅이므로 HTTP 301 대신 HTML/JavaScript 리디렉션입니다.\n- `/keephome/`는 `/home/`으로, 기존 전문가 샘플·템플릿·개별 프로필은 `/expert/` 하위로 연결합니다.\n- 생성·통합: `scripts/build_home_service.py`, `scripts/build_expert_service.py`, `scripts/integrate_service_routes.py`. 기존 HTML 리디렉션 설치는 통합 스크립트에 `--legacy` 인자를 사용합니다.\n'''
    write(path, text)

def legacy_home():
    for path in sorted((ROOT / "keephome").rglob("*.html")):
        rel = path.relative_to(ROOT / "keephome").as_posix()
        if rel == "index.html":
            destination, brand = "/home/", "KeepHome"
        else:
            destination, brand = "/expert/" + rel, "KeepExpert"
            if destination.endswith("/index.html"):
                destination = destination[:-10]
        canonical = "https://keep121.co.kr" + destination
        title = brand + " | 새 주소로 이동"
        text = f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="{canonical}">
<meta http-equiv="refresh" content="0;url={destination}"><meta property="og:title" content="{brand}"><meta property="og:url" content="{canonical}">
<style>body{{max-width:40rem;margin:12vh auto;padding:1.5rem;font:1rem/1.7 system-ui,sans-serif;color:#14213d}}a{{color:#23306b}}</style></head>
<body><h1>{brand}</h1><p>사이트 주소가 변경되었습니다. 새 주소로 이동합니다.</p><p><a id="destination" href="{html.escape(destination)}">{brand} 계속 이용하기</a></p>
<script>(()=>{{const target={json.dumps(destination)}+location.search+location.hash;document.getElementById('destination').href=target;location.replace(target)}})();</script></body></html>
'''
        write(path, text)

if __name__ == "__main__":
    shared_navigation()
    if "--legacy" in sys.argv:
        legacy_home()
    print("Integrated service navigation" + (" and legacy Home redirects" if "--legacy" in sys.argv else ""))
