"""KeepExpert mobile share previews (KakaoTalk, Facebook, LinkedIn, X).

* Service pages: one common 1200x630 card (KeepExpert CI + tagline + collection portraits)
* Personal pages (profile, its language editions and personal brief): that person's
  photo + name + one-line intro card; og:description is the same one-line intro.
Cards are rendered as HTML with Noto Sans KR (OFL, fetched from npm at build time)
in Playwright, saved as JPEG (no WebP/SVG for crawler compatibility), then
scripts/sync_expert_share.py writes the static <head> metadata.

Run: python3 scripts/build_expert_share_cards.py
"""
from pathlib import Path
import base64, html, json, os, re, subprocess, sys, tempfile, shutil
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / 'expert'
MANIFEST = EX / 'share-metadata.json'
COMMON = 'assets/share-expert-card.jpg'
PROFILES = {p['slug']: p for p in json.loads((EX / 'demos/profiles.json').read_text(encoding='utf-8'))}

# One-line intros for the real-person showcases (per language edition).
REAL = {
    'harry': {'photo': 'harry/portrait-bs.webp', 'pos': '50% 20%', 'cards': {
        'en': ('Harry (BS) KANG', 'Global Business Team Manager · SCCEI', 'Connecting Korean startups with global partners and open innovation.'),
        'ko': ('Harry (BS) KANG', '서울창조경제혁신센터 글로벌사업팀 매니저', '공학과 다국어 역량으로 글로벌 창업 생태계를 연결합니다.'),
        'zh': ('Harry (BS) KANG', '首尔创造经济创新中心 全球事业团队经理', '以工程背景与多语能力连接全球创业生态。')}},
    'bycho': {'photo': 'bycho/portrait.jpg', 'pos': '50% 18%', 'cards': {
        'ko': ('조부연 교수', '제주대학교 경영학과', '연구와 교육, 지역산업 현장을 잇는 운영관리 연구자입니다.'),
        'en': ('Prof. Boo Yun Cho', 'Jeju National University', 'Linking operations research, teaching and regional industry practice.'),
        'zh': ('Boo Yun Cho 教授', '济州大学 经营学系', '连接运营管理研究、教学与区域产业现场。')}},
    'mjsong': {'photo': 'mjsong/portrait.jpg', 'pos': '50% 20%', 'crop': (30, 150, 640, 960),  # phone capture: drop status bar and icons
                'cards': {
        'ko': ('송명주', '창업지원 전문가', '창업지원과 강의, 저서로 사람과 가능성을 잇습니다.')}},
}
NEW_PAGES = {
    'showcase.html': ('제작 사례 | KeepExpert', '데스크톱·모바일 시안 화면과 한국어·글로벌 프로필 제작 사례를 확인하세요.'),
    'network.html': ('전문가 네트워크 | KeepExpert', '전문가 홈페이지에서 시작하는 협업 네트워크와 개인 맞춤 Daily Brief를 소개합니다.'),
    'start.html': ('제작 안내·상담 | KeepExpert', '전문가 홈페이지 제작 과정과 범위를 확인하고 상담을 요청하세요.'),
}
COMMON_DESC = '경력·논문·대표 실적을 담은 전문가 홈페이지. 12가지 디자인, 한국어·글로벌 프로필, 개인 맞춤 Daily Brief.'


def font_dir():
    d = os.environ.get('KEEP_FONT_DIR')
    if d and Path(d).exists():
        return Path(d)
    tmp = Path(tempfile.gettempdir()) / 'keep-noto-kr'
    files = tmp / 'package' / 'files'
    if not files.exists():
        tmp.mkdir(exist_ok=True)
        subprocess.run(['npm', 'pack', '@fontsource/noto-sans-kr@5', '--silent'], cwd=tmp, check=True)
        tgz = next(tmp.glob('fontsource-noto-sans-kr-*.tgz'))
        subprocess.run(['tar', 'xzf', tgz.name], cwd=tmp, check=True)
    return files


def data_uri(path, max_side=900, crop=None):
    im = Image.open(path).convert('RGB')
    if crop:
        im = im.crop(crop)
    im.thumbnail((max_side, max_side))
    import io
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=90)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()


