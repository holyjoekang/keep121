"""Offline checks for public snapshots, duplicate names, next-session entry and maturity."""
from update import OUT, date, timedelta, json, choose, track, SYMBOL, math

data = json.loads(OUT.read_text())
history = data['history']
assert data['schema']==2
assert 1 <= len(history) <= 52 and data['date']==history[0]['date']
assert [g['date'] for g in history]==sorted({g['date'] for g in history},reverse=True)
for group in history:
    top = group['top']
    assert len(top)==10 and group['count']>=150
    assert len(group['starts'])==len(group['spy'])==4
    assert group['starts']==sorted(set(group['starts']))
    assert len(set(group['symbols']))==len(group['symbols'])==21
    assert group['symbols']==['SPY']+[s for g in top for s in (g['etf']['symbol'],g['stock']['symbol'])]
    assert top == sorted(top,key=lambda p:(-p['etf']['nav'][0],p['etf']['symbol']))
    for pair in top:
        f,s = pair['etf'],pair['stock']
        assert f['symbol']==s['heldBy'] and f['aum']>=1e8
        assert SYMBOL.fullmatch(f['symbol']) and SYMBOL.fullmatch(s['symbol'])
        assert len(f['nav'])==len(s['past'])==4 and math.isfinite(f['nav'][0])
        assert all(n is None or math.isfinite(n) for n in [*f['nav'], *s['past']])
        assert 0<s['weight']<=100 and s['position']>0
        assert 0<=(date.fromisoformat(group['date'])-date.fromisoformat(s['disclosed'])).days<=120
    if 'track' in group:
        tr = group['track']
        assert group['date'] < tr['entry'] <= tr['dates'][0] <= data['date']
        assert 1<=len(tr['dates'])<=7 and set(tr['returns'])==set(group['symbols'])
        assert all(tr['entry']<d<=tr['dates'][0] for d in tr['dates'][1:])
        assert all(len(r)==len(tr['dates']) and all(p is None or math.isfinite(p) for p in r)
                   for r in tr['returns'].values())
# A duplicate, an empty holding list, a mismatched ETF and stale/future disclosures.
def sample(sym):
    return [dict(symbol=s, heldBy='A' if sym=='D' else sym, weight=10-i,position=i+1,
                 disclosed={'E':'2025-12-22','F':'2026-12-25'}.get(sym,'2026-12-22'))
            for i,s in enumerate(dict(A='X',B='XY',C='',D='N',E='F',F='P',G='Z')[sym])]
pool=[dict(symbol=s) for s in 'ABCDEFG']
picked=choose(pool,date(2026,12,24),sample,3)
assert [(p['etf']['symbol'],p['stock']['symbol']) for p in picked] == [('A','X'),('B','Y'),('G','Z')]
try:
    choose(pool,date(2026,12,24),sample,4)
except ValueError:
    pass
else:
    raise AssertionError('Partial group accepted')
start=date(2026,12,24)
days=[start+timedelta(days=n) for n in range(190) if (start+timedelta(days=n)).weekday()<5 and n!=1]
prices={'TEST':{d:100+i for i,d in enumerate(days)}}
example={'date':str(start),'symbols':['TEST']}
track(example,days[:1],prices)
assert 'track' not in example
track(example,days[:3],prices)
assert example['track']['entry']=='2026-12-28'
assert example['track']['returns']['TEST']==[round(100/101,5)]
track(example,days,prices)
assert len(example['track']['dates'])==7
assert example['track']['dates'][0]==example['track']['dates'][-1]=='2027-06-28'
print(len(history),'weeks verified: 10 ETFs, 10 directly held equities, weights, deduplication and forward dates')
