"""Build the reproducible China GTM snapshot and dependency-free offline brief."""
from pathlib import Path
import json, re, subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'signal/gtm'
HERE = Path(__file__).resolve().parent
CHECKED = '2026-12-09'
# City centroids are display approximations, never registered facility addresses.
CITIES = {
 'changde': ['창더','Changde',111.69,29.03], 'shenyang':['선양','Shenyang',123.43,41.80],
 'wuhan':['우한','Wuhan',114.31,30.59], 'shanghai':['상하이','Shanghai',121.47,31.23],
 'zhuhai':['주하이','Zhuhai',113.58,22.27], 'shenzhen':['선전','Shenzhen',114.06,22.54],
 'fuzhou':['푸저우','Fuzhou',119.30,26.08], 'suzhou':['쑤저우','Suzhou',120.59,31.30],
 'haikou':['하이커우','Haikou',110.33,20.03], 'nanjing':['난징','Nanjing',118.80,32.06],
}
# One entry per source account. Different legal entities are not silently merged.
SPECS = '''Hema|changde|warehouse|유통·콜드체인|Retail & cold chain|A Changde fulfilment site was signed, with a late-December opening target.|Validate cold-chain and delivery exception monitoring alongside existing Hema systems.
BOE|shenyang|project|전자·디스플레이|Electronics|An education-terminal production base was agreed in Shenyang.|Check component qualification and inspection automation requirements.
Xinlicheng|shenyang|project|스마트의료|Healthcare|Additional smart-healthcare investment was announced in Liaoning.|Clarify the project scope and eligibility of external technology partners.
Heyuan Bio|wuhan|factory|바이오 제조|Biomanufacturing|The Wuhan biomanufacturing site has opened with digital production systems.|Assess operational traceability gaps without assuming new system procurement.
Lingang Lab|shanghai|project|연구·데이터|Research & data|Preparations for a national brain-computer interface data centre were announced.|Scope a research-data governance pilot and check participation conditions.
HYM / Shanghai Animation|shanghai|project|콘텐츠|Content production|A new animation co-production agreement was announced in Lingang.|Check whether localisation or production work is open to additional partners.
Yiyuan Technology|zhuhai|project|반도체 소재|Semiconductor materials|Phase-two construction began on 4 December, with planned investment of CNY 5bn.|Validate precision inspection and clean handling requirements for new production lines.
JLC Group|shenzhen|project|전자 공급망|Electronics supply chain|A digital electronics-supply-chain headquarters appeared on a public consultation list.|Check project approval and data integration scope before proposing a pilot.
Shiseido|shanghai|factory|화장품·네트워크 재편|Cosmetics & network changes|Shiseido announced the end of Shanghai production and a global production-footprint reorganisation.|Validate transition inventory, local OEM and cross-border supply-chain requirements.
Hengrong Technology|fuzhou|project|친환경 소재|Biodegradable materials|A biodegradable-materials project includes production, storage and digital control facilities.|Scope warehouse visibility and production-data integration requirements.
SEW-EURODRIVE|suzhou|project|구동장치·자동화|Drives & automation|A CNY 1.5bn advanced-drive manufacturing investment was agreed in Suzhou.|Check equipment selection, local supply and production logistics requirements.
Laplace|shenzhen|project|신에너지 장비|Energy equipment|An industrial park project appeared on Shenzhen's public consultation list.|Verify implementation timing before preparing an equipment or logistics proposal.
Fibocom|shenzhen|project|통신 모듈|Communications modules|A smart-module global manufacturing base appeared on the consultation list.|Check inspection, traceability and production-line integration requirements.
Airland|shenzhen|project|가구 제조|Furniture manufacturing|A furniture R&D headquarters and manufacturing base appeared on the consultation list.|Validate factory inventory and distribution planning requirements.
Siemens Shenzhen MR|shenzhen|project|의료장비|Medical equipment|A high-end medical equipment R&D and manufacturing base appeared on the consultation list.|Check supplier qualification and precision component requirements.
Zhouliufu|shenzhen|project|주얼리|Jewellery|A jewellery industry centre appeared on the consultation list.|Validate secure inventory and product traceability requirements.
Jingding|shenzhen|project|산업기술|Industrial technology|An industrial building project appeared on the consultation list.|Confirm the operating scope and procurement schedule first.
Snibe|shenzhen|project|진단·바이오|Diagnostics|A phase-four biotech R&D and production building appeared on the consultation list.|Check validated production and quality-data integration needs.
GCL|shenyang|project|에너지·탄소|Energy & carbon|A CNY 5.5bn zero-carbon services project was agreed in Tiexi.|Scope energy monitoring and industrial carbon-data integration.
Liandong U Valley|shenyang|project|산업단지|Industrial parks|A smart manufacturing valley project was agreed in Tiexi.|Check tenant services and shared logistics requirements.
Huilongsen|shenyang|project|생명건강 단지|Life-science parks|A Sino-German life-science innovation base was agreed in Tiexi.|Check tenant qualification and laboratory-infrastructure collaboration.
Xiangyu Medical|shenyang|project|재활의료|Rehabilitation equipment|BCI data training and rehabilitation-equipment R&D and production were announced.|Validate equipment interfaces and authorised research collaboration.
Liaoning Carbon Centre|shenyang|project|탄소계량|Carbon metrology|An industry-specific carbon metrology programme was agreed in Liaoning.|Check measurement-system integration and verification requirements.
Hongdou|shenyang|project|지역 본부|Regional headquarters|A north-east regional headquarters project was agreed in Tiexi.|Clarify operating scope before proposing distribution or business-development services.
Hehe New Materials|fuzhou|project|재생 소재|Recycled materials|Recycled nylon and modified engineering plastics lines were agreed for Fuzhou.|Check material traceability and recycled-feedstock quality requirements.
Sugon Hainan|haikou|project|AI 인프라|AI infrastructure|An AI headquarters began construction and an ecosystem innovation centre opened in Haikou.|Validate technology compatibility and the scope open to external partners.
Sugon Data Energy|nanjing|research|열관리 연구|Thermal management|A semiconductor thermal-management laboratory opened in Nanjing.|Clarify joint research, IP ownership and technical validation arrangements.
Huawei Cloud||channel|클라우드 파트너|Cloud partners|An ongoing official service-partner participation route is published.|Check technical certification and local delivery eligibility before applying.
Alibaba Cloud||channel|중국 진출 채널|China market entry|The Global ISVs China Onboarding programme describes routes with or without a Chinese entity.|Compare localisation and onboarding requirements for the proposed product.
Tencent Cloud||channel|ISV 파트너|ISV partners|An ongoing ISV partner route publishes organisational and technical requirements.|Check the current eligibility and certification requirements.
BYD||channel|자동차 공급망|Automotive supply chain|The supplier portal exposes registration, tender and recruitment sections.|Verify an active category-specific call and supplier qualification before registering.
Haier||channel|가전·IT·물류|Appliances, IT & logistics|Haier separates IT/logistics supplier contact from appliance and materials procurement.|Select the relevant official supplier channel and confirm category eligibility.
Baidu AI Cloud||channel|AI 파트너|AI partners|An ongoing technology-partner application route requests company and product information.|Check technical fit, business credentials and application requirements.'''

