"""KeepStock. Fixed ETF panel, Friday information, next-session execution in USD."""
import math
import base64
import re
import struct
from itertools import accumulate
from bisect import bisect_right
from datetime import date, timedelta

from update import FRIDAY, ROOT, fetch, json, save, shift

OUT = ROOT / 'investing' / 'benchmark.json'
FUNDS = ('QQQ', 'IWF', 'IWD', 'QUAL', 'MTUM', 'VLUE', 'USMV', 'RSP', 'VIG', 'IWM')
MARKET = 'SPY'
PANEL = (MARKET,) + FUNDS
RULES = ('combined', 'six', 'year', 'momentum', 'defensive', 'long')
COST = .001  # per side on changes, no additional fee while holding


SOURCE = 'https://totalrealreturns.com/n/' + ','.join(PANEL) + '?start=2015-01-02'


def parse_chart(html):
    """Read only the public USD growth-of-$10,000 chart. No page JavaScript execution."""
    if 'Total Return Stock Chart (Dividends Reinvested)' not in html:
        raise ValueError('Unrecognized nominal total return page')
    offsets = re.search(r'sharedDatesColumnInput\s*=\s*(\[[\d,\s]+\])', html)
    scripts = re.findall(r'<script\b[^>]*>(.*?)</script>', html, re.S)
    charts = [s for s in scripts if 'window.sharedDatesColumn,' in s and 'price_chart_plot_holder' in s]
    if not offsets or len(charts) != 1:
        raise ValueError('Missing total return chart')
    days = [date(1970, 1, 1)+timedelta(days=n) for n in accumulate(json.loads(offsets[1]))]
    if days != sorted(set(days)) or any(d.weekday() > 4 for d in days):
        raise ValueError('Invalid trading calendar')
    labels = re.findall(r'label:\s*"([A-Z]+)"', charts[0])
    columns = re.findall(r'window\.decodeFloat32Column\("([A-Za-z0-9+/=]+)"\)', charts[0])
    if tuple(labels) != PANEL or len(columns) != len(PANEL):
        raise ValueError('ETF order or coverage changed: '+str(labels))
    quotes = {}
    for ticker, encoded in zip(labels, columns, strict=True):
        values = struct.unpack(f'<{len(days)}f', base64.b64decode(encoded, validate=True))
        if not math.isfinite(values[0]) or abs(values[0]-10000) > 1:
            raise ValueError('Invalid initial value for '+ticker)
        quotes[ticker] = dict(zip(days, values, strict=True))
    return quotes


def change(values, a, b):
    return values[b] / values[a] - 1


def deviation(values):
    avg = math.fsum(values) / len(values)
    return math.sqrt(math.fsum((x-avg)**2 for x in values) * 252 / len(values))


def drawdown(values):
    peak = values[0]
    worst = 0.
    for value in values:
        peak = max(peak, value)
        worst = min(worst, value / peak - 1)
    return worst


def anchors(days, end):
    return [bisect_right(days, shift(days[end], -12 * i)) - 1 for i in range(5, -1, -1)]


def yearly(v, cuts):
    return [change(v, a, b) for a, b in zip(cuts, cuts[1:])]


def compound(v, start, end, days):
    return (v[end] / v[start]) ** (365.2425 / (days[end] - days[start]).days) - 1


def indicators(days, series, last, detail=False):
    """All windows close by last. Use only completed 12-month blocks for consistency."""
    cuts = anchors(days, last)
    if cuts[0] < 0:
        raise ValueError('Missing five-year lookback')
    prior, short, long = [bisect_right(days, shift(days[last], -n)) - 1 for n in (1, 7, 13)]
    spy = series[MARKET]
    benchmark = yearly(spy, cuts)
    spy_daily = [change(spy, j-1, j) for j in range(cuts[0]+1, last+1)]
    output = []
    for symbol in FUNDS:
        v = series[symbol]
        six = change(v, short, prior) - change(spy, short, prior)
        twelve = change(v, long, prior) - change(spy, long, prior)
        daily = [change(v, j-1, j) for j in range(cuts[0]+1, last+1)]
        active = [r-s for r, s in zip(daily, spy_daily)]
        tracking = deviation(active)
        ir = sum(active) / len(active) * 252 / tracking if tracking > 1e-10 else 0.
        years = yearly(v, cuts)
        wins = sum(x > y + 1e-10 for x, y in zip(years, benchmark))
        growth = compound(v, cuts[0], last, days)
        ahead = growth > compound(spy, cuts[0], last, days) + 1e-10
        row = dict(symbol=symbol, six=six, twelve=twelve, ir=ir, wins=wins,
                   cagr=growth, eligible=ahead and wins >= 3 and min(six, twelve, ir) > 0,
                   year=years[-1], vol=deviation(daily[cuts[-2]-cuts[0]:]))
        if detail:
            row.update(years=years, mdd=drawdown(v[cuts[0]:last+1]))
        output.append(row)
    return sorted(output, key=lambda r: (not r['eligible'], -r['ir'], r['symbol']))


