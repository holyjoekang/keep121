"""Add the China GTM accounts that lack logo/homepage entries to scripts/signal_media/sources.json.

Idempotent. The KeepSignal media workflow (signal-media.yml) then verifies each homepage
(homepage_try: first URL that answers wins), resolves the logo (Wikidata P154 -> homepage header)
and writes signal/media.json, which both /signal/ and /signal/gtm/ read.
"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'scripts' / 'signal_media' / 'sources.json'

def org(name, about, homepage='', tries=(), wiki=''):
    o = {'name': name, 'about': about, 'homepage': homepage, 'logo': []}
    if tries: o['homepage_try'] = list(tries)
    if wiki: o['wiki'] = wiki
    return o

ADD = {
 'laplace-shenzhen-industrial-park-20261204': ('battery', org('라플라스 신에너지 (拉普拉斯)', '태양광 셀 공정 장비 제조사', tries=['https://www.laplacepv.com/', 'https://www.laplace-tech.com/'])),
 'fibocom-shenzhen-module-base-20261204': ('electronics', org('Fibocom (广和通)', '선전 기반 IoT·5G 무선 통신 모듈 기업', 'https://www.fibocom.com/', wiki='Fibocom')),
 'airland-shenzhen-furniture-base-20261204': ('factory', org('Airland (雅兰)', '매트리스·침구 가구 제조사', tries=['https://www.airland.com.cn/', 'https://www.airland.cn/'])),
 'siemens-shenzhen-mri-base-20261204': ('healthcare', org('Siemens Healthineers', '지멘스 계열 의료영상·진단 장비 기업 (선전 MR 생산 거점)', 'https://www.siemens-healthineers.com/', wiki='Siemens Healthineers')),
 'zhouliufu-shenzhen-jewelry-center-20261204': ('retail', org('周六福 (Zhouliufu)', '중국 주얼리 브랜드·가맹 유통 기업', tries=['https://www.zlf.cn/', 'https://www.zhouliufu.com/'])),
 'jingding-shenzhen-building-20261204': ('factory', org('深圳市京鼎工业技术', '선전 산업기술 기업', '')),
 'snibe-shenzhen-phase4-20261204': ('biotech', org('Snibe (新产业生物)', '화학발광 면역진단 장비·시약 기업', 'https://www.snibe.com/')),
 'gcl-tiexi-zero-carbon-20261206': ('battery', org('GCL (协鑫)', '태양광 소재·신에너지 그룹', tries=['https://www.gcl-power.com/', 'https://www.gcltech.com/', 'https://www.gclie.com/'], wiki='GCL Technology')),
 'liandong-tiexi-manufacturing-valley-20261206': ('industrialpark', org('联东U谷 (Liandong U Valley)', '산업단지 개발·운영 기업', tries=['https://www.ldugu.com/', 'https://www.liandong.com/'])),
 'huilongsen-tiexi-life-science-20261206': ('industrialpark', org('汇龙森集团', '생명과학 산업단지 개발 기업', '')),
 'xiangyu-tiexi-bci-rehab-20261206': ('healthcare', org('翔宇医疗 (Xiangyu Medical)', '재활 의료기기 상장사', tries=['https://www.xiangyumedical.com/', 'https://www.xiangyumed.com/'])),
 'liaoning-carbon-metrology-center-20261206': ('battery', org('国家碳计量中心(辽宁)', '국가 탄소계량 기술 센터', '')),
 'hongdou-northeast-headquarters-20261206': ('factory', org('红豆集团 (Hongdou Group)', '의류·타이어 등 다각화 그룹', tries=['https://www.hongdou.com.cn/', 'https://www.hongdou.com/'], wiki='Hongdou Group')),
 'hehe-fuzhou-recycled-nylon-20261203': ('materials', org('福州合和新材料', '재생 나일론 소재 기업', '')),
 'sugon-hainan-ai-ecosystem-20261130': ('datacenter', org('Sugon (中科曙光)', '서버·HPC·AI 컴퓨팅 인프라 기업', 'https://www.sugon.com/', wiki='Sugon')),
 'sugon-nanjing-thermal-lab-20261201': ('datacenter', org('Sugon Data Energy (曙光数创)', '데이터센터 액침·액냉 열관리 기업', tries=['https://www.sugon-de.com/', 'https://www.sugon.com/'], wiki='Sugon')),
 'huawei-cloud-china-service-partner': ('datacenter', org('Huawei Cloud', '화웨이 클라우드 (서비스 파트너 프로그램)', 'https://www.huaweicloud.com/', wiki='Huawei Cloud')),
 'alibaba-cloud-global-isv-china-onboarding': ('datacenter', org('Alibaba Cloud', '알리바바 클라우드 (글로벌 ISV 파트너 프로그램)', 'https://www.alibabacloud.com/', wiki='Alibaba Cloud')),
 'tencent-cloud-china-isv-partner': ('datacenter', org('Tencent Cloud', '텐센트 클라우드 (ISV 파트너 프로그램)', 'https://cloud.tencent.com/', wiki='Tencent Cloud')),
 'byd-china-supplier-recruitment-portal': ('factory', org('BYD', '전기차·배터리 제조사 (공급사 모집 포털)', 'https://www.byd.com/', wiki='BYD Company')),
 'haier-china-supplier-cooperation': ('electronics', org('Haier', '가전·IoT 그룹 (공급사 협력 경로)', 'https://www.haier.com/', wiki='Haier')),
 'baidu-cloud-china-technology-partner': ('robotics', org('Baidu AI Cloud', '바이두 AI 클라우드 (기술 파트너 프로그램)', 'https://cloud.baidu.com/', wiki='Baidu')),
}
WIKI_FIX = {'sew-suzhou-drive-smart-factory-20261201': 'SEW-Eurodrive'}

src = json.loads(SRC.read_text(encoding='utf-8'))
have = {s['id'] for s in src['signals']}
added = 0
for sid, (ind, o) in ADD.items():
    if sid in have: continue
    src['signals'].append({'id': sid, 'industry': ind, 'orgs': [o], 'news': []}); added += 1
for s in src['signals']:
    if s['id'] in WIKI_FIX and not s['orgs'][0].get('wiki'):
        s['orgs'][0]['wiki'] = WIKI_FIX[s['id']]
SRC.write_text(json.dumps(src, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('added', added, 'total', len(src['signals']))