def build():
    source = json.loads((HERE/'china-source.json').read_text(encoding='utf-8'))
    specs = [line.split('|') for line in SPECS.splitlines()]
    assert len(source) == len(specs) == 33
    accounts = []
    for s, spec in zip(source, specs):
        name, city, kind, industry, industry_en, evidence_en, proposal_en = spec
        c = {'id':s['id'], 'name':s['company'], 'name_en':name, 'short':name,
             'industry':industry, 'industry_en':industry_en, 'signal':s,
             'evidence_en':evidence_en, 'proposal_en':proposal_en,
             'gate':'watch' if s['opportunityKind']=='ongoing-program' else 'review',
             'nodes':[], 'people':[], 'alumni':[], 'acc':None, 'bonus':None,
             'original':{'b1':None,'b2':None,'b3':None,'td':[None]*3,'tf':[None]*3,'r':[None]*2,'acc':None,'bonus':None},
             'trade':{'records':[], 'status':'unavailable'},
             'verification':'source-audit', 'checkedAt':s['verifiedAt']}
        if city:
            ko,en,lon,lat = CITIES[city]
            c['nodes']=[{'city':ko,'city_en':en,'lon':lon,'lat':lat,'kind':kind,'source':s['url'],
                         'operating':True if kind in ['research'] or s['id'].startswith('heyuan') else None}]
        # Verified public names are research leads, never confirmed buying contacts.
        if name == 'Yiyuan Technology':
            c['people']=[{'name':'向军山','name_en':'Xiang Junshan','role':'총경리','role_en':'General manager',
                         'source':s['url'],'date':'2026-12-05','scope':'발표 행사 발언자 · 구매 권한 미확인',
                         'scope_en':'Public event speaker; buying authority unverified'}]
            c['verification']='reopened'
        if name == 'Xiangyu Medical':
            c['people']=[{'name':'金宏峰','name_en':'Jin Hongfeng','role':'재무총감','role_en':'Chief financial officer',
                         'source':s['url'],'date':'2026-12-06','scope':'협약 행사 발언자 · 프로젝트 승인권 미확인',
                         'scope_en':'Agreement-event speaker; project approval authority unverified'}]
            c['verification']='reopened'
        if name == 'Sugon Data Energy':
            c['people']=[{'name':'何继盛','name_en':'He Jisheng','role':'총재','role_en':'President',
                         'source':s['url'],'date':'2026-12-01','scope':'실험실 개소 참석 · 외부 파트너 선정권 미확인',
                         'scope_en':'Laboratory opening attendee; partner-selection authority unverified'}]
            c['verification']='reopened'
        reopened = ['Hema','BOE','Yiyuan Technology','JLC Group','Shiseido','Hengrong Technology','SEW-EURODRIVE',
                    'Laplace','Fibocom','Airland','Siemens Shenzhen MR','Zhouliufu','Jingding','Snibe','GCL',
                    'Liandong U Valley','Huilongsen','Xiangyu Medical','Liaoning Carbon Centre','Hongdou',
                    'Hehe New Materials','Sugon Hainan','Sugon Data Energy','Alibaba Cloud','BYD','Haier']
        if name in reopened: c['verification']='reopened'
        if name == 'Shiseido':
            c['trade'].update(clue='중국 상하이 생산 → 세계 각지 자사 공장·중국 현지 OEM 재편 계획. 국가·항구·물동량 미공개.',
               clue_en='Planned shift from Shanghai to group factories worldwide and selected local Chinese OEMs. Countries, ports and shipment volumes are undisclosed.',source=s['url'])
        elif name == 'Alibaba Cloud':
            c['trade'].update(clue='글로벌 ISV의 중국 진입 경로입니다. 소프트웨어 파트너 프로그램이며 화물 수출입 실적은 아닙니다.',
               clue_en='A China-entry route for global ISVs. This is a software partner programme, not evidence of freight movements.',source=s['url'])
        accounts.append(c)
    data={'schemaVersion':1,'checkedAt':CHECKED,'model':'china-public-evidence-1','sourceRun':'2026-12-09-initial',
          'scope':'33 public company/project accounts in China; not a census of Chinese manufacturers',
          'accounts':accounts}
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/'data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
    bundle(ROOT/'signal/assets/signal-ops.js', OUT/'index.html', data)