def signals(rows):
    # No optimization over the test period. Secondary strategies are comparators only.
    return {
        'combined': rows[0]['symbol'] if rows[0]['eligible'] else MARKET,
        'six': max(rows, key=lambda r: r['six'])['symbol'],
        'year': max(rows, key=lambda r: r['year'])['symbol'],
        'momentum': max(rows, key=lambda r: (r['six'] + r['twelve']) / max(r['vol'], 1e-8))['symbol'],
        'defensive': min(rows, key=lambda r: r['vol'])['symbol'],
        'long': max(rows, key=lambda r: r['cagr'])['symbol'],
    }


def run(days, series, start):
    """Action at close j reflects only data through j-1. The first holding predates start."""
    decisions = {i+1: signals(indicators(days, series, i)) for i in range(start-10, len(days)-1)
                 if days[i].isocalendar()[:2] != days[i+1].isocalendar()[:2]}
    first = max(i for i in decisions if i <= start)
    held = decisions[first].copy()
    paths = {k: [1.] for k in RULES}
    changes = {k: 0 for k in RULES}
    for i in range(start+1, len(days)):
        for rule, values in paths.items():
            v = series[held[rule]]
            next_value = values[-1] * v[i] / v[i-1]
            if i in decisions and i < len(days)-1 and decisions[i][rule] != held[rule]:
                next_value *= (1-COST)**2
                changes[rule] += 1
                held[rule] = decisions[i][rule]
            values.append(next_value)
    return paths, changes, [i-start for i in decisions if start < i < len(days)-1]


def performance(v, spy, days, points, cuts):
    annual = yearly(v, cuts)
    weeks = list(zip(points, points[1:]))
    spreads = [change(v, a, b)-change(spy, a, b) for a,b in weeks]
    return dict(cagr=compound(v, 0, len(days)-1, days), total=change(v, 0, -1),
                training=compound(v, 0, cuts[3], days), check=compound(v, cuts[3], len(days)-1, days),
                mdd=drawdown(v), years=annual, wins=sum(a > b + 1e-10 for a,b in zip(annual, yearly(spy, cuts))),
                weekWins=sum(x>1e-10 for x in spreads), weekLosses=sum(x < -1e-10 for x in spreads))


def pct(x):
    return round(100 * x, 5)


def fields(row):
    return {k: ([pct(x) for x in value] if k == 'years' else
                round(value, 5) if k == 'ir' else pct(value) if isinstance(value, float) else value)
            for k, value in row.items()}


def select_rule(results, market):
    """Select by first three years only. Later results may veto but cannot promote a runner-up."""
    rule = max(RULES, key=lambda k: results[k]['training'])
    best = results[rule]
    passed = (best['wins'] >= 3 and
              all(best[k] > market[k] + 1e-10 for k in ('training', 'check', 'cagr')))
    return rule, passed


