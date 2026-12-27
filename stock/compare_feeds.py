from weekly import fetch
import re
for sym in ['SPY','VLUE']:
    s=fetch('https://totalrealreturns.com/n/'+sym).decode()
    for m in re.findall(r'<script.*?>(.*?)</script>',s,re.S):
        if 'window.sharedDatesColumn' in m:
            print(sym, len(m),m[:650],m[-220:])
            print([(len(z),z[:60],z[-60:]) for z in m.splitlines() if len(z)>300][:10])
    print(re.findall(r'<title>(.*?)</title>',s))
