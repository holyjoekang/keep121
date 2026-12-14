"""Shared, idempotent Christmas treatment for the active service landing pages.

Generators call apply_file after writing their normal output. Service content,
navigation, data, and legacy redirect pages remain owned by their usual builders.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = "snowglobe-20261215"
SCENE_LABELS = {
    'signal': '기회를 연결하는 유리 스노우볼. 눈 내리는 트리 주위를 산타와 루돌프가 돌아갑니다.',
    'expert': '전문가의 성장을 축하하는 유리 스노우볼. 눈 내리는 트리 주위를 산타와 루돌프가 돌아갑니다.',
    'home': '작은 집과 트리를 담은 유리 스노우볼. 산타와 루돌프가 눈 속을 여행합니다.',
    'news': '따뜻한 소식을 전하는 유리 스노우볼. 산타와 루돌프가 눈 속을 여행합니다.',
    'trend': '호기심을 선물하는 유리 스노우볼. 눈 내리는 트리 주위를 산타와 루돌프가 돌아갑니다.',
    'jokes': '웃음과 선물을 담은 유리 스노우볼. 산타와 루돌프가 눈 속을 여행합니다.',
}
ASSETS = (
    f'<link rel="stylesheet" href="/assets/css/holiday-3d.css?v={VERSION}">'
    f'<link rel="stylesheet" href="/assets/css/holiday-landings.css?v={VERSION}">'
    f'<script type="module" src="/assets/js/holiday-3d.js?v={VERSION}"></script>'
)


def scene(service, label):
    label = SCENE_LABELS.get(service, label)
    return (f'<div class="kh-scene" data-holiday-scene="{service}" role="group" '
            f'aria-label="{label}">'
            '<div class="kh-fallback" aria-hidden="true">'
            '<span class="kh-fallback-star">✦</span><span class="kh-fallback-tree"></span>'
            '<span class="kh-fallback-gift"></span><span class="kh-fallback-snow"></span>'
            '</div></div>')


def greeting(text):
    return ('<p class="kh-kicker"><span aria-hidden="true">✦</span> CHRISTMAS EDITION'
            f'<span class="kh-greeting">{text}</span></p>')


def block(html, start, tag):
    """Return the complete balanced div/section beginning at an observed marker."""
    begin = html.index(start)
    level = 0
    for match in re.finditer(rf'</?{tag}\b[^>]*>', html[begin:]):
        level += -1 if match.group().startswith('</') else 1
        if level == 0:
            return html[begin:begin + match.end()]
    raise ValueError(f'Unclosed {tag}: {start}')


def decorate(html, service):
    marker = f'data-holiday-hero="{service}"'
    if marker not in html:
        if service == 'signal':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<div data-cm="hero">', greeting('새로운 기회가 찾아오는 계절') + '<div data-cm="hero">', 1)
            html = html.replace('<div class="hero-visual">', '<div class="hero-visual">' + scene(service, '기회를 연결하는 크리스마스 3D 트리'), 1)
        elif service == 'expert':
            html = html.replace('data-kx-v3 data-commercial', f'data-kx-v3 data-commercial {marker}', 1)
            html = html.replace('<p class="overline">전문가 디지털 프로필</p>', greeting('당신의 전문성이 빛나는 계절'), 1)
            original = block(html, '<div class="profile-stage"', 'div')
            visual = ('<div class="kh-expert-visual">' + scene(service, '전문가의 성장을 기념하는 크리스마스 3D 트리')
                      + original + '</div>')
            html = html.replace(original, visual, 1)
        elif service == 'home':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<p class="eyebrow">YOUR LIFE, YOUR OWN LITTLE WORLD</p>', greeting('당신의 작은 집에, 메리 크리스마스'), 1)
            original = block(html, '<div class="garden-wrap">', 'div')
            visual = ('<div class="garden-wrap kh-home-world">'
                      '<p class="kh-world-label">HOME FOR CHRISTMAS</p>'
                      + scene(service, '눈 내리는 나만의 집과 크리스마스 트리')
                      + '<nav class="kh-room-links" aria-label="나의 공간 찾아보기">'
                      '<a href="#story">나의 이야기</a><a href="#room-library">서재와 글</a>'
                      '<a href="#room-work">작업실</a><a href="#room-travel">여행의 기억</a>'
                      '<a href="#studio">작은 실험</a></nav>'
                      '<p class="garden-caption">좋아하는 것들이 모여, 가장 따뜻한 나의 공간.</p></div>')
            html = html.replace(original, visual, 1)
        elif service == 'news':
            hero = (f'<section class="kh-news-hero" {marker} aria-labelledby="kh-news-title">'
                    '<div class="kh-news-copy">' + greeting('세상을 따뜻하게')
                    + '<h1 id="kh-news-title">소식에도 온기가<br>필요한 계절.</h1>'
                    '<p>오늘의 주요 뉴스와 마음을 밝히는 GoodNews를 만나세요.</p>'
                    '<a class="kh-news-link" href="#good-news">따뜻한 뉴스 읽기 <span aria-hidden="true">↗</span></a></div>'
                    + scene(service, '따뜻한 소식을 전하는 크리스마스 3D 트리') + '</section>')
            html = html.replace('<main class="wrap">', '<main class="wrap">' + hero, 1)
        elif service == 'trend':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<span class="eyebrow">STAY CURIOUS · 5 MINUTES</span>', greeting('호기심을 선물하는 크리스마스'), 1)
            original = block(html, '<figure class="trend-hero-photo">', 'figure')
            html = html.replace(original, scene(service, '호기심과 배움을 선물하는 크리스마스 3D 트리'), 1)
        elif service == 'jokes':
            html = html.replace('<section class="jhero">', f'<section class="jhero" {marker}>', 1)
            html = html.replace('<span class="eyebrow">KEEP TREND · 방문할 때마다 새 개그</span>', greeting('웃음을 선물하는 크리스마스'), 1)
            original = block(html, '<figure class="jhero-art"', 'figure')
            html = html.replace(original, '<div class="kh-jokes-visual">' + scene(service, '웃음과 선물이 가득한 크리스마스 3D 트리') + original + '</div>', 1)
        else:
            raise ValueError(f'Unknown service: {service}')
    # The commercial generator may rebuild only the copy while preserving the hero.
    if service == 'signal' and marker in html:
        hero = block(html, '<section class="hero"', 'section')
        if 'kh-kicker' not in hero:
            html = html.replace('<div data-cm="hero">', greeting('새로운 기회가 찾아오는 계절') + '<div data-cm="hero">', 1)
        if 'data-holiday-scene="signal"' not in hero:
            html = html.replace('<div class="hero-visual">', '<div class="hero-visual">' + scene(service, '기회를 연결하는 크리스마스 3D 트리'), 1)
    if marker not in html:
        raise ValueError(f'No landing hero found for {service}')
    if '</head>' in html and '/assets/css/holiday-landings.css' not in html:
        html = html.replace('</head>', ASSETS + '</head>', 1)
    html = re.sub(
        r'(/assets/(?:css/holiday-(?:3d|landings)\.css|js/holiday-3d\.js))(?:\?[^\"]*)?(?=\")',
        lambda match: f'{match.group(1)}?v={VERSION}', html,
    )
    html = re.sub(
        rf'(<div\b(?=[^>]*data-holiday-scene="{service}")[^>]*\baria-label=")[^"]*(")',
        lambda match: match.group(1) + SCENE_LABELS[service] + match.group(2), html,
    )
    return html


def apply_file(path, service):
    path = Path(path)
    old = path.read_text(encoding='utf-8')
    new = decorate(old, service)
    if new != old:
        path.write_text(new, encoding='utf-8')


if __name__ == '__main__':
    for relative, service in [
        ('signal/index.html', 'signal'), ('expert/landing.html', 'expert'),
        ('expert/index.html', 'expert'), ('home/index.html', 'home'),
        ('news/index.html', 'news'), ('trend/index.html', 'trend'),
        ('trend/jokes/index.html', 'jokes'),
    ]:
        apply_file(ROOT / relative, service)
        print(f'Christmas theme: {relative}')
