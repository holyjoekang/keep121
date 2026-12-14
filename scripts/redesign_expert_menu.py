"""Build the public KeepExpert pages and synchronize service navigation.

Source of truth: landing.html, partials/*.htm, and the page-specific content in
templates, demos and thanks. Embed the landing so that publishing the static
site does not require an additional request before the form becomes usable.
"""
from pathlib import Path
import re
from sync_expert_share import sync
from holiday_theme import apply_file

EX = Path(__file__).resolve().parents[1] / 'expert'
VER = '20261214'
ARCH = ('<svg class="keep-ci-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Expert-mark"/></svg>'
        '<svg class="keep-ci-word" viewBox="-3 3 276 54" style="--ci-ratio:5.111111111111111" aria-hidden="true" focusable="false"><use href="/assets/brand/keep-family.svg#Expert-word"/></svg>')


NAV = [
    ('service', '#service', '/expert/#service', '활용 가이드'),
    ('designs', 'demos/', '/expert/demos/', '디자인 12종'),
    ('templates', 'templates.html#studio', '/expert/templates.html#studio', '무료 편집'),
    ('cases', '#showcase', '/expert/#showcase', '제작 시안'),
    ('plans', '#plans', '/expert/#plans', '제작 비용'),
    ('faq', '#faq', '/expert/#faq', '자주 묻는 질문'),
    ('about', 'about.html', '/expert/about.html', '회사 소개'),
]


def header(active):
    home = active == 'index'
    links = []
    for key, local, absolute, label in NAV:
        current = ' aria-current="page"' if key == active else ''
        links.append(f'<a href="{local if home else absolute}"{current}>{label}</a>')
    quote = '#brief' if home else '/expert/#brief'
    return ('<header class="site-header ke-head"><div class="ke-bar">'
            f'<a class="brand keep-ci" href="/expert/" aria-label="KeepExpert 홈">{ARCH}</a>'
            '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">메뉴</button>'
            f'<nav class="nav" id="site-nav" aria-label="주 메뉴">{"".join(links)}'
            f'<a class="nav-cta" href="{quote}">제작 상담</a></nav></div></header>')


def footer():
    col = lambda title, links: f'<div class="footer-column"><h2>{title}</h2>' + ''.join(f'<a href="{h}">{t}</a>' for h, t in links) + '</div>'
    return ('<footer class="site-footer"><div class="wrap"><div class="footer-top kx-footer-top"><div>'
            f'<a class="brand keep-ci" href="/expert/" aria-label="KeepExpert 홈" data-tone="dark">{ARCH}</a>'
            '<p>쌓아온 전문성을 하나의 링크로.<br>전문가 디지털 프로필 서비스</p></div>'
            + col('현재 서비스', [('/expert/demos/', '12가지 디자인 컬렉션'), ('/expert/templates.html', '템플릿 편집 체험'),
                              ('/expert/#showcase', '제작 시안'), ('/expert/#plans', '제작 범위와 비용'), ('/expert/brief/', 'Daily Brief 소개'), ('/expert/#brief', '홈페이지 제작 상담')])
            + col('확장 계획', [('/expert/network.html', '전문가 네트워크 (예정)')])
            + col('회사', [('/expert/about.html', '회사 소개'), ('/company.html', 'Keep121 회사 정보'), ('mailto:holyjoekang@gmail.com?subject=KeepExpert', '이메일 문의')])
            + col('KEEP FAMILY', [('/home/', 'KeepHome · 개인의 공간'), ('/news/', 'KeepNews'), ('/trend/', 'KeepTrend'), ('/related.html', '관련 서비스'), ('/', 'Keep121')])
            + '</div><div class="footer-bottom"><span>© 2026 KeepExpert · A Keep121 service</span><span>전문가 홈페이지 · 디지털 이력서 · 퍼스널 브랜딩</span></div></div></footer>')



def write(path, text):
    if path.read_text(encoding='utf-8') != text:
        path.write_text(text, encoding='utf-8')


def build():
    apply_file(EX / 'landing.html', 'expert')
    common = (f'<link rel="stylesheet" href="/expert/service-nav.css?v={VER}">'
              f'<script type="module" src="/expert/assets/home.js?v={VER}"></script>')
    sources = {'index': EX / 'landing.html', 'about': EX / 'partials/about.htm',
               'network': EX / 'partials/network.htm'}
    for key, source in sources.items():
        content = source.read_text(encoding='utf-8')
        content = re.sub(r'<footer class="site-footer">.*?</footer>', '', content, flags=re.S).rstrip()
        write(source, content + '\n')
        dest = EX / f'{key}.html'
        shell = dest.read_text(encoding='utf-8')
        # The secondary pages still use the original layout and network illustration.
        if key == 'index':
            extra = (f'<link rel="stylesheet" href="commercial.css?v={VER}">'
                     f'<script type="module" src="assets/expert.js?v={VER}"></script>')
            title = 'KeepExpert | 전문가 홈페이지 제작과 무료 프로필 편집'
        else:
            extra = ('<link rel="stylesheet" href="/expert/design.css">'
                     '<link rel="stylesheet" href="/expert/home-premium.css">'
                     '<link rel="stylesheet" href="/expert/expert.css?v=20261208-noflash">'
                     '<link rel="stylesheet" href="/expert/keep121-look.css?v=20261208-menu">')
            if key == 'network':
                extra += ('<script type="module">import {mountLandingMedia} from "./assets/landing-media.js";'
                          'mountLandingMedia(document.getElementById("main")).catch(console.warn);</script>')
            title = re.search('<title>(.*?)</title>',shell).group(1)
        write(dest, '<!doctype html><html lang="ko" class="keep-product"><head><meta charset="utf-8">'
              '<meta name="viewport" content="width=device-width,initial-scale=1">'
              f'<title>{title}</title><meta name="theme-color" content="#ffffff">'
              '<link rel="stylesheet" href="/assets/css/keep-family-ci.css?v=20261207-compact-menu">'
              + extra + common + '</head><body><a class="skip" href="#main">본문 바로가기</a>'
              + header(key) + '<main id="main">\n' + content + '\n</main>\n' + footer() + '</body></html>\n')
    for key, rel in [('templates','templates.html'),('designs','demos/index.html'),('thanks','thanks.html')]:
        path = EX / rel
        body = path.read_text(encoding='utf-8')
        body = re.sub(r'<link rel="stylesheet" href="/expert/service-nav.css[^"]*"><script type="module" src="/expert/assets/home.js[^"]*"></script>', '', body)
        body = body.replace('</head>', common + '</head>')
        body = re.sub(r'<header[^>]*>.*?</header>', header(key), body, count=1, flags=re.S)
        write(path, body)
    apply_file(EX / 'index.html', 'expert')
    sync()


if __name__ == '__main__':
    build()
