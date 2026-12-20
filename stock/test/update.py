"""Refresh each recommendation using actual KRX dates and Naver daily prices."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from weekly import ROOT, FRIDAY, date, timedelta, time, json, fetch, shift, save

HERE = ROOT / 'test'
OUT = HERE / 'weekly.json'
BENCH = '069500'


def series(code):
    if not re.fullmatch('[0-9A-Z]{6}', code):
        raise ValueError(code)
    xml = fetch('https://fchart.stock.naver.com/sise.nhn?symbol='+code+'&timeframe=day&count=420&requestType=0')
    data = {}
    for fields in re.findall(rb'<item data="([^"]+)"', xml):
        day, op, _, _, close, vol = fields.decode().split('|')[:6]
        if min(int(op),int(close),int(vol))>0:
            data[date.fromisoformat(day)]=[int(op),int(close)]
    time.sleep(.2)
    return data


def quotes(codes):
    with ThreadPoolExecutor(max_workers=4) as pool:
        return dict(zip(codes,pool.map(series,codes)))


def execution(published, sessions):
    start = next((s for s in sessions if s>published),None)
    if not start:
        return []
    goals = [start+timedelta(weeks=i) for i in range(1,5)] + [shift(start,m) for m in (3,6)]
    return [start]+[next(s for s in sessions if s>=goal) for goal in goals if goal<=sessions[-1]]


def original():
    return json.loads((HERE/'picks.js').read_text().split('const picks=')[1].strip().rstrip(';'))


def opinions(code):
    """Company Guide's broker/date/target/current grade columns (not previous grade)."""
    url = 'https://comp.fnguide.com/CompanyInfo/Consensus?cmp_cd='+code
    page = fetch(url).decode('utf-8')
    if f'({code})' not in page.split('</title>')[0] or '증권사별 적정주가' not in page:
        raise ValueError('Unidentified consensus page '+code)
    section = page.rsplit('증권사별 적정주가',1)[1].split('</table>')[0]
    records = []
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', section, re.S):
        cells = [s.strip() for s in re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.S)]
        if len(cells)!=7 or cells[5] not in ('4.00','5.00'):
            continue
        firm,day,target = cells[:3]
        if re.fullmatch(r'\d{4}/\d{2}/\d{2}',day) and re.fullmatch('[0-9,]+',target) and int(target.replace(',',''))>0:
            records.append([firm,code,day.replace('/','-'),int(target.replace(',','')),url,
                            '매수(4)' if cells[5]=='4.00' else '강력매수(5)'])
    time.sleep(.45)
    return records


def build():
    old = json.loads(OUT.read_text()) if OUT.exists() else {}
    base = original()
    firms = json.loads((HERE/'picks.js').read_text().split('const firms=')[1].split(';')[0])
    names = {p[1]:p[0] for group in base for p in group}
    codes = sorted(names)
    prices = quotes([BENCH]+codes)
    sessions = sorted(d for d in prices[BENCH] if d<=FRIDAY)
    cut = sessions[-1]
    if (FRIDAY-cut).days>6 or str(cut)<old.get('date','') or len(sessions)<150:
        raise ValueError('Missing KRX sessions')
    if sum(cut in prices[c] for c in codes)<.9*len(codes):
        raise ValueError('Missing recent prices')
    first = str(shift(cut,-6)+timedelta(days=1))
    # Keep recommendation dates and targets once observed. Never promote an older
    # report to the current date or fill an absent quote with a nearby price.
    book = {(r[0],r[1],r[2]):r for r in old.get('book',[]) if r[2]>=first}
    seen = set()
    with ThreadPoolExecutor(max_workers=4) as pool:
        for rows in pool.map(opinions,codes):
            for row in rows:
                firm,code,day = row[:3]
                if firm in firms and first<=day<=str(cut):
                    seen.add(firm)
                    book.setdefault((firm,code,day),row)
    if len(seen)<len(firms):
        raise ValueError('Incomplete broker coverage')
    recent = []
    for firm in firms:
        group = {}
        for (f,code,day),r in sorted(book.items(), key=lambda x:(x[0][2],x[0][1]),reverse=True):
            if f==firm and code not in group and day<str(cut):
                group[code]=[names[code]]+r[1:]
            if len(group)==10:
                break
        if len(group)!=10:
            raise ValueError('Insufficient unique picks for '+firm)
        recent.append(list(group.values()))
    # Retain cohorts long enough to show their six-month results.
    prior = {k:v for k,v in old.get('cohorts',{}).items() if str(shift(cut,-8))<=k<str(cut)}
    if old and str(shift(cut,-8))<=old['date']<str(cut):
        prior[old['date']] = old['recent']
    data = {}
    for group in base+recent+[g for groups in prior.values() for g in groups]:
        for _,code,day,*_ in group:
            key = day+'-'+code
            if key in data:
                continue
            if old.get('quotes',{}).get(key) and len(old['quotes'][key][0])==7:
                data[key]=old['quotes'][key]
                continue
            if day<str(sessions[0]):
                raise ValueError('Missing entry calendar')
            dates = execution(date.fromisoformat(day),sessions)
            def values(symbol):
                return [prices[symbol].get(d,[None,None])[int(i!=0)] for i,d in enumerate(dates)]
            data[key]=[list(map(str,dates)),values(code),values(BENCH)]
    snapshot = dict(date=str(cut),start=first,book=list(book.values()),recent=recent,cohorts=prior,quotes=data)
    if any(not row[0] or not row[1][0] for row in data.values()):
        raise ValueError('Missing execution prices')
    print('Korea',cut,len(book),'opinions,',len(data),'entry pairs')
    save(OUT,snapshot)


if __name__=='__main__':
    build()
