"""US equity ETF issuer ranks and forward tracking of published weekly picks."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from html import unescape
from pathlib import Path
import math
import re
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from weekly import ROOT, FRIDAY, ZoneInfo, date, datetime, timedelta, json, fetch, positive, shift, save
from etf.products import classify

OUT = ROOT/'investing'/'weekly.json'
NY = ZoneInfo('America/New_York')
COLUMNS = ('name subtype description issuer brand asset_class leveraged_flag leverage_ratio '
           'index_tracked aum time nav_total_return.1Y nav_total_return.6M '
           'nav_total_return.3M nav_total_return.1M').split()
EXCLUDE = re.compile(r'option|cover(ed)? call|putwrite|buffer|defined outcome|0dte|buywrite|weeklypay|synthetic|hedged equity', re.I)
SYMBOL = re.compile(r'[A-Z]{1,6}(?:[.-][A-Z])?')


def screen():
    query = {'filter': [{'left':'type', 'operation':'equal', 'right':'fund'}],
             'range':[0,15000], 'columns':COLUMNS}
    return json.loads(subprocess.check_output([
        'curl','-fsS','--max-time','50','--retry','2','-H','Content-Type: application/json',
        '-d',json.dumps(query),'https://scanner.tradingview.com/america/scan']))


def local_day(ts):
    return datetime.fromtimestamp(ts, NY).date()


def rank(feed, end):
    data = feed['data']
    if len(data) != feed['totalCount'] or len(data) < 4000:
        raise ValueError('Incomplete US fund directory')
    equity = {x['d'][5] for x in data if x['d'][0] in ('SPY','IVV','VTI')}
    if len(equity) != 1 or None in equity:
        raise ValueError('Unknown equity category')
    families = defaultdict(list)
    seen = set()
    for item in data:
        exchange = item['s'].split(':')[0]
        sym, kind, name, issuer, brand, asset, flag, ratio, index, aum, ts, year, *short = item['d']
        if (exchange not in ('NASDAQ','AMEX','CBOE','NYSE') or kind != 'etf' or asset not in equity
            or not issuer or flag != 'Non-leveraged' or index != 'No Underlying Index'
            or not positive(aum) or aum < 1e8 or year is None or not math.isfinite(year)
            or not ts or local_day(ts) != end or not SYMBOL.fullmatch(sym)
            or EXCLUDE.search(name) or classify(sym,name,(flag,ratio,index)) != (False,False)):
            continue
        if sym in seen:
            raise ValueError('Duplicate ETF '+sym)
        seen.add(sym)
        families[issuer].append(dict(symbol=sym,name=name,brand=brand or issuer,
                                     aum=round(aum),nav=[year,*short],exchange=exchange))
    ranked = []
    for issuer, funds in families.items():
        if len(funds) < 3:
            continue
        funds.sort(key=lambda f:(-f['nav'][0],f['symbol']))
        assets = sum(f['aum'] for f in funds)
        score = sum(f['aum']*f['nav'][0] for f in funds)/assets
        ranked.append(dict(issuer=issuer,assets=assets,score=round(score,6),funds=funds))
    ranked.sort(key=lambda x:(-x['score'], x['issuer']))
    if len(ranked)<20 or sum(len(g['funds']) for g in ranked)<150:
        raise ValueError('Insufficient issuer coverage')
    return ranked


def plain(raw):
    return unescape(re.sub(r'<[^>]*>', '', raw)).strip()


def holdings(sym):
    text = fetch('https://stockanalysis.com/etf/'+sym.lower()+'/holdings/').decode()
    return parse_holdings(sym,text)


def parse_holdings(sym, text):
    if sym+' Holdings' not in plain(text) or '<tbody>' not in text:
        raise ValueError('Unexpected holdings page '+sym)
    stamp = re.search(r'Updated\s+([A-Z][a-z]{2} \d+, \d{4})', plain(text))
    if not stamp:
        raise ValueError('No holdings date '+sym)
    asof = datetime.strptime(stamp[1],'%b %d, %Y').date()
    table = text.split('<tbody>',1)[1].split('</tbody>',1)[0]
    stocks = []
    rows = re.findall(r'<tr\b[^>]*>(.*?)</tr>', table, re.S)
    if not rows:
        raise ValueError('Missing holdings '+sym)
    for row in rows:
        cells = [plain(x) for x in re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.S)]
        if len(cells)<4 or 'href="/stocks/' not in row or not SYMBOL.fullmatch(cells[1]):
            continue
        if not re.fullmatch(r'\d+(\.\d+)?%',cells[3]):
            continue
        weight = float(cells[3][:-1])
        if 0<weight<=100:
            stocks.append(dict(symbol=cells[1], name=cells[2], weight=weight, heldBy=sym,
                               disclosed=str(asof), position=int(cells[0])))
    return sorted(stocks,key=lambda x:(-x['weight'],x['position']))


def choose(families, day, source=holdings):
    used = set()
    with ThreadPoolExecutor(max_workers=3) as pool:
        first = list(pool.map(source,[g['funds'][0]['symbol'] for g in families]))
    for family, initial in zip(families, first):
        for i,fund in enumerate(family['funds']):
            options = initial if i==0 else source(fund['symbol'])
            candidates = [s for s in options if 0 <= (day-date.fromisoformat(s['disclosed'])).days <= 120]
            pick = next((s for s in candidates if s['symbol'] not in used),None)
            if pick:
                family['stock'] = pick
                used.add(pick['symbol'])
                break
        else:
            raise ValueError('No eligible US equity in '+family['issuer'])


def adjusted(rows):
    values = {}
    for row in rows:
        day = date.fromisoformat(row['t'])
        if day in values or not positive(row.get('a')):
            raise ValueError('Duplicate day or missing adjusted close')
        values[day] = row['a']
    if not values:
        raise ValueError('Empty price history')
    return values


def chart(sym, etf=True):
    key = sym.replace('.','-')
    kind = 'e' if etf else 's'
    try:
        url = f'https://stockanalysis.com/api/symbol/{kind}/{key}/history?range=Max'
        rows = json.loads(fetch(url))['data']
        return adjusted(rows)
    except (ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        print('Trying alternate adjusted price source for', sym)
    raw = json.loads(fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+key+'?range=2y&interval=1d'))
    return prices(key,raw)


def prices(key,raw):
    obj = raw['chart']['result'][0]
    if obj['meta']['symbol'] != key or obj['meta']['currency'] != 'USD':
        raise ValueError('Currency or ticker mismatch '+key)
    return {local_day(ts):p for ts,p in zip(obj['timestamp'],obj['indicators']['adjclose'][0]['adjclose'],strict=True)
            if positive(p)}


def change(series,start,stop):
    if start not in series or stop not in series:
        return None
    return round(100*(series[stop]/series[start]-1),5)


def track(group, sessions, quotes):
    """Do not buy on the date of the ranking. Keep departed picks in their original cohort."""
    published = date.fromisoformat(group['date'])
    start = next((d for d in sessions if d > published),None)
    if not start:
        return
    goals = [start+timedelta(weeks=i) for i in range(1,5)]+[shift(start,i) for i in (3,6)]
    exits = [next(d for d in sessions if d>=g) for g in goals if g<=sessions[-1]]
    last = exits[-1] if len(exits)==6 else sessions[-1]
    days = [last,*exits]
    results = {s:[change(quotes[s],start,d) for d in days] for s in group['symbols']}
    for s,old in group.get('track',{}).get('returns',{}).items():
        if any(v is not None and results[s][i] is None for i,v in enumerate(old[1:],1)):
            raise ValueError('Lost prior performance '+s)
    group['track'] = dict(entry=str(start), dates=list(map(str,days)), returns=results)


def build(feed, old, cutoff, source=holdings, load=chart):
    spy = load('SPY')
    sessions = sorted(d for d in spy if d<=cutoff)
    end = sessions[-1]
    if (cutoff-end).days>4 or str(end)<old.get('date','') or len(sessions)<300:
        raise ValueError('Stale market data')
    if old.get('date')==str(end):
        return old
    ranked = rank(feed,end)
    top = ranked[:10]
    choose(top,end,source)
    symbols = ['SPY'] + [s for g in top for s in (g['funds'][0]['symbol'],g['stock']['symbol'])]
    history = old.get('history',[])[:51]
    active = [g for g in history if len(g.get('track',{}).get('dates',[]))<7]
    needed = sorted(set(symbols).union(*(g['symbols'] for g in active))-{'SPY'})
    etfs = set(symbols[1::2]).union(*(g['symbols'][1::2] for g in active))
    def quote(sym):
        return chart(sym, sym in etfs) if load is chart else load(sym)
    with ThreadPoolExecutor(max_workers=3) as pool:
        quotes = dict(zip(needed,pool.map(quote,needed)))
    quotes['SPY'] = spy
    if any(end not in quotes[s] for s in symbols):
        raise ValueError('Missing latest prices')
    for group in active:
        track(group,sessions,quotes)
    starts = [max(d for d in sessions if d<=shift(end,-m)) for m in (12,6,3,1)]
    for family in top:
        stock = family['stock']
        stock['past'] = [change(quotes[stock['symbol']],d,end) for d in starts]
        for fund in family['funds']:
            fund['nav'] = [round(x,5) if x is not None else None for x in fund['nav']]
    row = dict(date=str(end), issuers=len(ranked), count=sum(len(g['funds']) for g in ranked),
               starts=list(map(str,starts)), spy=[change(spy,d,end) for d in starts],
               top=top, symbols=symbols)
    print(row['date'],row['issuers'],row['count'],symbols)
    return dict(date=str(end),history=[row,*history])


if __name__=='__main__':
    previous = json.loads(OUT.read_text()) if OUT.exists() else {}
    save(OUT,build(screen(),previous,FRIDAY))