def snapshot(quotes, cutoff, old=None):
    old = old or {}
    days = sorted(d for d in quotes[MARKET] if d <= cutoff)
    end = days[-1]
    if (cutoff-end).days > 1 or str(end) < old.get('date', '') or cutoff.weekday() != 4:
        raise ValueError('Stale market or incomplete week')
    if old.get('date') == str(end):
        return old  # freeze same-week selections on manual reruns
    start = anchors(days, len(days)-1)[0]
    if start < 1280:
        raise ValueError('Need over ten years including pre-test history')
    first = anchors(days, start-10)[0]
    if first < 0 or any((b-a).days > 6 for a,b in zip(days[first:], days[first+1:])):
        raise ValueError('Insufficient SPY coverage')
    days = days[first:]
    start -= first
    series = {}
    sessions = set(days)
    for symbol in PANEL:
        if {d for d in quotes[symbol] if days[0] <= d <= cutoff} != sessions:
            raise ValueError('Mismatched trading dates for '+symbol)
        values = [quotes[symbol].get(d) for d in days]
        if any(v is None or not math.isfinite(v) or v <= 0 for v in values):
            raise ValueError('Incomplete adjusted closes for '+symbol)
        series[symbol] = values
    paths, changes, points = run(days, series, start)
    window = days[start:]
    cuts = anchors(window, len(window)-1)
    if cuts[0] != 0 or len(points) < 255:
        raise ValueError('Incomplete validation period')
    spy = series[MARKET][start:]
    candidates = indicators(days, series, len(days)-1, True)
    market = performance(spy, spy, window, points, cuts)
    results = {k: dict(**performance(v, spy, window, points, cuts), switches=changes[k])
               for k, v in paths.items()}
    rule, passed = select_rule(results, market)
    now = signals(candidates)
    choice = now[rule]
    for k in RULES:
        results[k]['signal'] = now[k]
    pick = choice if passed else MARKET
    log = [dict(date=r['date'], pick=r['pick']) for r in old.get('history', []) if r['date'] < str(end)][:51]
    for row in log:
        j = bisect_right(days, date.fromisoformat(row['date']))
        k = next((k for k in range(j+1, len(days)) if days[k].isocalendar()[:2] != days[j].isocalendar()[:2]), None)
        if k is not None:
            row.update(entry=str(days[j]), exit=str(days[k]), result=pct(change(series[row['pick']], j, k)),
                       market=pct(change(series[MARKET], j, k)))
    sample = [bisect_right(window, shift(end, -i))-1 for i in range(60, -1, -1)]
    return dict(date=str(end), start=str(window[0]), rule=rule, pick=pick, signal=choice, passed=passed,
                market=fields(market), rules={k:fields(v) for k,v in results.items()},
                funds=[fields(r) for r in candidates], weeks=len(points)-1, costBps=round(COST*10000),
                dates=[str(window[i]) for i in cuts],
                trend=[[str(window[i]), pct(change(paths[rule],0,i)), pct(change(spy,0,i))] for i in sample],
                history=[dict(date=str(end),pick=pick), *log])


def validate(data):
    assert data['start'] == data['dates'][0] < data['date'] == data['dates'][-1]
    assert len(data['dates']) == 6 and data['weeks'] >= 254
    assert set(data['rules']) == set(RULES) and data['costBps'] == round(COST*10000)
    assert len(data['funds']) == len(FUNDS) and {f['symbol'] for f in data['funds']} == set(FUNDS)
    assert data['rule'] in RULES
    assert data['rules'][data['rule']]['signal'] == data['signal']
    assert all(r['signal'] in PANEL for r in data['rules'].values())
    winner = data['rules'][data['rule']]
    assert max(r['training'] for r in data['rules'].values()) == winner['training']
    for field in ('training', 'check', 'cagr'):
        if data['passed']:
            assert winner[field] >= data['market'][field]
    if data['passed']:
        assert winner['wins'] >= 3
    for r in [*data['rules'].values(), data['market']]:
        assert 0 <= r['weekWins'] + r['weekLosses'] <= data['weeks']
        assert abs(100*(math.prod(1+x/100 for x in r['years'][3:])**.5-1)-r['check']) < .5
    assert data['pick'] == (data['signal'] if data['passed'] else MARKET)
    for r in [*data['rules'].values(), data['market'], *data['funds']]:
        assert len(r['years']) == 5 and -100 <= r['mdd'] <= 0 and 0 <= r['wins'] <= 5
        assert abs(100*(math.prod(1+x/100 for x in r['years'])**.2-1)-r['cagr']) < .2
    assert len(data['trend']) == 61 and data['trend'][0][1:] == [0,0]
    assert data['trend'][-1] == [data['date'], data['rules'][data['rule']]['total'], data['market']['total']]
    h = data['history']
    assert 1 <= len(h) <= 52 and h[0] == dict(date=data['date'],pick=data['pick'])
    assert [r['date'] for r in h] == sorted({r['date'] for r in h},reverse=True)
    assert all(r['pick'] in PANEL for r in h)
    json.dumps(data, allow_nan=False)


if __name__ == '__main__':
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    prices_by_symbol = parse_chart(fetch(SOURCE).decode())
    result = snapshot(prices_by_symbol, FRIDAY, old)
    validate(result)
    save(OUT, result)
    print(result['date'], result['pick'], result['weeks'])
