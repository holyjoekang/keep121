"""Regenerate the accessible KeepHome guide and its home directory from rooms.json. Requires Pillow."""
import json
from html import escape
from pathlib import Path
from urllib.parse import urljoin

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "home"
GUIDE = HOME / "joyhouse"
ORIGINAL = "https://holyjoekang.github.io/joyhouse/"
PUBLIC = "https://keep121.co.kr/home/joyhouse/"
pages = json.loads((GUIDE / "rooms.json").read_text("utf-8"))


def live(path, label, style="text-link"):
    url = escape(urljoin(ORIGINAL, path), quote=True)
    return f'<a class="{style}" href="{url}" target="_blank" rel="noopener noreferrer">{escape(label)} <span aria-hidden="true">↗</span><span class="sr-only"> (새 창)</span></a>'


def prompt(key, title, copy):
    return f'''<div class="prompt-panel" data-prompt="{key}">
            <h3>{escape(title)}</h3>
            <pre><code>{escape(copy)}</code></pre>
            <button type="button" class="copy-prompt" hidden>프롬프트 복사</button>
            <span class="copy-status" role="status"></span>
          </div>'''


def build_detail(i, page):
    name = escape(page["name"])
    slug = page["slug"]
    title = f"{name} · Joyhouse 공간 안내 | KeepHome"
    desc = escape(page["brief"])
    chapters = []
    for heading, body, path, label in page["features"]:
        chapters.append(f'''<article>
              <h3>{escape(heading)}</h3>
              <p>{escape(body)}</p>
              {live(path, label)}
            </article>''')
    related = ""
    if page.get("extra"):
        links = "\n".join(live(path, label) for label, path in page["extra"])
        related = f'<nav class="guide-related" aria-label="함께 둘러볼 실제 공간">{links}</nav>'
    checks = "\n".join(f"<li>{escape(c)}</li>" for c in page["check"])
    prev_page = pages[i - 1] if i else None
    next_page = pages[i + 1] if i + 1 < len(pages) else None
    previous = f'<a href="{prev_page["slug"]}.html">← 이전 공간 · {prev_page["name"]}</a>' if prev_page else '<a href="../#joyhouse">← 전체 공간 보기</a>'
    following = f'<a href="{next_page["slug"]}.html">다음 공간 · {next_page["name"]} →</a>' if next_page else '<a href="../#studio">내 공간 구상하기 →</a>'
    caption = ('Joyhouse 정원의 실제 입구 그림' if slug == "garden" else 'Joyhouse 수채화 사이트맵의 공간 그림')
    image_path = "../assets/garden.webp" if slug == "garden" else f"images/{slug}.webp"
    width, height = Image.open(GUIDE / image_path).size
    content = f'''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#173c35">
  <link rel="canonical" href="{PUBLIC}{slug}.html">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="KeepHome">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{PUBLIC}{slug}.html">
  <meta property="og:image" content="{urljoin(PUBLIC, image_path)}">
  <meta property="og:image:alt" content="{escape(page['imgAlt'])}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&amp;family=Noto+Serif+KR:wght@400;600;700&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../style.css">
  <link rel="stylesheet" href="guide.css">
  <script defer src="guide.js"></script>
</head>
<body class="guide-page" data-room="{slug}">
  <a class="skip" href="#main">본문 바로가기</a>
  <header class="guide-header"><div class="wrap">
    <a class="guide-brand" href="../" aria-label="KeepHome 홈">KeepHome</a>
    <a class="guide-back" href="../#joyhouse">공간 목록으로</a>
  </div></header>
  <main id="main" class="wrap">
    <nav class="guide-crumb" aria-label="현재 위치">
      <a href="../">KeepHome</a><span aria-hidden="true">/</span>
      <a href="../#joyhouse">Joyhouse 공간 안내</a><span aria-hidden="true">/</span>
      <span aria-current="page">{name}</span>
    </nav>
    <section class="guide-hero" aria-labelledby="guide-title">
      <div class="guide-hero-copy">
        <p class="guide-kicker">{name} · {escape(page["theme"])}</p>
        <h1 id="guide-title">{escape(page["headline"])}</h1>
        <p class="guide-lead">{escape(page["lead"])}</p>
        <div class="guide-hero-links">{live(page["src"], page["label"], "button dark")} <a class="text-link" href="#prompts">프롬프트로 만들기 ↓</a></div>
      </div>
      <figure class="guide-figure">
        <img src="{image_path}" width="{width}" height="{height}" alt="{escape(page["imgAlt"])}">
        <figcaption>{caption}</figcaption>
      </figure>
    </section>
    <div class="guide-layout">
      <div class="guide-article">
        <section class="guide-section" id="features">
          <h2>이 공간에서 할 수 있는 일</h2>
          <div class="feature-list">
            {''.join(chapters)}
          </div>
          {related}
        </section>
        <section class="guide-section" id="prompts">
          <h2>내 홈페이지에 적용하는 프롬프트</h2>
          <p><strong>준비할 자료</strong>　{escape(page["prep"])}</p>
          <p>아래 예시의 대괄호를 내 자료로 바꿔 AI에 입력하세요. 첫 초안을 확인한 뒤 두 번째 요청문으로 다듬을 수 있습니다.</p>
          {prompt("make", "처음 만들 때", page["make"])}
          {prompt("rev", "만든 뒤 수정할 때", page["rev"])}
        </section>
        <section class="guide-section" id="check">
          <h2>완성 화면에서 확인할 점</h2>
          <ul class="check-list">{checks}</ul>
        </section>
      </div>
      <aside class="guide-aside">
        <h2>이 페이지에서</h2>
        <nav aria-label="페이지 목차"><a href="#features">기능과 실제 사례</a><a href="#prompts">제작·수정 프롬프트</a><a href="#check">완성 화면 점검</a></nav>
      </aside>
    </div>
    <nav class="guide-next" aria-label="공간 간 이동">{previous}{following}</nav>
  </main>
  <footer class="guide-footer"><div class="wrap"><a class="guide-brand" href="../">KeepHome</a><a href="../#studio">나의 공간 구상하기</a></div></footer>
</body>
</html>
'''
    (GUIDE / f"{slug}.html").write_text(content, encoding="utf-8", newline="\n")


