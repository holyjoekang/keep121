"""Apply the scoped GoodNews visual refresh; leave news data and behavior intact."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
page = ROOT / "keepnews/index.html"
text = page.read_text(encoding="utf-8")
if "/* GoodNews: crimson accents" in text and (ROOT / "keepnews/goodnews-art.svg").exists():
    page.write_text(text.replace("행복 테마 일러스트", "행복 일러스트"), encoding="utf-8")
    print("GoodNews refresh already applied.")
    raise SystemExit(0)
start = text.index("/* GoodNews: separate editorial section")
end = text.index("/* On-demand edition archive" if "/* On-demand edition archive" in text else "/* Visible edition archive", start)
css = """/* GoodNews: crimson accents and compact, clearly labeled theme illustrations. */
:root{--good-crimson:#9e1b32;--good-deep:#80162a;--good-line:#edcbd2;--good-paper:#fff6f8}
.good-section{margin:16px 0 4px;padding:12px 14px 4px;background:var(--good-paper);border:1px solid var(--good-line);border-radius:12px;scroll-margin-top:54px}
.good-section .sectionhead{border-bottom-color:var(--good-crimson)}
.good-section .sectionhead h2,.good-section .sectionhead span{color:var(--good-deep)}
.good-section .sectionhead h2 small{font-size:.75em;font-weight:600;color:var(--good-deep);margin-left:7px}
.good-section .good-intro{font-size:.8rem;line-height:1.6;color:var(--good-deep);margin:9px 0 4px}
.good-art-note{display:block;font-size:12px;color:#79505a;margin-top:4px}
.tabs button[data-category=goodnews]{background:var(--good-crimson);color:#fff;font-weight:750;border-bottom-color:var(--good-crimson)}
.tabs button[data-category=goodnews]:hover,.tabs button[data-category=goodnews][aria-pressed=true]{background:var(--good-deep);color:#fff;border-bottom-color:#f4b9c5}
.tabs button[data-category=goodnews]:focus-visible{outline:3px solid #fff;outline-offset:-5px;box-shadow:inset 0 0 0 2px var(--good-deep)}
html[data-reading=news] .good-section .story{grid-template-columns:minmax(0,1fr) 88px;background:transparent;border-bottom-color:var(--good-line)!important}
.good-section .story .kicker,.good-section .story .num,.good-section .story .links a,.good-section .story .links button.save,.good-section .insight summary{color:var(--good-deep)}
.good-section .story .links button[aria-pressed=true]{color:var(--good-crimson);font-weight:750}
.good-section .story .why{border-left-color:var(--good-crimson);background:#fbe8ed}
.good-section .story-art{aspect-ratio:1;border-radius:12px;background:#fce8ed}
.good-section .story-visual figcaption{text-align:center;color:#79505a}
.good-jump{font:inherit;font-size:.72rem;font-weight:750;color:#fff;border:1px solid var(--good-crimson);background:var(--good-crimson);border-radius:6px;padding:4px 8px;white-space:nowrap}
.good-jump:hover{background:var(--good-deep);border-color:var(--good-deep)}
.good-jump:focus-visible{outline-offset:2px}
.good-section .empty{font-size:.85rem;color:var(--muted);padding:13px 0;border:0;background:transparent}
.main-news[hidden],.good-section[hidden]{display:none!important}
@media(max-width:520px){.good-section{margin-top:12px;padding:10px 10px 2px}.good-section .sectionhead h2 small{display:block;margin-left:0;font-size:.72em}.good-jump{padding:5px 7px}html[data-reading=news] .good-section .story{grid-template-columns:minmax(0,1fr) 72px}}
@media print{.good-section{background:white;border-color:#bbb}.good-jump{display:none}}
 
"""
text = text[:start] + css + text[end:]
old = "세계 곳곳에서 찾은 희망의 뉴스 · 매일 오전 6시 KST.</p>"
new = "세계 곳곳에서 찾은 희망의 뉴스 · 매일 오전 6시 KST.<span class=\"good-art-note\">작은 그림은 행복·나눔·희망을 표현한 주제 일러스트이며, 실제 기사 현장 사진이 아닙니다.</span></p>"
if text.count(old) != 1:
    raise ValueError("Expected GoodNews introduction not found")
text = text.replace(old, new)
old = "function visual(a){const f=node('figure',null,'story-visual');"
new = """function goodVisual(a){
const text=[a.title,a.summary].join(' ');
const key=/나눔|기부|지원|봉사|친절|연대/.test(text)?'kindness':/생명|치료|회복|환경|복원|보호/.test(text)?'hope':'happiness';
const f=node('figure',null,'story-visual'),ns='http://www.w3.org/2000/svg';
const svg=document.createElementNS(ns,'svg');svg.setAttribute('class','story-art');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');
const use=document.createElementNS(ns,'use');use.setAttribute('href','goodnews-art.svg#'+key);svg.append(use);
f.append(svg,node('figcaption','행복 일러스트'));return f;
}
function visual(a){if(a.category==='goodnews')return goodVisual(a);const f=node('figure',null,'story-visual');"""
if text.count(old) != 1:
    raise ValueError("Expected visual renderer not found")
text = text.replace(old, new).replace("if(key==='goodnews')key='society';", "")
page.write_text(text, encoding="utf-8")
art = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<title>KeepNews original happiness, kindness and hope theme illustrations</title>
<desc>Original decorative vector artwork for GoodNews. These are symbolic illustrations, not photographs or depictions of reported events.</desc>
<symbol id="happiness" viewBox="0 0 100 100">
<rect width="100" height="100" rx="14" fill="#fce8ed"/>
<path d="M0 83Q25 70 50 83T100 83V100H0Z" fill="#f4c5cf"/>
<g stroke="#b65b55" stroke-width="3" stroke-linecap="round"><path d="M50 12v6M50 76v6M15 47h6M79 47h6M25 22l4 5M72 68l4 5M24 72l5-5M73 26l4-5"/></g>
<circle cx="50" cy="47" r="25" fill="#f7c878"/>
<g fill="none" stroke="#80162a" stroke-width="2.8" stroke-linecap="round"><path d="M38 43q3-4 6 0M56 43q3-4 6 0M40 53q10 12 20 0"/></g>
<path d="M78 88c-12-8-16-13-12-17 3-3 8-2 12 2 4-4 9-5 12-2 4 4 0 9-12 17Z" fill="#9e1b32"/>
</symbol>
<symbol id="kindness" viewBox="0 0 100 100">
<rect width="100" height="100" rx="14" fill="#fff0e7"/>
<circle cx="50" cy="45" r="32" fill="#fbe0df"/>
<path d="M50 58C24 42 26 24 38 24c6 0 10 4 12 8 2-4 6-8 12-8 12 0 14 18-12 34Z" fill="#9e1b32"/>
<path d="M10 64l15-8 18 11q6 5 1 9L29 69l16 13h11l17-13-16 7q-5-4 1-9l18-11 14 8-15 22H26Z" fill="#e3ac84"/>
<path d="M29 69l16 13h11l17-13" fill="none" stroke="#a86c54" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<g stroke="#bc705b" stroke-width="2" stroke-linecap="round"><path d="M18 29l5 3M77 31l5-3M50 12v5"/></g>
</symbol>
<symbol id="hope" viewBox="0 0 100 100">
<rect width="100" height="100" rx="14" fill="#fce8ed"/>
<circle cx="74" cy="24" r="12" fill="#f7c878"/>
<path d="M12 87q38-16 76 0v13H12Z" fill="#efbcc8"/>
<path d="M50 84V43" stroke="#6a7050" stroke-width="4" stroke-linecap="round"/>
<path d="M49 65C23 66 20 50 22 41c17 0 30 7 27 24Z" fill="#8eaa80"/>
<path d="M51 52c-1-19 11-27 29-25 0 15-11 27-29 25Z" fill="#6c8d69"/>
<path d="M34 53l15 12M52 51l15-13" fill="none" stroke="#fff6e8" stroke-width="2" stroke-linecap="round"/>
<path d="M28 30c-13-8-13-16-6-17 3 0 5 2 6 4 2-2 4-4 7-3 6 2 5 9-7 16Z" fill="#9e1b32"/>
</symbol>
</svg>
"""
(ROOT / "keepnews/goodnews-art.svg").write_text(art, encoding="utf-8")
print("Updated KeepNews GoodNews styles, illustration renderer, and original SVG artwork.")
