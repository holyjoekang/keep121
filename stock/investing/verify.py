"""Offline coverage, including a holiday, a missing close and six-month freeze."""
from datetime import date, timedelta
import json
import sys
from update import read_picks, build, OUT, BENCH

groups = read_picks()
data = json.loads(OUT.read_text())
expected = {(g['published'], code): g['article'] for g in groups for code, *_ in g['stocks']}
seen = set()
for row in data['rows']:
    key = (row['published'], row['code'])
    assert key not in seen and expected[key] == row['article']
    seen.add(key)
    days, asset, index = row['quotes']
    assert 1 <= len(days) == len(asset) == len(index) <= 7
    assert days == sorted(set(days)) and row['published'] < days[0]
    assert asset[0] > 0 and all(p > 0 for p in index)
    assert all(p is None or p > 0 for p in asset)
    end, price, market = row['latest']
    assert days[-1] <= end <= data['date'] and price > 0 and market > 0
    assert end == (days[-1] if len(days) == 7 else data['date'])
    if end == days[-1] and len(days) > 1:
        assert [price, market] == [asset[-1], index[-1]]
assert seen
if "--published" in sys.argv:
    assert all(k in seen or k[0] >= data["date"] for k in expected)
g = dict(published='2026-12-24', article='1234567', total=1, stocks=[['000270','기아','test']])
start = date(2026, 12, 24)
days = [start, start+timedelta(days=4), start+timedelta(days=12), date(2027,6,28)]
bars = {BENCH: {d:[100,110] for d in days}, '000270': {d:[200,180] for d in days}}
del bars['000270'][days[2]]
partial = build([g], bars, days[1], {})
assert partial['rows'][0]['quotes'][0] == ['2026-12-28']
try:
    build([g], bars, days[2], partial)
except ValueError:
    pass
else:
    raise AssertionError('Missing latest price')
for i in range(13,186):
    d = start+timedelta(days=i)
    if d.weekday() < 5:
        for symbol in bars:
            bars[symbol][d] = [90,95]
done = build([g], bars, days[-1], partial)
assert done['rows'][0]['quotes'][1][:2] == [200, None]
assert build([g], {BENCH:bars[BENCH]}, days[-1], done) == done
print(len(seen), 'Investing.com records, calendar and missing prices passed')