def build_home():
    cards = []
    for page in pages:
        slug = page["slug"]
        image_path = "assets/garden.webp" if slug == "garden" else f"joyhouse/images/{slug}.webp"
        width, height = Image.open(HOME / image_path).size
        cards.append(f'''<a class="tour-card" href="joyhouse/{slug}.html">
        <img src="{image_path}" width="{width}" height="{height}" loading="lazy" alt="">
        <div class="tour-card-body"><h3>{escape(page["name"])}</h3><p>{escape(page["brief"])}</p><span class="card-arrow" aria-hidden="true">→</span></div>
      </a>''')
    section = f'''<section class="section joyhouse" id="joyhouse" aria-labelledby="joyhouse-title">
  <div class="wrap">
    <div class="tour-intro">
      <p class="eyebrow">Joyhouse 공간 안내</p>
      <h2 id="joyhouse-title">토리의 정원에서 시작하는<br><em>일곱 공간의 집.</em></h2>
      <p>토리아빠의 Joyhouse는 KeepHome의 출발점입니다. 여행 지도에 남긴 베이징의 기억부터 자녀에게 쓴 편지까지, 한 사람이 오래 모아 온 기록이 각자의 방을 얻었습니다.</p>
      <p>궁금한 공간을 열어 실제 기능을 둘러보세요. 내 글과 사진으로 비슷한 공간을 만드는 프롬프트도 함께 담았습니다.</p>
      <div class="tour-intro-links">{live("index.html", "실제 Joyhouse 둘러보기", "button outline")}</div>
    </div>
    <div class="tour-index">
      {''.join(cards)}
    </div>
  </div>
</section>'''
    original = (HOME / "index.html").read_text("utf-8")
    start = original.index('<section class="section joyhouse"')
    end = original.index('<section class="section studio-section"', start)
    home = original[:start] + section + "\n" + original[end:]
    if 'href="joyhouse/guide.css"' not in home:
        home = home.replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="joyhouse/guide.css">', 1)
    if 'href="#joyhouse"' not in home:
        home = home.replace('<a href="#rooms">나의 공간</a>', '<a href="#rooms">나의 공간</a><a href="#joyhouse">Joyhouse 공간 안내</a>', 1)
    (HOME / "index.html").write_text(home, encoding="utf-8", newline="\n")


for i, room in enumerate(pages):
    build_detail(i, room)
build_home()
