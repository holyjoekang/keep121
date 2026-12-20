'use strict';
// A Pages build may lag the data commit. Prefer the more recent complete file.
async function weeklyData(path, dateOf) {
  const urls = ['../'+path];
  if(location.hostname==='keep121.co.kr' || location.hostname==='www.keep121.co.kr')
    urls.push('https://raw.githubusercontent.com/holyjoekang/keep121/main/stock/'+path);
  const files = await Promise.allSettled(urls.map(async url=>{
    const r=await fetch(url,{cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(7000):undefined});
    if(!r.ok) throw Error(r.status);
    const data=await r.json();
    if(!/^\d{4}-\d\d-\d\d$/.test(dateOf(data)))throw Error('date');
    return data;
  }));
  const best=files.filter(f=>f.status==='fulfilled').map(f=>f.value)
    .sort((a,b)=>dateOf(b).localeCompare(dateOf(a)))[0];
  if(!best) throw Error('weekly data unavailable');
  return best;
}