def bundle(ops, template, data):
    if not template.exists(): return
    html=template.read_text(encoding='utf-8')
    # Resolve local CSS and scripts into the offline document; no CDN, fetch or font dependency.
    for href, path in [('/assets/css/keep-family-ci.css',ROOT/'assets/css/keep-family-ci.css'),('gtm.css',OUT/'gtm.css')]:
        html=html.replace(f'<link rel="stylesheet" href="{href}">','<style>'+path.read_text(encoding='utf-8')+'</style>')
    for src, path in [('../assets/signal-ops.js',ops),('model.js',OUT/'model.js'),('app.js',OUT/'app.js')]:
        text=path.read_text(encoding='utf-8').replace('</script','<\\/script')
        html=html.replace(f'<script src="{src}"></script>','<script>'+text+'</script>')
    # The online-only interactive layer (media.json logos, Google map) is not part of the offline bundle.
    html=re.sub(r'<link rel="stylesheet" href="gtm-visual\.css[^"]*">|<script src="gtm-visual\.js[^"]*"></script>','',html)
    html=html.replace('<!-- INLINE_DATA -->','<script id="gtm-data" type="application/json">'+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+'</script>')
    html=html.replace('href="/signal/"','href="https://keep121.co.kr/signal/"')
    html=html.replace('href="../"','href="https://keep121.co.kr/signal/"')
    html=html.replace('href="/signal/#radar-all"','href="https://keep121.co.kr/signal/#radar-all"')
    html=html.replace('href="china-top10-brief.html"','href="https://keep121.co.kr/signal/gtm/china-top10-brief.html"')
    (OUT/'china-top10-brief.html').write_text(html,encoding='utf-8',newline='\n')

if __name__=='__main__': build()
