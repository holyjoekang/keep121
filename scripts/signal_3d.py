"""KeepSignal V0.8: three.js structure map (in #how) + opportunity explorer section (#explore).

Idempotent. Run after scripts/restructure_signal_home.py. Content (nodes, controls, lists) is rendered
by signal/assets/signal-3d.js from signals.json; this script only adds host containers, renumbers the
story kickers, adds the menu item, the module script tag and the CSS block.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / 'signal' / 'index.html'
CSSP = ROOT / 'signal' / 'assets' / 'signal-look.css'
VER = '20261209-3d2'
h = P.read_text(encoding='utf-8')

MAP = ('<div class="sx3d-map-wrap"><div class="sx3d-cols" aria-hidden="true"><span>사업기회 타깃 기업<small>공개 발표가 난 회사 · 산업별</small></span>'
       '<span>KeepSignal<small>수집 → 평가 → 제안 → 실행</small></span><span>서비스 고객<small>중소기업 · 스타트업 · 기관</small></span></div>'
       '<div id="sx3dMap" class="sx3d-stage sx3d-map" role="img" aria-label="왼쪽 사업기회 타깃 기업, 가운데 KeepSignal 엔진, 오른쪽 서비스 고객 유형을 잇는 3D 구조도"></div>'
       '<aside class="sx3d-info" aria-live="polite"><b>노드를 눌러 연결을 확인하세요</b><span>왼쪽 산업을 누르면 그 기회가 맞는 고객 유형이, 오른쪽 고객 유형을 누르면 잘 맞는 산업과 기회가 표시됩니다.</span></aside>'
       '<div class="sx3d-chips" aria-label="구조도 노드"></div></div>')
if 'id="sx3dMap"' not in h:
    h = h.replace('</p><ol class="sx-how">', '</p>' + MAP + '<ol class="sx-how">', 1)
    assert 'id="sx3dMap"' in h

EXPLORE = ('<section id="explore" class="section"><div class="wrap"><span class="kicker light">03 / OPPORTUNITY EXPLORER</span>'
           '<h2>내 고객 유형으로 보는 사업기회 3D 탐색기</h2>'
           '<p class="section-lead">같은 공개 기회도 고객 유형에 따라 점수가 달라집니다. 유형을 고르고 시간·국가·업종 보기로 바꿔 보세요. 높이와 크기는 적합도 점수, 색은 지역입니다.</p>'
           '<div class="sx3d-explorer"><div class="sx3d-controls"></div><div class="sx3d-body">'
           '<div id="sx3dExplore" class="sx3d-stage sx3d-exp" role="img" aria-label="고객 유형별 사업기회를 시간, 국가, 업종 기준으로 배치한 3D 탐색기. 오른쪽 목록에서 같은 내용을 볼 수 있습니다."></div>'
           '<aside class="sx3d-side"><div class="sx3d-top" aria-live="polite"></div><div class="sx3d-legend"></div></aside></div>'
           '<p class="small sx3d-help">드래그해 회전하고, 점을 누르면 제안 브리프가 열립니다. 점수는 구매 확률이 아닌 조사 우선순위입니다. 3D를 지원하지 않는 브라우저에서는 오른쪽 목록으로 볼 수 있습니다.</p></div></div></section>')
if 'id="explore"' not in h:
    h = h.replace('<section id="cases"', EXPLORE + '<section id="cases"', 1)
    assert 'id="explore"' in h

for a, b in [('03 / REAL CASES', '04 / REAL CASES'), ('04 / GTM MODULE', '05 / GTM MODULE'), ('05 / PILOT &amp; PRICING', '06 / PILOT &amp; PRICING')]:
    h = h.replace('<span class="kicker light">' + a, '<span class="kicker light">' + b, 1)

if '<a href="#explore">' not in h:
    h = h.replace('<a href="#myprofile">결과 미리보기</a>', '<a href="#myprofile">결과 미리보기</a><a href="#explore">기회 탐색기</a>', 1)
    assert '<a href="#explore">' in h

h = re.sub(r'<script type="module" src="assets/signal-3d\.js[^"]*"></script>', '', h)
h = h.replace('</body>', f'<script type="module" src="assets/signal-3d.js?v={VER}"></script></body>', 1)
P.write_text(h, encoding='utf-8')

MARK = '/* V0.8 three.js */'
css = CSSP.read_text(encoding='utf-8').split('\n' + MARK)[0]
css += '\n' + MARK + '\n' + r'''.sx3d-map-wrap{position:relative;margin:6px 0 22px;border-radius:var(--sx-r);background:radial-gradient(ellipse at 50% 45%,#fff 0,#f4f6fa 70%);border:1px solid var(--sx-line);overflow:hidden}
.sx3d-cols{display:grid;grid-template-columns:1fr 1fr 1fr;padding:16px 20px 0;text-align:center;font-weight:800;color:var(--sx-ink);font-size:15px}
.sx3d-cols span:first-child{text-align:left}.sx3d-cols span:last-child{text-align:right}
.sx3d-cols small{display:block;font-weight:500;color:var(--sx-muted);font-size:12.5px}
.sx3d-stage{position:relative;width:100%;touch-action:pan-y}
.sx3d-map{height:500px}
.sx3d-exp{height:560px;border-radius:var(--sx-r);background:linear-gradient(180deg,#fff,#f4f6fa);border:1px solid var(--sx-line);overflow:hidden}
.sx3d-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}
.sx3d-canvas.grab{cursor:grabbing}
.sx3d-labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sx3d-tag{position:absolute;left:0;top:0;white-space:nowrap;font-size:12.5px;font-weight:700;color:var(--sx-ink);transition:opacity .25s;will-change:transform}
.sx3d-tag small{display:block;font-weight:500;color:var(--sx-muted);font-size:11px}
.sx3d-tag.left{margin:-9px 0 0 -44px;translate:-100% 0;text-align:right}
.sx3d-tag.left small{display:inline;margin-left:4px;color:var(--sx-sky);font-weight:800}
.sx3d-tag.right{margin:-14px 0 0 -34px;translate:-100% 0;text-align:right}
.sx3d-tag.core{translate:-50% 0;margin-top:62px;text-align:center;font-size:14px}
.sx3d-tag.core strong{color:var(--sx-indigo);font-size:15px}
.sx3d-tag.step{font-size:11px;color:var(--sx-indigo);background:#ffffffd9;border:1px solid var(--sx-line);border-radius:999px;padding:1px 7px;translate:-50% -50%}
.sx3d-tag.step b{color:var(--sx-dawn)}
.sx3d-tag.dim{opacity:.25!important}
.sx3d-tag.on{color:var(--sx-indigo);text-decoration:underline;text-decoration-color:var(--sx-dawn);text-underline-offset:4px}
.sx3d-tag.axis{font-size:12px;color:var(--sx-muted);translate:-50% -50%;background:#ffffffcc;padding:0 5px;border-radius:5px}
.sx3d-tag.axis.left-al{translate:-100% -50%}
.sx3d-tag.axis small{color:var(--sx-sky);font-weight:800}
.sx3d-tag i,.sx3d-legend i,.sx3d-top i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0}
.sx3d-info{position:absolute;right:16px;bottom:16px;width:min(300px,calc(100% - 32px));background:#fffffff2;border:1px solid var(--sx-line);border-radius:14px;padding:12px 14px;font-size:13px;box-shadow:var(--sx-shadow)}
.sx3d-info b{display:block;font-size:14px;margin-bottom:2px}
.sx3d-info>span{display:block;color:var(--sx-muted)}
.sx3d-info ol{margin:8px 0 6px;padding-left:18px}
.sx3d-info li button,.sx3d-top li button{all:unset;cursor:pointer;font-weight:700;color:var(--sx-indigo)}
.sx3d-info li button small{color:var(--sx-muted);font-weight:500;margin-left:4px}
.sx3d-info li button:focus-visible,.sx3d-top li button:focus-visible{outline:2px solid var(--sx-sky);outline-offset:2px}
.sx3d-go{min-height:34px;padding:4px 10px;font-size:13px;margin-top:4px}
.sx3d-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 14px;max-width:calc(100% - 330px)}
.sx3d-chips button{min-height:30px;padding:2px 10px;font-size:12.5px;border-radius:999px;font-weight:600}
.sx3d-chips button.r{border-color:#c5cde4;background:#eef2fa}
.sx3d-explorer{display:grid;gap:12px}
.sx3d-controls{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center}
.sx3d-group{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.sx3d-group>span{white-space:nowrap;font-size:12px;font-weight:800;color:var(--sx-sky);font-family:"IBM Plex Mono",ui-monospace,monospace;letter-spacing:.08em;margin-right:2px}
.sx3d-group button{min-height:36px;padding:4px 12px;font-size:13.5px;border-radius:999px}
.sx3d-group button[aria-pressed="true"]{background:var(--sx-indigo);border-color:var(--sx-indigo);color:#fff}
.sx3d-body{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:14px;align-items:start}
.sx3d-side{background:#fff;border:1px solid var(--sx-line);border-radius:var(--sx-r);padding:16px;box-shadow:var(--sx-shadow)}
.sx3d-top h4{margin:0 0 8px;font-size:15px}
.sx3d-top ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.sx3d-top li button{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:8px;align-items:center;width:100%;box-sizing:border-box;padding:7px 6px;border-radius:9px}
.sx3d-top li button:hover{background:var(--sx-soft)}
.sx3d-top li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sx-ink)}
.sx3d-top li small{display:block;color:var(--sx-muted);font-weight:500;font-size:12px}
.sx3d-top li b{color:var(--sx-indigo);font-size:16px}
.sx3d-legend{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12.5px;color:var(--sx-muted);border-top:1px solid var(--sx-line);margin-top:12px;padding-top:10px}
.sx3d-tip{position:absolute;left:0;top:0;width:240px;background:#141a2ef2;color:#fff;border-radius:12px;padding:10px 12px;font-size:12.5px;pointer-events:none;z-index:2;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.sx3d-tip b{display:block;font-size:14px}.sx3d-tip span{display:block;color:#d7def0;margin:2px 0}.sx3d-tip small{display:block;color:#aab4d4}.sx3d-tip em{display:block;font-style:normal;color:var(--sx-dawn);font-weight:700;margin-top:4px}
.sx3d-stage.flat{height:auto;background:none;border:0}
.sx3d-flat{display:grid;grid-template-columns:1fr auto 1fr;gap:18px;align-items:center;padding:18px 20px}
.sx3d-flat ul,.sx3d-flat ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.sx3d-flat li{background:#fff;border:1px solid var(--sx-line);border-radius:10px;padding:7px 12px;font-weight:700;font-size:14px}
.sx3d-flat li b{color:var(--sx-sky);margin-left:4px}.sx3d-flat li small{display:block;font-weight:500;color:var(--sx-muted);font-size:12px}
.sx3d-flat .mid li{background:var(--sx-indigo);color:#fff;border:0;text-align:center}.sx3d-flat .mid li b{color:var(--sx-dawn)}
.sx3d-flat .mid .core{background:#fff;color:var(--sx-indigo);border:2px solid var(--sx-indigo)}
.sx3d-flat ul.r li{text-align:right}
.sx3d-bars{background:#fff;border:1px solid var(--sx-line);border-radius:var(--sx-r);padding:16px;display:grid;gap:4px}
.sx3d-bars h4{margin:0 0 6px}
.sx3d-bars button{all:unset;cursor:pointer;display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr) 34px;gap:10px;align-items:center;padding:6px;border-radius:8px}
.sx3d-bars button:hover,.sx3d-bars button:focus-visible{background:var(--sx-soft)}
.sx3d-bars span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.sx3d-bars small{display:block;font-weight:500;color:var(--sx-muted);font-size:12px}
.sx3d-bars i{display:block;height:12px;border-radius:6px}.sx3d-bars b{text-align:right;color:var(--sx-indigo)}
@media(max-width:640px){.sx3d-flat{grid-template-columns:1fr}.sx3d-flat ul.r li{text-align:left}.sx3d-bars button{grid-template-columns:minmax(0,1fr) 60px 30px}}
@media(max-width:1020px){.sx3d-body{grid-template-columns:1fr}.sx3d-chips{max-width:none}.sx3d-info{position:static;width:auto;margin:0 16px 12px}}
@media(max-width:640px){.sx3d-map{height:560px}.sx3d-exp{height:420px}.sx3d-cols{grid-template-columns:1fr;gap:2px;text-align:left!important;padding:12px 14px 0;font-size:13px}.sx3d-cols span{text-align:left!important}.sx3d-cols small{display:inline;margin-left:6px}.sx3d-tag{font-size:11px}.sx3d-tag small{font-size:10px}.sx3d-tag.step{display:none}.sx3d-tag.left,.sx3d-tag.right{opacity:0!important}.sx3d-tag.left.on,.sx3d-tag.right.on{opacity:1!important;background:#fff;padding:2px 6px;border-radius:6px;box-shadow:var(--sx-shadow);z-index:2}.sx3d-tag.axis{font-size:10.5px}.sx3d-group button{min-height:34px;padding:3px 10px;font-size:12.5px}}
'''
CSSP.write_text(css, encoding='utf-8')
print('ok', [m.group(1) for m in re.finditer(r'<section id="([^"]+)"', h)])
