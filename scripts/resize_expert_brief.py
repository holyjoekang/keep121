"""Give KeepExpert's consultation form more width and comfortable card spacing."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
path = root / 'expert/expert.css'
marker = '/* KeepExpert consultation layout */'
css = '''
/* KeepExpert consultation layout */
.brief-section .brief-layout{grid-template-columns:minmax(260px,.7fr) minmax(0,1.6fr);gap:clamp(32px,4vw,56px);align-items:start}
.brief-section .brief-intro{min-width:0}
.brief-section .brief-intro h2{font-size:clamp(30px,2.8vw,42px);line-height:1.4;word-break:keep-all}
.brief-section .form{min-width:0;padding:32px;border:1px solid #c9d7e1;border-radius:16px;box-shadow:0 16px 48px #183a5410;gap:24px}
.brief-section .form-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.brief-section .form label,.brief-section .form legend{font-size:15px}
.brief-section .form fieldset{min-width:0}
.brief-section .form input:not([type=checkbox]),.brief-section .form select,.brief-section .form textarea{min-width:0;border-color:#b8c9d6;background:#f8fafb;border-radius:6px;padding:15px 16px}
.brief-section .form textarea{min-height:210px;line-height:1.75}
.brief-section .choices .check{border:1px solid #dce5ed;border-radius:6px;background:#f0f4f8;font-size:14px;padding:10px 12px}
@media(max-width:900px){.brief-section .brief-layout{grid-template-columns:1fr;gap:32px}.brief-section .brief-intro>p:not(.eyebrow){max-width:600px}}
@media(max-width:600px){.brief-section .form{padding:22px;gap:22px;border-radius:12px}.brief-section .form-row{grid-template-columns:1fr;gap:22px}.brief-section .form textarea{min-height:190px}.brief-section .choices{gap:8px}}
@media(max-width:420px){.brief-section .form{padding:18px}.brief-section .choices .check{font-size:13px;padding:9px 10px}}
'''
original = path.read_text(encoding='utf-8').split(marker)[0].rstrip()
path.write_text(original + '\n' + css.lstrip(), encoding='utf-8', newline='\n')
index = root / 'expert/index.html'
index.write_text(re.sub(r'href="expert\.css(?:\?[^\"]*)?"', 'href="expert.css?v=20261206-brief"', index.read_text(encoding='utf-8')), encoding='utf-8', newline='\n')
print('Updated KeepExpert consultation card width and responsive spacing.')