def portrait_of_demo(slug):
    s = (EX / 'demos' / slug / 'portrait.svg').read_text(encoding='utf-8')
    return 'data:image/webp;base64,' + re.search(r'base64,([^"]+)', s).group(1)


ARCH = '<svg viewBox="0 0 48 48" width="46" height="46"><path d="M12 40V22a12 12 0 0 1 24 0v18" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/><circle cx="40.5" cy="40" r="3.2" fill="#F2A541"/></svg>'


def css(fonts):
    faces = ''.join(f"@font-face{{font-family:K;font-weight:{w};src:url('file://{fonts}/noto-sans-kr-korean-{w}-normal.woff2')}}"
                    f"@font-face{{font-family:K;font-weight:{w};src:url('file://{fonts}/noto-sans-kr-latin-{w}-normal.woff2');unicode-range:U+0000-024F}}"
                    for w in (400, 700, 800))
    return faces + """*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:K,'WenQuanYi Zen Hei',sans-serif;
    background:radial-gradient(ellipse at 85% 15%,#34449a 0,#1B2347 45%,#0E1226 85%);color:#fff;letter-spacing:-.02em;word-break:keep-all;overflow-wrap:anywhere}"""


def person_html(fonts, photo, pos, name, role, line, theme, fictional):
    accent = theme[2] if theme else '#F2A541'
    badge = '<span class="badge">AI 생성 가상 인물 · 시안</span>' if fictional else ''
    return f"""<!doctype html><meta charset=utf-8><style>{css(fonts)}
    .ph{{position:absolute;left:0;top:0;width:470px;height:630px;background:url('{photo}') {pos}/cover}}
    .ph:after{{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent 70%,#141A2E)}}
    .tx{{position:absolute;left:530px;right:64px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:18px}}
    .role{{font-size:26px;color:#B4BEF0;font-weight:700}}.name{{font-size:76px;font-weight:800;line-height:1.1}}
    .line{{font-size:34px;line-height:1.45;font-weight:700;color:#fff;border-left:6px solid {accent};padding-left:20px;margin-top:8px}}
    .brand{{position:absolute;left:530px;bottom:44px;display:flex;align-items:center;gap:10px;font-size:26px;font-weight:800}}
    .brand small{{font-weight:400;color:#9ba6c1;font-size:20px;margin-left:8px}}
    .badge{{align-self:flex-start;font-size:18px;color:#141A2E;background:#F2A541;border-radius:99px;padding:4px 14px;font-weight:700}}</style>
    <div class=ph></div><div class=tx>{badge}<div class=role>{html.escape(role)}</div><div class=name style="font-size:{76 if len(name) <= 8 else 60}px">{html.escape(name)}</div>
    <div class=line>{html.escape(line)}</div></div><div class=brand>{ARCH.format(c='#fff')}KeepExpert<small>keep121.co.kr/expert</small></div>"""


def common_html(fonts):
    faces = ''.join(f'<div class=f style="background-image:url({portrait_of_demo(s)})"></div>'
                    for s in ['academic', 'founder', 'executive', 'creative', 'mentor', 'tech'])
    return f"""<!doctype html><meta charset=utf-8><style>{css(fonts)}
    .tx{{position:absolute;left:72px;top:70px;width:600px}}.ey{{font-size:22px;letter-spacing:.14em;color:#F2A541;font-weight:700}}
    h1{{font-size:64px;line-height:1.25;font-weight:800;margin:22px 0 24px}}h1 em{{font-style:normal;color:#B4BEF0}}
    p{{font-size:27px;line-height:1.6;color:#d6dcef}}
    .brand{{position:absolute;left:72px;bottom:56px;display:flex;align-items:center;gap:12px;font-size:34px;font-weight:800}}
    .brand small{{font-weight:400;color:#9ba6c1;font-size:22px;margin-left:10px}}
    .grid{{position:absolute;right:56px;top:56px;width:440px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;transform:rotate(-4deg)}}
    .f{{height:250px;border-radius:22px;background-size:cover;background-position:50% 22%;border:3px solid #ffffff40;box-shadow:0 18px 40px #0008}}
    .f:nth-child(3n+2){{transform:translateY(34px)}}</style>
    <div class=grid>{faces}</div><div class=tx><div class=ey>EXPERTISE · EVIDENCE · CONNECTION</div>
    <h1>쌓아온 전문성을,<br><em>당신의 홈페이지로.</em></h1><p>12가지 디자인 · 한국어·글로벌 프로필<br>개인 맞춤 Daily Brief</p></div>
    <div class=brand>{ARCH.format(c='#fff')}KeepExpert<small>keep121.co.kr/expert</small></div>"""


