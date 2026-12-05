"""Use the compact GoodNews heart button in the top tabs and remove the duplicate."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
page = root / "keepnews/index.html"
text = page.read_text(encoding="utf-8")
old = ".tabs button[data-category=goodnews]{background:var(--good-crimson);color:#fff;font-weight:750;border-bottom-color:var(--good-crimson)}"
new = "html[data-reading] .tabs button[data-category=goodnews]{align-self:center;margin:6px 4px;border:1px solid var(--good-crimson);border-radius:6px;padding:4px 8px;min-height:30px;font-size:12px;line-height:20px;background:var(--good-crimson);color:#fff;font-weight:750}"
if old not in text:
    raise ValueError("Expected GoodNews tab styles not found")
text = text.replace(old, new)
text = text.replace(".tabs button[data-category=goodnews]:hover,.tabs button[data-category=goodnews][aria-pressed=true]", "html[data-reading] .tabs button[data-category=goodnews]:hover,html[data-reading] .tabs button[data-category=goodnews][aria-pressed=true]")
text = re.sub(r"\.good-jump(?::[a-z-]+)?\{[^}]*\}", "", text)
text = text.replace('<button type="button" id="good-jump" class="good-jump">GoodNews ♡</button>', "")
text = text.replace("$('good-jump').hidden=category!=='all'||onlySaved||!!q;", "")
text = text.replace("$('good-jump').onclick=selectGood;", "")
text = text.replace("function selectGood(){category='goodnews';drawTabs();render();$('good-news').scrollIntoView({block:'start'});}\n", "")
old = "const b=node('button',label);b.type='button';b.dataset.category=key;"
new = "const b=node('button',label);b.type='button';if(key==='goodnews'){const heart=node('span',' ♡');heart.setAttribute('aria-hidden','true');b.append(heart)}b.dataset.category=key;"
if text.count(old) != 1:
    raise ValueError("Expected tab renderer not found")
text = text.replace(old, new)
if "good-jump" in text or "selectGood" in text:
    raise ValueError("Duplicate button references remain")
page.write_text(text, encoding="utf-8")
print("Top GoodNews button restyled; duplicate button and its handlers removed.")
