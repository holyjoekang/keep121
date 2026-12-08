"""KeepExpert service share card for mobile previews (KakaoTalk, Facebook, LinkedIn, X).

Builds one 1200x630 JPEG with the KeepExpert CI (mark + wordmark from
/assets/brand/keep-family.svg), the collection portraits (our own AI-generated
demo portraits) and a short service intro, then points the service pages in
expert/share-metadata.json at it and runs scripts/sync_expert_share.py.
Personal pages (profiles, briefs, publications) keep their own images.

Fonts: Noto Sans KR (OFL) from npm (@fontsource) at build time; set
KEEP_FONT_DIR to reuse a local copy. Rendering: Playwright Chromium.

Run: python3 scripts/build_expert_share_card.py
"""
from pathlib import Path
import io, json, os, re, shutil, subprocess, sys, tempfile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
EX = ROOT / 'expert'
MANIFEST = EX / 'share-metadata.json'
CARD = 'assets/share-expert-card-v3.jpg'  # new name so KakaoTalk/Facebook don't reuse a cached image
ALT = 'KeepExpert 로고와 전문가 홈페이지 소개: 쌓아온 전문성을, 당신의 홈페이지로.'
SERVICE_PAGES = {
    'index.html': ('KeepExpert | 전문가 홈페이지 · 디지털 이력서',
                   '경력의 나열을 넘어 전문성을 전하는 전문가 홈페이지. 12가지 디자인, 한국어·글로벌 프로필, 개인 맞춤 Daily Brief.'),
    'demos/index.html': None, 'templates.html': None, 'brief/index.html': None,
    'thanks.html': None, 'network.html': None, 'about.html': None,
}
FACES = ['academic', 'founder', 'executive', 'creative', 'mentor', 'tech']


def font_dir():
    d = os.environ.get('KEEP_FONT_DIR')
    if d and Path(d).exists():
        return Path(d)
    tmp = Path(tempfile.gettempdir()) / 'keep-noto-kr'
    files = tmp / 'package' / 'files'
    if not files.exists():
        tmp.mkdir(exist_ok=True)
        subprocess.run(['npm', 'pack', '@fontsource/noto-sans-kr@5', '--silent'], cwd=tmp, check=True)
        subprocess.run(['tar', 'xzf', next(tmp.glob('fontsource-noto-sans-kr-*.tgz')).name], cwd=tmp, check=True)
    return files


def symbol(name, color):
    s = (ROOT / 'assets/brand/keep-family.svg').read_text(encoding='utf-8')
    m = re.search(r'<symbol id="%s" viewBox="([^"]+)">(.*?)</symbol>' % name, s, re.S)
    return m.group(1), m.group(2).replace('currentColor', color)


def portrait(slug):
    s = (EX / 'demos' / slug / 'portrait.svg').read_text(encoding='utf-8')
    return 'data:image/webp;base64,' + re.search(r'base64,([^"]+)', s).group(1)


def card_html(fonts):
    faces = ''.join(f'@font-face{{font-family:K;font-weight:{w};src:url("file://{fonts}/noto-sans-kr-korean-{w}-normal.woff2")}}'
                    f'@font-face{{font-family:K;font-weight:{w};src:url("file://{fonts}/noto-sans-kr-latin-{w}-normal.woff2");unicode-range:U+0000-024F}}'
                    for w in (400, 700, 800))
    mvb, mark = symbol('Expert-mark', '#fff')
    wvb, word = symbol('Expert-word', '#fff')
    grid = ''.join(f'<div class=f style="background-image:url({portrait(s)})"></div>' for s in FACES)
    chips = ''.join(f'<span>{t}</span>' for t in ['12가지 디자인', '한국어·글로벌 프로필', '개인 맞춤 Daily Brief'])
    return f"""<!doctype html><meta charset=utf-8><style>{faces}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:K,sans-serif;color:#fff;letter-spacing:-.02em;word-break:keep-all;
background:radial-gradient(ellipse at 88% 10%,#34449a 0,#1B2347 45%,#0E1226 88%)}}
.logo{{position:absolute;left:72px;top:58px;display:flex;align-items:center;gap:14px}}
.logo .m{{width:58px;height:58px}}.logo .w{{height:34px;width:174px}}
.tx{{position:absolute;left:72px;top:168px;width:620px}}
.ey{{font-size:24px;font-weight:700;color:#F2A541}}
h1{{font-size:62px;line-height:1.24;font-weight:800;margin:16px 0 22px}}h1 em{{font-style:normal;color:#B4BEF0}}
p{{font-size:26px;line-height:1.5;color:#d6dcef}}
.chips{{position:absolute;left:72px;bottom:62px;display:flex;gap:10px}}
.chips span{{font-size:21px;font-weight:700;padding:9px 18px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff38}}
.url{{position:absolute;right:56px;bottom:22px;font-size:19px;color:#9ba6c1}}
.grid{{position:absolute;right:52px;top:42px;width:430px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;transform:rotate(-4deg)}}
.f{{height:240px;border-radius:22px;background-size:cover;background-position:50% 22%;border:3px solid #ffffff40;box-shadow:0 18px 40px #0008}}
.f:nth-child(3n+2){{transform:translateY(32px)}}</style>
<div class=grid>{grid}</div>
<div class=logo><svg class=m viewBox="{mvb}">{mark}</svg><svg class=w viewBox="{wvb}">{word}</svg></div>
<div class=tx><div class=ey>경력의 나열에서, 전문성의 전달로</div>
<h1>쌓아온 전문성을,<br><em>당신의 홈페이지로.</em></h1>
<p>디지털 이력서를 기반으로 만드는<br>교수·창업가·전문가의 개인 홈페이지</p></div>
<div class=chips>{chips}</div><div class=url>keep121.co.kr/expert</div>"""


def render(doc, out):
    tmp = Path(tempfile.mkdtemp())
    (tmp / 'c.html').write_text(doc, encoding='utf-8')
    (tmp / 'r.cjs').write_text("""const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const exe=['/usr/bin/google-chrome'].find(p=>fs.existsSync(p));const b=await chromium.launch(exe?{executablePath:exe}:{});
const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('file://'+process.argv[2]);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:process.argv[3]});await b.close();})();""")
    env = dict(os.environ); env.setdefault('NODE_PATH', '/opt/node22/lib/node_modules')
    subprocess.run(['node', str(tmp / 'r.cjs'), str(tmp / 'c.html'), str(tmp / 'c.png')], check=True, env=env)
    Image.open(tmp / 'c.png').convert('RGB').save(out, 'JPEG', quality=86, optimize=True, progressive=True)
    shutil.rmtree(tmp, ignore_errors=True)


def main():
    render(card_html(font_dir()), EX / CARD)
    m = json.loads(MANIFEST.read_text(encoding='utf-8'))
    for page, text in SERVICE_PAGES.items():
        row = m[page]
        if text:
            row['title'], row['description'] = text
        row.update(image=CARD, alt=ALT, width=1200, height=630)
    MANIFEST.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    sys.path.insert(0, str(ROOT / 'scripts'))
    from sync_expert_share import sync
    sync()


if __name__ == '__main__':
    main()
