"""Shared, idempotent New Year treatment for the active service landing pages.

Generators call apply_file after writing their normal output. Service content,
navigation, data, and legacy redirect pages remain owned by their usual builders.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = "sunrise-20261220"
ASSETS = (
    f'<link rel="stylesheet" href="/assets/css/holiday-landings.css?v={VERSION}">'
    f'<link rel="stylesheet" href="/assets/css/sunrise.css?v={VERSION}">'
    f'<script defer src="/assets/js/sunrise.js?v={VERSION}"></script>'
)


def scene(service):
    return f'<div data-sunrise-slot="{service}"></div>'


def greeting():
    return '<p class="kh-kicker" hidden></p>'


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
        if service == 'money':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>' + scene(service), 1)
            html = html.replace('<div class="intro">', '<div class="intro">' + greeting(), 1)
        elif service == 'stock':
            banner = f'<div class="kh-market" {marker}>' + greeting() + scene(service) + '</div>'
            html = html.replace('<section aria-labelledby="major">', banner + '<section aria-labelledby="major">', 1)
        elif service == 'signal':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<div data-cm="hero">', greeting() + '<div data-cm="hero">', 1)
            html = html.replace('<div class="hero-visual">', '<div class="hero-visual">' + scene(service), 1)
        elif service == 'expert':
            html = html.replace('data-kx-v3 data-commercial', f'data-kx-v3 data-commercial {marker}', 1)
            html = html.replace('<p class="overline">전문가 디지털 프로필</p>', greeting(), 1)
            original = block(html, '<div class="profile-stage"', 'div')
            visual = ('<div class="kh-expert-visual">' + scene(service)
                      + original + '</div>')
            html = html.replace(original, visual, 1)
        elif service == 'home':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<p class="eyebrow">YOUR LIFE, YOUR OWN LITTLE WORLD</p>', greeting(), 1)
            original = block(html, '<div class="garden-wrap">', 'div')
            visual = ('<div class="garden-wrap kh-home-world">'
                      '<p class="kh-world-label">MY LITTLE WORLD</p>'
                      + scene(service)
                      + '<nav class="kh-room-links" aria-label="나의 공간 찾아보기">'
                      '<a href="#story">나의 이야기</a><a href="#room-library">서재와 글</a>'
                      '<a href="#room-work">작업실</a><a href="#room-travel">여행의 기억</a>'
                      '<a href="#studio">작은 실험</a></nav>'
                      '<p class="garden-caption">좋아하는 것들이 모여, 가장 따뜻한 나의 공간.</p></div>')
            html = html.replace(original, visual, 1)
        elif service == 'news':
            hero = (f'<section class="kh-news-hero" {marker} aria-labelledby="kh-news-title">'
                    '<div class="kh-news-copy">' + greeting()
                    + '<h1 id="kh-news-title">오늘의 주요 뉴스</h1>'
                    '<p>마음을 밝히는 GoodNews도 만나세요.</p>'
                    '<a class="kh-news-link" href="#good-news">따뜻한 뉴스 읽기 <span aria-hidden="true">↗</span></a></div>'
                    + scene(service) + '</section>')
            html = html.replace('<main class="wrap">', '<main class="wrap">' + hero, 1)
        elif service == 'trend':
            html = html.replace('<section class="hero">', f'<section class="hero" {marker}>', 1)
            html = html.replace('<span class="eyebrow">STAY CURIOUS · 5 MINUTES</span>', greeting(), 1)
            original = block(html, '<figure class="trend-hero-photo">', 'figure')
            html = html.replace(original, scene(service) + original, 1)
        elif service == 'jokes':
            html = html.replace('<section class="jhero">', f'<section class="jhero" {marker}>', 1)
            html = html.replace('<span class="eyebrow">KEEP TREND · 방문할 때마다 새 개그</span>', greeting(), 1)
            original = block(html, '<figure class="jhero-art"', 'figure')
            html = html.replace(original, '<div class="kh-jokes-visual">' + scene(service) + original + '</div>', 1)
        else:
            raise ValueError(f'Unknown service: {service}')
    # The commercial generator may rebuild only the copy while preserving the hero.
    if service == 'signal' and marker in html:
        hero = block(html, '<section class="hero"', 'section')
        if 'kh-kicker' not in hero:
            html = html.replace('<div data-cm="hero">', greeting() + '<div data-cm="hero">', 1)
        if 'data-sunrise-slot="signal"' not in hero:
            html = html.replace('<div class="hero-visual">', '<div class="hero-visual">' + scene(service), 1)
    if marker not in html:
        raise ValueError(f'No landing hero found for {service}')
    if '</head>' in html:
        html = re.sub(r'<link rel="stylesheet" href="/assets/css/(?:holiday-landings|sunrise)\.css[^"]*">|<script defer src="/assets/js/sunrise\.js[^"]*"></script>', '', html)
        anchor = '<!-- KeepExpert share metadata -->' if '<!-- KeepExpert share metadata -->' in html else '</head>'
        html = html.replace(anchor, ASSETS + anchor, 1)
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
        ('trend/jokes/index.html', 'jokes'), ('money/index.html', 'money'),
        ('stock/index.html', 'stock'),
    ]:
        apply_file(ROOT / relative, service)
        print(f'Sunrise theme: {relative}')
