"""Idempotently wire the interactive layer (gtm-visual.js / gtm-visual.css) into signal/gtm/index.html
and write its stylesheet. Run after scripts/gtm/build.py."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'signal' / 'gtm'
VER = '20261209-visual'
CSS = r'''/* KeepSignal China GTM · interactive layer */
.gx h2{margin:4px 0 6px}
.gx-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:16px 0}
.gx-kpis div{background:#fff;border:1px solid var(--line);border-radius:11px;padding:12px 14px}
.gx-kpis b{display:block;font-size:26px;line-height:1.2;color:var(--navy)}
.gx-kpis span{font-size:13px;color:var(--muted)}
.gx-filter{display:inline-flex;gap:8px;align-items:center;background:#fff4e0;border:1px solid #f2d3a0;border-radius:999px;padding:4px 6px 4px 14px;margin:0 0 12px;font-size:14px}
.gx-filter button{min-height:30px;padding:2px 10px;border-radius:999px}
.gx-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;margin-bottom:14px;align-items:start}
.gx-panel h3{margin:0 0 10px;font-size:17px}
.gx-panel-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}
.gx-panel-head h3{margin:0}
.gx-seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;overflow:hidden;flex-wrap:wrap}
.gx-seg button{min-height:34px;border:0;border-radius:0;padding:4px 12px;font-size:13px}
.gx-seg button[aria-pressed="true"]{background:var(--navy);color:#fff}
.gx-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--muted);margin:4px 0 10px}
.gx-legend i,.gx-track i{display:inline-block;height:10px}
.gx-legend i{width:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.b{background:var(--navy)}.a{background:var(--gold)}.r{background:repeating-linear-gradient(45deg,#dce3ed 0 3px,#f4f6fa 3px 6px)}
.gx-bars{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.gx-bar-row{display:grid;grid-template-columns:24px 30px minmax(90px,170px) minmax(0,1fr) 44px;gap:8px;align-items:center;text-decoration:none;color:var(--ink);padding:4px 6px;border-radius:8px}
.gx-bar-row:hover,.gx-bar-row:focus-visible{background:#eef2fa}
.gx-rank{font-size:12px;color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
.gx-bar-row.top .gx-rank{color:var(--navy);font-weight:800}
.gx-bar-name{font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-track{display:flex;height:14px;background:#f4f6fa;border-radius:4px;overflow:hidden}
.gx-track i{height:100%;transition:width .35s}
.gx-val{font-size:14px;text-align:right;font-variant-numeric:tabular-nums}
.gx-inds{display:grid;gap:4px}
.gx-inds button{display:grid;grid-template-columns:minmax(0,120px) minmax(0,1fr) 22px;gap:8px;align-items:center;min-height:34px;padding:4px 8px;border:1px solid transparent;background:transparent;font-weight:600;font-size:13px;color:var(--ink);text-align:left}
.gx-inds button:hover{background:#eef2fa}
.gx-inds button[aria-pressed="true"]{border-color:var(--navy);background:#eef2fa}
.gx-inds button span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-ind-track{height:10px;background:#f4f6fa;border-radius:5px;overflow:hidden}
.gx-ind-track i{display:block;height:100%;background:var(--teal)}
.gx-inds b{text-align:right}
.gx-donut{display:flex;align-items:center;gap:16px}
.gx-donut svg{width:110px;height:110px;flex:none}
.gx-donut circle{fill:none;stroke-width:13}.gx-donut .d0{stroke:var(--gold)}.gx-donut .d1{stroke:var(--navy)}
.gx-donut .dn{font-size:22px;font-weight:800;fill:var(--ink)}.gx-donut .dl{font-size:10px;fill:var(--muted)}
.gx-donut ul{list-style:none;margin:0;padding:0;font-size:14px;display:grid;gap:6px}
.gx-donut li i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px}
.gx-donut .k1{background:var(--navy)}.gx-donut .k0{background:var(--gold)}
.gx-mapcard{margin-bottom:22px}
.gx-map-grid{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:16px}
.gx-cities{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start}
.gx-cities button{min-height:36px;padding:4px 11px;font-size:13px;border-radius:999px}
.gx-cities button b{margin-left:4px;color:var(--orange)}
.gx-cities button[aria-pressed="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
.gx-cities button[aria-pressed="true"] b{color:var(--gold)}
.gx-frame{aspect-ratio:16/10;background:#eef2fa;border:1px solid var(--line);border-radius:11px;overflow:hidden}
.gx-frame.wide{aspect-ratio:16/8}
.gx-frame iframe{display:block;width:100%;height:100%;border:0}
.gx-map-cap{font-size:13px;color:var(--muted);margin-top:8px}
.gx-map-accts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.gx-map-accts a{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:3px 10px 3px 4px;text-decoration:none;font-size:13px;font-weight:700;background:#fff}
.gx-map-accts small{color:var(--muted);font-weight:500}
.gx-dir-head{display:flex;justify-content:space-between;align-items:baseline;margin:8px 0 10px}
.gx-dir-head h3{margin:0;font-size:19px}
.gx-dir{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px}
.gx-card{background:#fff;border:1px solid var(--line);border-radius:11px;padding:16px;display:flex;flex-direction:column;min-width:0}
.gx-card.top{border-top:3px solid var(--navy)}
.gx-card-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center}
.gx-card h3{margin:0;font-size:16px;line-height:1.35}
.gx-card h3 a{text-decoration:none;color:var(--ink)}
.gx-card-head small{display:block;color:var(--muted);font-size:12.5px}
.gx-score{text-align:right;line-height:1.1}.gx-score b{display:block;font-size:19px;color:var(--navy)}.gx-score small{font-size:12px;color:var(--muted)}
.gx-card p{font-size:14px;color:var(--muted);margin:10px 0;flex:1;overflow-wrap:anywhere}
.gx-links{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13.5px;font-weight:700}
.gx-hero-links{margin-top:14px;gap:8px}
.gx-logo{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border-radius:10px;background:#fff;border:1px solid var(--line);overflow:hidden;padding:5px}
.gx-logo img{max-width:100%;max-height:100%;object-fit:contain;display:block}
.gx-logo.light{background:var(--navy);border-color:var(--navy)}
.gx-logo.mono{background:linear-gradient(135deg,var(--navy),#4a5bb0);color:#fff;font-weight:800;font-size:14px;border:0}
.gx-logo.wide{width:auto;min-width:44px;max-width:110px}
.gx-logo.sm{width:28px;height:28px;border-radius:7px;padding:3px;font-size:10px}.gx-logo.sm.wide{max-width:54px;min-width:28px}
.gx-logo.xs{width:26px;height:26px;border-radius:6px;padding:3px;font-size:10px;margin-right:8px;vertical-align:middle}.gx-logo.xs.wide{max-width:52px}
.gx-logo.xxs{width:20px;height:20px;border-radius:5px;padding:2px;margin-right:6px;vertical-align:middle;border:0}.gx-logo.xxs.wide{max-width:40px}
.gx-logo.lg{width:64px;height:64px;border-radius:14px;padding:7px}.gx-logo.lg.wide{max-width:150px}
.gx-brand{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.gx-brand b{display:block;font-size:15px}.gx-brand small{display:block;color:var(--muted);font-size:13px}
.gx-logo.gx-inline{float:left;margin:2px 10px 0 0;width:36px;height:36px}.gx-logo.gx-inline.wide{max-width:72px}
.gx-radar{margin:16px 0 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center}
.gx-radar figcaption h3{margin:0 0 4px}
.gx-parts{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:7px}
.gx-parts li{display:grid;grid-template-columns:96px minmax(0,1fr) 48px;gap:10px;align-items:center;font-size:13.5px}
.gx-parts b{text-align:right;font-variant-numeric:tabular-nums}
.gx-radar svg{width:100%;max-width:380px;height:auto;justify-self:center}
.gx-radar .rg{fill:none;stroke:#dce3ed}.gx-radar .rv{fill:rgba(35,48,107,.22);stroke:var(--navy);stroke-width:2}.gx-radar .rp{fill:var(--gold);stroke:var(--navy)}
.gx-radar .rl{font-size:10.5px;fill:var(--ink);font-weight:600}
.gx-news{margin-top:16px}.gx-news h3{margin:0 0 8px}
.gx-news ul{margin:0;padding-left:18px;display:grid;gap:6px}.gx-news small{display:block;color:var(--muted)}
.gx-cmap{margin-top:16px}
@media(max-width:1000px){.gx-grid,.gx-map-grid{grid-template-columns:1fr}.gx-dir{grid-template-columns:1fr 1fr}.gx-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:640px){.gx-dir{grid-template-columns:1fr}.gx-kpis{grid-template-columns:1fr 1fr}.gx-kpis b{font-size:21px}.gx-bar-row{grid-template-columns:20px 26px minmax(70px,110px) minmax(0,1fr) 38px;gap:6px;padding:4px 2px}.gx-bar-name{font-size:13px}.gx-radar{grid-template-columns:1fr}.gx-frame,.gx-frame.wide{aspect-ratio:4/3}.gx-donut svg{width:90px;height:90px}}
'''
(OUT / 'gtm-visual.css').write_text(CSS, encoding='utf-8')
p = OUT / 'index.html'
h = p.read_text(encoding='utf-8')
h = re.sub(r'<link rel="stylesheet" href="gtm-visual\.css[^"]*">', '', h)
h = re.sub(r'<script src="gtm-visual\.js[^"]*"></script>', '', h)
h = h.replace('<link rel="stylesheet" href="gtm.css">', f'<link rel="stylesheet" href="gtm.css"><link rel="stylesheet" href="gtm-visual.css?v={VER}">', 1)
h = h.replace('<script src="app.js"></script>', f'<script src="app.js"></script><script src="gtm-visual.js?v={VER}"></script>', 1)
assert h.count('gtm-visual.js') == 1 and h.count('gtm-visual.css') == 1
p.write_text(h, encoding='utf-8')
print('ok')
