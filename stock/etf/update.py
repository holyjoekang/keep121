"""US-listed ETF close-to-close returns. No substituted or interpolated prices."""
import csv
import io
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from weekly import ROOT, FRIDAY, date, datetime, timedelta, ZoneInfo, time, json, fetch, shift, positive, save

from etf.products import metadata, classify, describe

INDEX = ['^IXIC', '^GSPC']
OUT = ROOT / 'etf' / 'history.json'
DIRECTORY = 'https://www.nasdaqtrader.com/dynamic/SymDir/nasdaqtraded.txt'
NOTE = re.compile(r'\b(?:ETNs?|Exchange[- ]Traded Notes?)\b', re.I)


def universe(raw):
    return {r['Symbol']:r['Security Name'].strip() for r in csv.DictReader(io.StringIO(raw), delimiter='|')
            if r['ETF']=='Y' and r['Test Issue']=='N' and r['Nasdaq Traded']=='Y'
            and re.fullmatch('[A-Z]{1,6}', r['Symbol']) and not NOTE.search(r['Security Name'])}


def spark(symbols):
    url = 'https://query1.finance.yahoo.com/v7/finance/spark?symbols=' + quote(','.join(symbols), safe=',') + '&range=1y&interval=1d'
    results = json.loads(fetch(url))['spark']['result']
    if not results:
        raise ValueError('Empty price response')
    prices = {}
    for result in results:
        symbol = result['symbol']
        if not result.get('response'):
            continue
        r = result['response'][0]
        meta = r['meta']
        if symbol not in symbols or meta['symbol'] != symbol or meta.get('currency') != 'USD':
            continue
        if not r.get('timestamp') or NOTE.search(meta.get('longName') or ''):
            continue
        closes = r['indicators']['quote'][0]['close']
        prices[symbol] = {datetime.fromtimestamp(ts, ZoneInfo('America/New_York')).date():p
                          for ts,p in zip(r['timestamp'], closes, strict=True) if positive(p)}
    time.sleep(.35)
    return prices


def collect():
    names = universe(fetch(DIRECTORY).decode('utf-8-sig', errors='replace'))
    if len(names)<4000:
        raise ValueError('Incomplete ETF directory')
    symbols = sorted(names)
    prices = spark(INDEX)
    print(len(symbols), [max(prices[k]) for k in INDEX], flush=True)
    batches = [symbols[i:i+20] for i in range(0,len(symbols),20)]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for n, group in enumerate(pool.map(spark, batches)):
            prices.update(group)
            if n%30==0:
                print(n, len(prices), flush=True)
    return names, prices


def returns(names, prices, friday, products):
    sessions = sorted(d for d in prices[INDEX[0]] if d in prices[INDEX[1]] and d<=friday)
    end = sessions[-1]
    if (friday-end).days>3 or any(max(d for d in prices[k] if d<=friday)!=end for k in INDEX):
        raise ValueError('Index date mismatch')
    current = [s for s in names if end in prices.get(s,{})]
    if len(current)<.95*len(names):
        raise ValueError(f'Insufficient coverage: {len(current)}/{len(names)}')
    fields = {k:products.get(k,(None,None,None)) for k in current}
    styles = {s:classify(s,names[s],fields[s]) for s in current}
    if sum(v[0] is not None for v in styles.values()) < .95*len(current):
        raise ValueError('Incomplete ETF classifications')
    periods = []
    for day in [end-timedelta(days=7),shift(end,-1),shift(end,-3),shift(end,-6)]:
        start = max(d for d in sessions if d<=day)
        if (day-start).days>4:
            raise ValueError('Incomplete trading calendar')
        def rate(s):
            return 100*(prices[s][end]/prices[s][start]-1)
        eligible = [s for s in current if start in prices[s]]
        if len(eligible)<.60*len(names):
            raise ValueError('Incomplete historical coverage')
        ordered = sorted(eligible, key=lambda s:(-rate(s),s))
        plain = [s for s in ordered if styles[s][0] is False]
        if len(plain)<10:
            raise ValueError('Missing non-leveraged leaders')

        def leader(s):
            leveraged, inverse = styles[s]
            note = describe(s,names[s],fields[s],inverse)
            if not note.strip():
                raise ValueError('Missing investment description '+s)
            return dict(symbol=s,name=names[s],pct=round(rate(s),6),
                        start=prices[s][start],end=prices[s][end],
                        leveraged=leveraged,inverse=inverse,summary=note)

        periods.append(dict(start=str(start),count=len(ordered),plainCount=len(plain),
                            unclassified=sum(styles[s][0] is None for s in ordered),
                            indices=[round(rate(k),6) for k in INDEX],
                            top=[leader(s) for s in ordered[:10]],
                            plain=[leader(s) for s in plain[:10]]))
    return dict(date=str(end),universe=len(names),priced=len(current),periods=periods)


def reconcile(prices, friday):
    """Some feeds report the event but leave pre-split closes unscaled."""
    def check(item):
        symbol, jumps = item
        chart = json.loads(fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+symbol+
                                 '?range=1y&interval=1d&events=splits'))['chart']['result'][0]
        if chart['meta']['symbol'] != symbol:
            raise ValueError('Unexpected chart')
        for event in chart.get('events',{}).get('splits',{}).values():
            day = datetime.fromtimestamp(event['date'], ZoneInfo('America/New_York')).date()
            factor = event['denominator']/event['numerator']
            if day not in jumps or factor<=1:
                continue
            change = jumps[day]
            if abs(change/factor-1)<.35 and abs(change/factor-1)<abs(change-1):
                print('Apply reverse split', symbol, day, factor)
                for d in prices[symbol]:
                    if d<day:
                        prices[symbol][d]=round(prices[symbol][d]*factor,6)
            elif change>=1.85:
                raise ValueError('Unresolved split '+symbol)
    candidates = []
    for symbol, ts in prices.items():
        floor = shift(friday,-6)-timedelta(days=10)
        days = sorted(d for d in ts if floor<=d<=friday)
        jumps = {b:ts[b]/ts[a] for a,b in zip(days,days[1:]) if ts[b]/ts[a]>=1.75}
        if jumps:
            candidates.append((symbol,jumps))
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(check,candidates))


def publish(names, prices):
    reconcile(prices, FRIDAY)
    past = json.loads(OUT.read_text()) if OUT.exists() else []
    latest = returns(names, prices, FRIDAY, metadata())
    if past and past[0]['date']>latest['date']:
        raise ValueError('Cannot replace a more recent snapshot')
    save(OUT,[latest]+[item for item in past if item['date']!=latest['date']][:51])
    print(latest['date'],latest['priced'],[(p['count'],p['top'][0]['symbol']) for p in latest['periods']])


if __name__=='__main__':
    publish(*collect())
