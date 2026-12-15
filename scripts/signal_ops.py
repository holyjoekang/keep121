"""Validate agent research and prepare a versioned KeepSignal release. No invented research.

python scripts/signal_ops.py --input path/a.json path/b.json --run-id 2026-12-09-initial --at ISO
python scripts/signal_ops.py --check
Publication is a single reviewed Git tree/commit after QA, never per-record main writes.
"""
from pathlib import Path
from datetime import date, datetime, timezone, timedelta
import argparse, copy, hashlib, json, os, subprocess

ROOT=Path(__file__).resolve().parents[1]
SIGNAL=ROOT/'signal'
KST=timezone(timedelta(hours=9))
REGIONS={'한국','중국','일본','동남아','아시아','중동','아프리카','유럽','미주','오세아니아','기타'}
TYPES={'거점·설비','시장 확장','채용','파트너십','입찰·RFP','제품 출시','기타'}
CAPS={'demand':20,'timing':15,'access':15,'value':10,'evidence':10}
def read(p,default=None):
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else default
def write(p,v):
    p.parent.mkdir(parents=True,exist_ok=True)
    data=json.dumps(v,ensure_ascii=False,indent=2)
    if p.name=='signals.json':
        # Keep each profile rank on one line as the public feed grows.
        import re
        def compact(m):
            rank=json.loads(m[1])
            return json.dumps(rank,ensure_ascii=False,separators=(',',':'))
        data=re.sub(r'(\{\n          "rank": [^{}]+?\n        \})',compact,data)
    tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(data+'\n',encoding='utf-8');os.replace(tmp,p)
def timestamp(v):
    d=datetime.fromisoformat(v.replace('Z','+00:00'))
    if d.tzinfo is None:raise ValueError('Timestamp must have timezone: '+v)
    return d
def verify(items,at,fresh=False):
    seen=set();projects=set()
    for s in items:
        ident=s.get('id');assert ident and ident not in seen,('duplicate/missing id',ident);seen.add(ident)
        for key in ['company','title','evidence','source','url','verifiedAt','date','stage']:
            assert isinstance(s.get(key),str) and s[key].strip(),(ident,'missing',key)
        assert s['region'] in REGIONS and s['type'] in TYPES,(ident,'taxonomy')
        assert s['url'].startswith('https://'),(ident,'https source required')
        assert date.fromisoformat(s['date'])<=at.astimezone(KST).date(),(ident,'future publication/verification')
        assert s.get('status') in {'active','closed','withdrawn','superseded','on-hold'},(ident,'status')
        assert timestamp(s['verifiedAt'])<=at,(ident,'future verification')
        if fresh and s['status']=='active':assert (at-timestamp(s['verifiedAt'])).total_seconds()<=7*86400,(ident,'new active research must be checked within 7 days')
        assert s.get('dateKind') in {'published','verified'},(ident,'dateKind')
        assert s.get('opportunityKind') in {'announced-project','open-call','ongoing-program'},(ident,'kind')
        if s['dateKind']=='published':assert s.get('publishedAt')==s['date'],(ident,'publication date mismatch')
        else:assert s.get('publishedAt') is None,(ident,'undated source mislabeled')
        if s.get('deadline'):
            expiry=timestamp(s['deadline'] if len(s['deadline'])>10 else s['deadline']+'T23:59:59+09:00')
            if s.get('entryUntil'):
                assert timestamp(s['entryUntil'])<=expiry or len(s['deadline'])==10,(ident,'entry date after deadline')
                expiry=min(expiry,timestamp(s['entryUntil']))
            assert expiry>=at or s.get('status')!='active',(ident,'expired active call')
        assert s.get('verification',{}).get('method')=='official-page-read',(ident,'source reading required')
        assert s['verification'].get('notes'),(ident,'verification notes required')
        assert s.get('sources') and any(x['url']==s['url'] for x in s['sources']),(ident,'primary source not recorded')
        for src in s['sources']:
            assert src.get('url','').startswith('https://') and src.get('title') and src.get('publisher'),(ident,'source fields')
            assert timestamp(src['checkedAt'])<=at,(ident,'source checkedAt')
        c=s.get('contact',{});assert c.get('status') in {'official-channel','official-source-only','unverified'},(ident,'contact status')
        assert c.get('url','').startswith('https://'),(ident,'contact URL')
        o=s.get('opportunity',{})
        for key in ['needHypothesis','proposal','firstQuestion','unknowns','personas']:assert o.get(key),(ident,key)
        assert len(o.get('nextActions',[]))==3,(ident,'3 next actions')
        assert all(k in {'export','it','partner','strategy','institution','logistics','buy'} for k in o['personas']),(ident,'persona')
        a=s.get('assessment',{})
        for k,cap in CAPS.items():
            assert isinstance(a.get(k),int) and 0<=a[k]<=cap,(ident,k)
            assert a.get('reasons',{}).get(k),(ident,k,'reason required')
        if s['opportunityKind']=='ongoing-program':assert a['demand']<=8 and a['timing']<=6,(ident,'ongoing caps')
        key=(s['company'].strip().lower(),s['url'].rstrip('/'),s.get('projectKey',''))
        assert key not in projects,(ident,'duplicate company/source; consolidate or document distinct intake')
        projects.add(key)
    return len(seen)
