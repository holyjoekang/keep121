"""Offline checks for public snapshots, duplicate names, next-session entry and maturity."""
from update import OUT, date, timedelta, json, choose, track, SYMBOL, math

data = json.loads(OUT.read_text())
history = data['history']
assert 1 <= len(history) <= 52 and data['date']==history[0]['date']
assert [g['date'] for g in history]==sorted({g['date'] for g in history},reverse=True)
for group in history:
    top = group['top']
    assert len(top)==len({g['issuer'] for g in top})==10
    assert group['count']>=group['issuers']*3>=30
    assert len(group['starts'])==len(group['spy'])==4
    assert group['starts']==sorted(set(group['starts']))
    assert len(set(group['symbols']))==len(group['symbols'])==21
    assert group['symbols']==['SPY']+[s for g in top for s in (g['funds'][0]['symbol'],g['stock']['symbol'])]
    assert all(a['score']>=b['score'] for a,b in zip(top,top[1:]))
    for g in top:
        funds = g['funds']
        assert len(funds)>=3 and g['assets']==sum(f['aum'] for f in funds)
        assert all(a['nav'][0]>=b['nav'][0] for a,b in zip(funds,funds[1:]))
        assert all(len(f['nav'])==4 and f['aum']>=1e8 and SYMBOL.fullmatch(f['symbol']) for f in funds)
        assert abs(g['score']-sum(f['nav'][0]*f['aum'] for f in funds)/g['assets'])<.00001
        s = g['stock']
        assert s['heldBy'] in {f['symbol'] for f in funds}
        assert 0<s['weight']<=100 and SYMBOL.fullmatch(s['symbol']) and len(s['past'])==4
        assert 0<=(date.fromisoformat(group['date'])-date.fromisoformat(s['disclosed'])).days<=120
    if 'track' in group:
        tr = group['track']
        assert group['date'] < tr['entry'] <= tr['dates'][0] <= data['date']
        assert 1<=len(tr['dates'])<=7 and set(tr['returns'])==set(group['symbols'])
        assert all(tr['entry']<d<=tr['dates'][0] for d in tr['dates'][1:])
        assert all(len(r)==len(tr['dates']) and all(p is None or math.isfinite(p) for p in r)
                   for r in tr['returns'].values())
# Duplicate stock and an ETF with no US-listed equity in the public holdings.
firms=[dict(funds=[dict(symbol=s) for s in group]) for group in ('A','B','CD')]
def sample(sym):
    return [dict(symbol=s,disclosed='2026-12-22') for s in dict(A='X',B='XY',C='',D='Z')[sym]]
choose(firms,date(2026,12,24),sample)
assert [g['stock']['symbol'] for g in firms]==list('XYZ')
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
print(len(history),'weeks verified: 10 issuers, 10 ETFs, 10 equities, weights, deduplication and forward dates')
