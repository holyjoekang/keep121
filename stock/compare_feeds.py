from weekly import fetch
import re
for sym in ['SPY,QQQ,IWF,IWD,QUAL,MTUM,VLUE,USMV,RSP,VIG,IWM?start=2015-01-02','VIG,IWM?start=2015-01-02']:
    s=fetch('https://totalrealreturns.com/n/'+sym).decode()
    for m in re.findall(r'<script.*?>(.*?)</script>',s,re.S):
        if 'window.sharedDatesColumn' in m and len(m)>5000:
            print(sym, len(m),m[:95],m[-60:])
            print([(len(z),z[:60],z[-60:]) for z in m.splitlines() if len(z)>300][:13])
            print([z[:130] for z in m.splitlines() if 'label' in z or 'symbol' in z][:15])
    print(re.findall(r'<title>(.*?)</title>',s))