def industry(s):
    text=' '.join([s['title'],s['evidence'],*s.get('tags',[])])
    for key,words in [('semiconductor',['반도체','PCB']),('battery',['배터리','에너지','리튬']),('datacenter',['데이터센터','클라우드']),('biotech',['바이오','의약']),('healthcare',['의료']),('robotics',['로봇','AI']),('cosmetics',['화장품','뷰티']),('port',['항만','해운']),('logistics',['물류','창고']),('retail',['유통','식품']),('industrialpark',['산업단지']),('electronics',['전자','디스플레이']),('media',['콘텐츠','애니메이션']),('factory',['공장','제조','소재'])]:
        if any(w in text for w in words):return key
    return 'consulting'
def run(args):
    at=timestamp(args.at) if args.at else datetime.now(KST)
    if args.check:
        d=read(SIGNAL/'signals.json');verify(d['signals'],timestamp(d['generatedAt']))
        if d['runId']=='2026-12-09-initial':assert len(d['signals'])==100,'Initial release must have 100 verified independent opportunities'
        assert len({s['id'] for s in d['signals']})==len(d['signals'])
        assert d['scoringVersion']=='2026-12-09.1'
        for s in d['signals']:
            assert len(s['ranks'])==(7 if s['status']=='active' else 0),(s['id'],'incorrect persona ranking count')
            assert all(0<=r['score']<=100 for r in s['ranks'].values())
        print(json.dumps({'valid':True,'count':len(d['signals']),'runId':d['runId']}));return
    assert args.input and args.run_id,'--input and --run-id required'
    assert all(x.isalnum() or x in '-_' for x in args.run_id),'Unsafe run ID'
    lock=SIGNAL/'.signal-ops.lock'
    fd=os.open(lock,os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    try:
        os.write(fd,json.dumps({'runId':args.run_id,'startedAt':at.isoformat()}).encode());os.close(fd)
        old=read(SIGNAL/'signals.json',{'signals':[]});items=[]
        for filename in args.input:
            data=read(Path(filename));items.extend(data if isinstance(data,list) else data['signals'])
        digest=hashlib.sha256(json.dumps(items,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
        prior_run=read(SIGNAL/'runs'/f'{args.run_id}.json')
        if prior_run:
            assert prior_run.get('inputHash')==digest,'Run ID already used with different inputs; use correction ID'
            print('Already recorded: '+args.run_id);return
        if old.get('runId')==args.run_id:
            assert old.get('inputHash')==digest,'Same run ID with different inputs; use a correction run ID'
            print('Already prepared: '+args.run_id);return
        verify(items,at,fresh=True)
        incoming=items
        if not args.full_snapshot:
            merged={s['id']:copy.deepcopy(s) for s in old['signals']}
            for s in items:
                prior=merged.get(s['id'],{})
                if prior.get('solution') and not s.get('solution'):
                    assert prior.get('deadline')==s.get('deadline'),(s['id'],'recheck solution entry cutoffs when amending deadlines')
                    for k in ('solution','entryUntil','industry'):
                        if k in prior:s[k]=prior[k]
                merged[s['id']]=s;items=list(merged.values())
        elif old.get('schemaVersion')==2:
            assert len(items)>=len(old['signals'])*0.5,'Full snapshot dropped >50%; use explicit status updates for removals'
        for s in items:
            if s.get('deadline') and s.get('status')=='active':
                expiry=timestamp(s['deadline'] if len(s['deadline'])>10 else s['deadline']+'T23:59:59+09:00')
                if s.get('entryUntil'):expiry=min(expiry,timestamp(s['entryUntil']))
                if expiry<at:s['status']='closed'
            if s.get('verifiedAt') and (at-timestamp(s['verifiedAt'])).total_seconds()>30*86400 and s.get('status')=='active':
                s['status']='on-hold';s['holdReason']='30일 이상 원문 재확인되지 않음'
        oldmap={x['id']:x for x in old['signals']};newids={s['id'] for s in items}
        archived=read(SIGNAL/'archive.json',{'records':[]})
        archiveids={s['id'] for s in archived['records']}
        removed=[dict(s,status='on-hold',archivedAt=at.isoformat(),archiveReason='이번 원문 재검증에서 유지하지 않음. 종료 확정이 아니라 재확인·통합 대상.') for s in old['signals'] if s['id'] not in newids and s['id'] not in archiveids]
        archived['records'].extend(removed);archived['updatedAt']=at.isoformat()
        previous={key:{s['id']:s.get('ranks',{}).get(key) for s in old['signals'] if s.get('ranks',{}).get(key)} for key in ['export','it','partner','strategy','institution','logistics','buy']}
        scored=json.loads(subprocess.run(['node',str(ROOT/'scripts/rank_signal.cjs')],input=json.dumps({'signals':items,'previous':previous,'now':at.isoformat()},ensure_ascii=False),encoding='utf-8',capture_output=True,check=True).stdout)
        changes={'new':sum(s['id'] not in oldmap for s in incoming),'updated':sum(s['id'] in oldmap for s in incoming),'held':len(removed)+sum(s.get('status')=='on-hold' and oldmap.get(s['id'],{}).get('status')!='on-hold' for s in items),'closed':sum(s.get('status') in ['closed','withdrawn'] and oldmap.get(s['id'],{}).get('status') not in ['closed','withdrawn'] for s in items)}
        for s in items:
            s['industry']=s.get('industry') or industry(s)
            s['ranks']={key:r[s['id']] for key,r in scored['rankings'].items() if s['id'] in r}
        out={'schemaVersion':2,'updatedAt':at.astimezone(KST).date().isoformat(),'generatedAt':at.isoformat(),'runId':args.run_id,'inputHash':digest,'scoringVersion':scored['scoringVersion'],'schedule':{'timezone':'Asia/Seoul','hours':[0,12],'meaning':'research-start'},'changes':changes,'signals':items}
        verify(items,at)
        write(SIGNAL/'archive.json',archived)
        write(SIGNAL/'runs'/f'{args.run_id}.json',{'runId':args.run_id,'generatedAt':at.isoformat(),'inputHash':digest,'scoringVersion':out['scoringVersion'],'changes':changes,'count':len(items),'validation':'passed','deployment':'pending','rankings':scored['rankings']})
        # Source records and publication history are committed together after tests.
        write(SIGNAL/'signals.json',out)
        print(json.dumps({'count':len(items),'changes':changes,'runId':args.run_id},ensure_ascii=False))
    finally:
        if lock.exists():lock.unlink()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--input',nargs='+');p.add_argument('--run-id');p.add_argument('--at');p.add_argument('--check',action='store_true');p.add_argument('--full-snapshot',action='store_true');run(p.parse_args())
