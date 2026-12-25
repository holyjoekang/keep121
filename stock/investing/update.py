"""Price verified Investing.com disclosures using KeepStock's Korean market rules."""
from datetime import date
import json
from pathlib import Path
import re
import runpy
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from weekly import FRIDAY, save

# The broker script is named update.py too. Import its pure helpers without
# starting its broker query or depending on a package called "test".
broker = runpy.run_path(str(HERE.parent / 'test' / 'update.py'))
BENCH = broker['BENCH']
OUT = HERE / 'weekly.json'


def read_picks():
    picks = json.loads((HERE / 'picks.json').read_text(encoding='utf-8'))
    seen = set()
    for group in picks:
        day = date.fromisoformat(group['published'])
        stocks = group['stocks']
        if not (0 < len(stocks) <= group['total'] and re.fullmatch(r'\d+', group['article'])):
            raise ValueError(group)
        for code, name, note in stocks:
            key = (day.year, day.month, code)
            if key in seen or not re.fullmatch('[0-9A-Z]{6}', code) or not name.strip() or not note.strip():
                raise ValueError(key)
            seen.add(key)
    if not seen:
        raise ValueError('No disclosed picks')
    return sorted(picks, key=lambda g: g['published'], reverse=True)


def build(picks, prices, cutoff, old):
    sessions = sorted(d for d in prices[BENCH] if d <= cutoff)
    if not sessions or (cutoff-sessions[-1]).days > 6 or str(sessions[-1]) < old.get('date', ''):
        raise ValueError('Stale Korean market calendar')
    end = sessions[-1]
    rows = []
    prior = {(r['published'], r['code']): r for r in old.get('rows', [])}
    for group in picks:
        pub = group['published']
        day = date.fromisoformat(pub)
        for code, name, note in group['stocks']:
            previous = prior.pop((pub, code), {})
            row = dict(published=pub, article=group['article'], total=group['total'],
                       name=name, code=code, note=note)
            if len(previous.get('quotes', [[]])[0]) == 7:
                rows.append({**previous, **row})
                continue
            if day < sessions[0]:
                raise ValueError('Incomplete calendar for '+pub)
            days = broker['execution'](day, sessions)
            if not days:
                continue  # no completed session since publication
            def series(symbol):
                return [prices[symbol].get(d, [None, None])[int(i > 0)] for i, d in enumerate(days)]
            quotes = [list(map(str, days)), series(code), series(BENCH)]
            last = days[-1] if len(days) == 7 else end
            latest = [str(last), prices[code].get(last, [None, None])[1], prices[BENCH][last][1]]
            if not quotes[1][0] or not latest[1]:
                raise ValueError('Missing opening or final price for '+code)
            if previous:
                history = previous['quotes']
                if quotes[0][:len(history[0])] != history[0] or any(
                    before and not after for before, after in zip(history[1], quotes[1])
                ):
                    raise ValueError('Lost historical data for '+code)
            rows.append(dict(**row, quotes=quotes, latest=latest))
    if prior or not rows:
        raise ValueError('Refusing to discard tracked recommendations')
    return dict(date=str(end), rows=rows)


if __name__ == '__main__':
    picks = read_picks()
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    done = {(x['published'], x['code']) for x in old.get('rows', []) if len(x['quotes'][0]) == 7}
    codes = {code for g in picks for code, *_ in g['stocks'] if (g['published'], code) not in done}
    data = build(picks, broker['quotes']([BENCH, *sorted(codes)]), FRIDAY, old)
    save(OUT, data)
    print('Investing.com', data['date'], len(data['rows']), 'public picks')
