"""Offline checks on reference dates, ranking order and the published ETF feed."""
from datetime import date, timedelta
from weekly import ROOT, shift, json, positive
from etf.update import universe, returns, INDEX
import runpy
execution = runpy.run_path(str(ROOT/"test"/"update.py"))["execution"]

assert shift(date(2024,3,31),-1)==date(2024,2,29)
assert shift(date(2026,8,31),6)==date(2027,2,28)
assert execution(date(2026,12,24),[date(2026,12,28),date(2027,1,4)])==[date(2026,12,28),date(2027,1,4)]
assert universe('Nasdaq Traded|Symbol|Security Name|ETF|Test Issue\nY|A|Test|Y|Y\nY|B|Note ETNs|Y|N\nY|C|Clean ETF|Y|N\n')=={'C':'Clean ETF'}
end=date(2026,12,18)
sessions=[end-timedelta(days=8),shift(end,-1),shift(end,-3),shift(end,-6)]
names={str(i):'sample' for i in range(12)}
values={s:{d:100 for d in sessions} for s in list(names)+INDEX}
for i,s in enumerate(values):
    values[s][end]=100+i
del values['11'][sessions[0]]
test=returns(names,values,end)
assert test['periods'][0]['top'][0]['symbol']=='10'
assert test['periods'][0]['start']==str(sessions[0])
assert test['periods'][1]['top'][0]['symbol']=='11'
assert test['periods'][1]['indices']==[12,13]
history=json.loads((ROOT/'etf/history.json').read_text())
assert 0<len(history)<=52
assert [r['date'] for r in history]==sorted({r['date'] for r in history},reverse=True)
for row in history:
    assert len(row['periods'])==4
    assert row['universe']>=row['priced']>=row['universe']*.95
    for p in row['periods']:
        assert p['start']<row['date'] and len(p['indices'])==2
        assert row['priced']>=p['count']>10
        top=p['top']
        assert len(top)==len({x['symbol'] for x in top})==10
        assert top==sorted(top,key=lambda x:-x['pct'])
        for x in top:
            assert positive(x['start']) and positive(x['end'])
            assert abs(x['pct']-(x['end']/x['start']-1)*100)<.000001
print('Weekly dates, exclusions, 4 ETF periods × 10 leaders and both benchmarks passed')
