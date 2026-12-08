"""Independent numeric, provenance and generated-offline-asset verification."""
import json, subprocess, math, re, random
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
D=json.loads((ROOT/'signal/gtm/data.json').read_text(encoding='utf-8'))
assert len(D['accounts'])==33
assert len({c['id'] for c in D['accounts']})==33
js="const m=require('./signal/gtm/model.js'),d=require('./signal/gtm/data.json');console.log(JSON.stringify(Object.fromEntries(Object.keys(m.profiles).map(p=>[p,m.rank(d,p)]))))"
ranks=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT,encoding='utf-8'))
for profile, rows in ranks.items():
    assert len(rows)==33
    for c in rows:
        p=c['score']['parts']
        base=(p[0]+p[1]+p[2]+p[4]+p[5])*90/85+p[3]*10/15
        expected=base+(c['acc'] or 0)+(c['bonus'] or 0)
        assert abs(expected-c['score']['earned'])<.01
        assert abs(expected+20-c['score']['ceiling'])<.01
        assert c['score']['final'] is None and c['acc'] is None and c['bonus'] is None
        assert 0<=expected<=100
        assert c['signal']['url'].startswith('https://') and c['signal']['sources']
        assert c['trade']['records']==[]
        assert all(n['source']==c['signal']['url'] for n in c['nodes'])
        if c['signal']['opportunityKind']=='ongoing-program':assert p[1]<=8 and p[2]<=6
        if c['signal']['contact']['status']!='official-channel':assert p[3]<=4
    assert all(a['score']['earned']>=b['score']['earned'] for a,b in zip(rows,rows[1:]))
random.seed(12)
cases=[{'b1':3,'b2':3,'b3':10,'td':[1]*3,'tf':[1]*3,'r':[0,0],'acc':15,'bonus':5}]
for _ in range(40):
    cases.append(dict(b1=random.randint(1,3),b2=random.randint(1,3),b3=random.random()*10,td=[random.choice([0,.25,.5,1]) for _ in range(3)],tf=[random.choice([0,.25,.5,1]) for _ in range(3)],r=[random.choice([0,.25,.5,1]) for _ in range(2)],acc=random.random()*15,bonus=random.random()*5))
result=json.loads(subprocess.check_output(['node','-e',"const m=require('./signal/gtm/model.js');let d='';process.stdin.on('data',x=>d+=x);process.stdin.on('end',()=>console.log(JSON.stringify(JSON.parse(d).map(m.original))))"],input=json.dumps(cases),cwd=ROOT,encoding='utf-8'))
for c,r in zip(cases,result):
    timing=lambda a:1+.6*a[0]+.2*a[1]+.2*a[2]
    d=c['b1']/3*timing(c['td']);f=c['b2']/3*timing(c['tf'])
    score=(90*(.5*d+.5*f)/2+c['b3'])*(1-.6*c['r'][0]-.4*c['r'][1])+c['acc']+c['bonus']
    assert abs(score-r['final'])<.000001
assert result[0]['final']==120
html=(ROOT/'signal/gtm/china-top10-brief.html').read_text(encoding='utf-8')
assert 'id="gtm-data"' in html
assert not re.search(r'<script[^>]+src=',html)
assert not re.search(r'<link[^>]+rel="stylesheet"',html)
assert not re.search(r'<(?:img|use)[^>]+(?:src|href)="/(?!/)',html)
nodechecks="""const assert=require('node:assert/strict'),m=require('./signal/gtm/model.js'),d=require('./signal/gtm/data.json');
assert.equal(m.original(d.accounts[0].original),null);
const h='month,direction,country,cnPort,foreignPort,valueUsd,shipments\\n';
assert.equal(m.parseCSV(h+'2026-12,export,Korea,Shanghai,Busan,100,2')[0].valueUsd,100);
for(const row of ['2026-13,export,Korea,Shanghai,Busan,100,2','2026-12,export,Korea,Shanghai,Busan,-100,2','2026-12,export,Korea,Shanghai,Busan,100,1.2'])assert.throws(()=>m.parseCSV(h+row));
assert.throws(()=>m.parseCSV(h+'2026-12,export,Korea,Shanghai,Busan,100,2\\n2026-12,export,Korea,Shanghai,Busan,200,3'));
assert.equal(m.parseCSV(h).length,0);console.log('Null, CSV validation and duplicate checks passed');"""
subprocess.check_call(['node','-e',nodechecks],cwd=ROOT)
print('PASS: 33 accounts × 3 profiles, independent scores, 41 original formula cases, provenance and offline bundle')