def render(jobs):
    tmp = Path(tempfile.mkdtemp())
    listing = []
    for i, (out, doc) in enumerate(jobs):
        f = tmp / f'{i}.html'; f.write_text(doc, encoding='utf-8')
        listing.append({'html': str(f), 'png': str(tmp / f'{i}.png'), 'out': str(out)})
    (tmp / 'jobs.json').write_text(json.dumps(listing))
    js = tmp / 'r.cjs'
    js.write_text("""const {chromium}=require('playwright');const fs=require('fs');(async()=>{
    const exe=['/usr/bin/google-chrome'].find(p=>fs.existsSync(p));const b=await chromium.launch(exe?{executablePath:exe}:{});
    const p=await b.newPage({viewport:{width:1200,height:630}});for(const j of JSON.parse(fs.readFileSync(process.argv[2]))){
    await p.goto('file://'+j.html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:j.png});}
    await b.close();})();""")
    env = dict(os.environ); env.setdefault('NODE_PATH', '/opt/node22/lib/node_modules')
    subprocess.run(['node', str(js), str(tmp / 'jobs.json')], check=True, env=env)
    for j in listing:
        Image.open(j['png']).convert('RGB').save(j['out'], 'JPEG', quality=86, optimize=True, progressive=True)
    shutil.rmtree(tmp, ignore_errors=True)


def person_key(path):
    parts = path.split('/')
    if parts[0] == 'demos' and len(parts) == 3:
        return 'demos/' + parts[1]
    return parts[0] if parts[0] in REAL else None


def main():
    fonts = font_dir()
    m = json.loads(MANIFEST.read_text(encoding='utf-8'))
    for page, (title, desc) in NEW_PAGES.items():
        m[page] = {'title': title, 'description': desc, 'lang': 'ko', 'type': 'website'}
    m['index.html']['description'] = COMMON_DESC
    jobs = [(EX / COMMON, common_html(fonts))]
    made = set()
    for path, row in m.items():
        key = person_key(path)
        if not key:
            row.update(image=COMMON, alt='KeepExpert 전문가 홈페이지', width=1200, height=630)
            continue
        if key.startswith('demos/'):
            slug = key.split('/')[1]; p = PROFILES[slug]
            img = f'{key}/share-card.jpg'
            if img not in made:
                jobs.append((EX / img, person_html(fonts, portrait_of_demo(slug), '50% 22%', p['name'], p['role'], p['headline'], p['theme'], True)))
                made.add(img)
            if row['type'] == 'profile':
                row['description'] = f"{p['headline']} · {p['role']} (KeepExpert 가상 프로필 시안)"
            row.update(image=img, alt=f"{p['name']} 가상 프로필 · {p['headline']}", width=1200, height=630)
            continue
        info = REAL[key]
        lang = row['lang'] if row['lang'] in info['cards'] else 'ko'
        name, role, line = info['cards'][lang]
        img = f'{key}/share-card{"" if lang == "ko" else "-" + lang}.jpg'
        if img not in made:
            jobs.append((EX / img, person_html(fonts, data_uri(EX / info['photo'], crop=info.get('crop')), info['pos'], name, role, line, None, False)))
            made.add(img)
        if row['type'] == 'profile':
            row['description'] = line
        row.update(image=img, alt=f'{name} · {line}', width=1200, height=630)
    render(jobs)
    order = list(m)
    MANIFEST.write_text(json.dumps({k: m[k] for k in order}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    sys.path.insert(0, str(ROOT / 'scripts'))
    from sync_expert_share import sync
    sync()
    print(f'share cards: {len(jobs)} images')


if __name__ == '__main__':
    main()
