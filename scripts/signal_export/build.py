#!/usr/bin/env python3
"""수출 성공사례 라이브러리(#export-success) 빌더.

입력: scripts/signal_export/playbooks.json (유형 플레이북·Agent 템플릿·사례 보강)
      signal/export-cases.json (사례 원본, cases 필드 유지)
      signal/agents/agents.json (7개 Agent 산출물)
출력: signal/export-cases.json (사례+유형+Agent 계획), signal/index.html 의 #export-success 섹션
렌더: signal/assets/signal-export.js / .css
"""
import json, re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
V = '20261213-export11'
P = json.loads((R / 'scripts/signal_export/playbooks.json').read_text())
CP = R / 'signal/export-cases.json'
D = json.loads(CP.read_text())
AG = {a['id']: a for a in json.loads((R / 'signal/agents/agents.json').read_text())['agents']}
BASE = ('company industry country type product profile goal process fact website websiteStatus '
        'url date agent human output sourceStatus checkedAt outcomeKind successFactors research sourceLinks reviewStatus agentRoles').split()

cases = []
for c in D['cases']:
    c = {k: c.get(k) for k in BASE if k in c}
    o = P['overrides'].get(c['company'])
    if o:
        for k, v in o.items():
            c.setdefault(k, v)
        c.setdefault('sourceStatus', '공개 원문 확인')
        c.setdefault('checkedAt', '2026-12-12')
        c.setdefault('websiteStatus', '미확인')
    t = P['types'][c['type']]
    ctx = {'product': c['product'], 'country': c['country'] if c['country'] not in ('미확인', '다국가') else '목표국',
           'industry': c['industry'], 'agent': c['agent'],
           **{k: t[k] for k in ('gtm', 'buyer', 'sales', 'voucher')}}
    fill = lambda s: re.sub(r'\{(\w+)\}', lambda m: ctx[m.group(1)], s)
    fill2 = lambda s: fill(fill(s))
    pr = c.get('process') or ''
    c['steps'] = [x.strip() for x in re.split(r'→|;' if '→' in pr else r'→|;|, ', pr) if x.strip()]
    c['plan'] = [{'id': k, 'no': a['no'], 'name': a['name'] + ' Agent', 'task': fill2(a['t']), 'output': AG[k]['output']}
                 for k, a in P['agents'].items()]
    c['decide'] = [c['human']] + [h for h in t['human'] if h != c['human']]
    cases.append(c)

types = []
for name, t in P['types'].items():
    types.append({'name': name, 'count': sum(c['type'] == name for c in cases),
                  **{k: v for k, v in t.items() if k not in ('gtm', 'buyer', 'sales', 'voucher')},
                  'agentFocus': {k: t[k] for k in ('gtm', 'buyer', 'sales', 'voucher')}})

out = {'updated': D.get('updated', '2026-12-12'), 'target': D.get('target', 100), 'head': P['head'],
       'types': types, 'cases': cases}
CP.write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')

# index.html: 정적 사례 마크업을 JS 렌더 컨테이너로 교체
ip = R / 'signal/index.html'
h = ip.read_text()
i = h.find('<section id="export-success"')
e = h.find('</section>', i) + len('</section>')
assert i > 0 and e > i
sec = ('<section id="export-success" class="section es-sec"><div class="wrap">'
       '<div data-es="app" aria-live="polite"><p class="es-loading">수출 성공사례를 불러오는 중…</p></div>'
       '</div></section>')
h = h[:i] + sec + h[e:]
css = f'<link rel="stylesheet" href="assets/signal-export.css?v={V}">'
js = f'<script src="assets/signal-export.js?v={V}" defer></script>'
css_re = r'<link rel="stylesheet" href="assets/signal-export\.css\?v=[^"]*">'
js_re = r'<script src="assets/signal-export\.js\?v=[^"]*" defer></script>'
h = re.sub(css_re, css, h) if re.search(css_re, h) else h.replace('</head>', css + '</head>', 1)
h = re.sub(js_re, js, h) if re.search(js_re, h) else h.replace('</body>', js + '</body>', 1)
ip.write_text(h)
print('cases', len(cases), 'types', len(types))
