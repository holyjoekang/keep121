"""Check available US total return price feeds for the five-year signal."""
from concurrent.futures import ThreadPoolExecutor
import subprocess
from weekly import UA
import re

def check(url):
    r=subprocess.run(['curl','-fsSL','--max-time','22','-A',UA,url],capture_output=True)
    s=r.stdout.decode('utf-8',errors='replace')
    if '<html' in s[:500].lower():
        head=[(len(m),m[:65]) for m in re.findall(r'<script.*?>(.*?)</script>',s,re.S) if len(m)>1000][:8]
    else:
        head=repr(s[:450])+repr(s[-120:])
    print(url, r.returncode, r.stderr[:80], len(s), head,flush=True)

urls=[
 'https://api.stockanalysis.com/api/symbol/e/SPY/history?range=Max',
 'https://stockanalysis.com/etf/spy/chart/',
 'https://stockanalysis.com/api/symbol/e/SPY/history?range=Max',
 'https://totalrealreturns.com/n/SPY',
 'https://www.statmuse.com/money/ask/spy-stock-price-by-day-since-2015',
 'https://query1.finance.yahoo.com/v8/finance/chart/SPY?range=2y&interval=1d',
 'https://query1.finance.yahoo.com/v7/finance/spark?symbols=SPY,QQQ&range=10y&interval=1d&indicators=adjclose',
 'https://api.nasdaq.com/api/quote/SPY/historical?assetclass=etf&fromdate=2015-01-01&limit=5000',
 'https://api.nasdaq.com/api/quote/SPY/dividends?assetclass=etf&limit=500',
 'https://www.financecharts.com/etfs/SPY/performance/total-return',
 'https://stooq.com/q/d/l/?s=spy.us&i=d',
 'https://api.stockanalysis.com/api/symbol/e/SPY/chart?range=Max',
 'https://stockanalysis.com/api/symbol/e/SPY/chart?range=Max',
 'https://www.alphacubator.com/analysis/SPY',
 'https://financialmodelingprep.com/stable/historical-price-eod/dividend-adjusted?symbol=SPY',
]
with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(check,urls))
