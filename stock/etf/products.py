"""Product-level classification and short Korean descriptions, saved with each week."""
import json
import re
import subprocess


def metadata():
    # The directory has an ETF flag but no target multiple. Join on US symbols.
    query = {
        'filter': [{'left':'type','operation':'equal','right':'fund'}],
        'range': [0, 15000],
        'columns': ['name','subtype','leveraged_flag','leverage_ratio','index_tracked']
    }
    raw = subprocess.check_output([
        'curl','-fsS','--max-time','35','--retry','2','-H','Content-Type: application/json',
        '-d',json.dumps(query),'https://scanner.tradingview.com/america/scan'])
    result = json.loads(raw)
    if len(result['data']) < result['totalCount']:
        raise ValueError('Truncated ETF classifications')
    return {s: (flag, ratio, index) for row in result['data']
            if row['s'].split(':')[0] in {'AMEX','CBOE','NASDAQ','NYSE'}
            for s,kind,flag,ratio,index in [row['d']] if kind=='etf'}


# Issuer descriptions take precedence over ambiguous product names.
# https://www.roundhillinvestments.com/etf/xx/ targets leveraged S&P 500 exposure.
# https://www.roundhillinvestments.com/etf/armw/ targets 120% weekly.
# https://www.proshares.com/our-etfs/leveraged-and-inverse/biti is -1x.
def classify(symbol, name, fields):
    flag, ratio, _ = fields
    inv = flag=='Inverse' or symbol in {'BITI','SETH','SBIT','BTCZ','ETHD'} or bool(
        re.search(r'\b(?:inverse|bear|ultra(?:pro)?short)\b|\bshort (?!term|duration|maturity|bond)',name,re.I)
        and not re.search(r'(?:ultra[- ]?short|short[- ]term) (?:bond|duration|income|municipal|treasury|maturity)',name,re.I))
    multiple = re.search(r'(?<![\d.])(\d+(?:\.\d+)?)x\b',name,re.I)
    if (symbol=='XX' and 'Roundhill' in name) or re.search(r'\bWeeklyPay\b|\bProShares Ultra(?:Pro)?(?:Short)?\b',name,re.I):
        return True, inv
    if multiple and float(multiple[1])>1:
        return True, inv
    if flag=='Leveraged':
        return True, inv
    if flag=='Inverse' and ratio in ('Variable','Other'):
        return None, inv
    if ratio and re.fullmatch(r'-?\d+(?:\.\d+)?x',ratio,re.I):
        return abs(float(ratio[:-1]))>1, inv
    if flag in ('Non-leveraged','Inverse') and not ratio:
        return False, inv
    return None, inv


# Short descriptions deliberately distinguish exposure to a company, a futures
# contract and an option strategy. Do not infer direct ownership from the name.
NOTES = {
    'QTUP':'초기 성장 단계의 양자컴퓨터 전문 기업',
    'CQTM':'양자컴퓨터 장비·소프트웨어 기업',
    'QC':'양자컴퓨터 개발사와 부품 공급사',
    'XVAI':'앤트로픽 주식·옵션으로 분배 수익 추구',
    'NCLD':'GPU 임대·AI 데이터센터 기업',
    'YANT':'앤트로픽 옵션 매도로 분배 수익 추구',
    'XVAD':'AMD 주식·옵션으로 분배 수익 추구',
    'AMDY':'AMD 옵션 매도로 분배 수익 추구',
    'ARMH':'반도체 설계사 ARM 주식 · 환헤지',
    'LAZR':'광통신·레이저 등 광학 기술 기업',
    'TGRZ':'거대 언어 모델을 개발하는 중국 AI 기업',
    'RBLY':'로블록스 옵션 매도로 분배 수익 추구',
    'BHDG':'비트코인 급락에 대비하는 옵션',
    'NVDD':'AI 반도체 기업 엔비디아 · 일간 −1배',
    'BITI':'비트코인 가격 · 일간 −1배',
    'SETH':'이더리움 가격 · 일간 −1배',
    'PSWD':'세계 사이버 보안 솔루션 기업',
    'BUG':'해킹 방지·네트워크 보안 기업',
    'WCBR':'보안 소프트웨어·서비스 개발 기업',
    'XA':'AI 기반 해킹 탐지·클라우드 보안 기업',
    'HACK':'보안 장비·소프트웨어·서비스 기업',
    'IHAK':'글로벌 사이버 보안 기술·장비 기업',
    'WNTR':'스트래티지 주가 하락·옵션 수익 추구',
    'FIAT':'코인베이스 주가 하락·옵션 수익 추구',
    'BWET':'원유를 운송하는 유조선의 운임 선물',
    'MRNY':'모더나 옵션 매도로 분배 수익 추구',
    'ZCSH':'가상자산 지캐시(ZEC)를 직접 보유',
    'XX':'S&P 500 연계 장기 콜옵션',
    'QPUX':'양자컴퓨팅 전문 기업 묶음 · 일간 2배',
    'XQTM':'양자컴퓨터 ETF인 CQTM · 일간 2배',
}

for symbols, target in [
    ('XNDX','양자컴퓨터 개발사 자나두'),
    ('CRWU CRWG CWVX CRWX','AI 클라우드 기업 코어위브'),
    ('CBRG CBRX','AI 반도체 기업 세레브라스'),
    ('JBLG','전자제품 위탁생산사 제이빌'),
    ('QNTU','양자컴퓨터 개발사 퀀티넘'),
    ('RBLU','게임 플랫폼 로블록스'),
    ('IONC IONL IONX','양자컴퓨터 기업 아이온큐'),
    ('RGTC RGTU RGTX','양자컴퓨터 기업 리게티'),
    ('MRNX','백신 개발사 모더나'),
    ('OKTG','계정 보안 기업 옥타'),
    ('PANG PALU','보안 기업 팔로알토 네트웍스'),
    ('NETG','인터넷 보안사 클라우드플레어'),
    ('PTIR','데이터 분석사 팔란티어'),
]:
    for ticker in symbols.split():
        NOTES[ticker] = target+' · 일간 2배'

for symbols, target in [
    ('MSTZ SMST','비트코인 보유사 스트래티지'),
    ('CONI','가상자산 거래소 코인베이스'),
    ('IREZ','AI 데이터센터 기업 아이렌'),
    ('AAOZ','광통신 장비 기업 AAOI'),
    ('CRCD','스테이블코인 발행사 서클'),
    ('BMNZ','이더리움 보유사 비트마인'),
    ('APLZ','데이터센터사 어플라이드 디지털'),
    ('SBIT BTCZ','비트코인 가격'), ('ETHD','이더리움 가격'),
]:
    for ticker in symbols.split():
        NOTES[ticker] = target+' · 일간 −2배'


def describe(symbol, name, fields, inverse):
    if symbol in NOTES:
        return NOTES[symbol]
    # New entrants: use the actual underlying from the listed name or index.
    single = re.search(r'\b(?:long|short|inverse) ([A-Z]{2,6})\b',name, re.I)
    if not single:
        single = re.search(r'\b([A-Z]{2,6}) (?:Bull|Bear|WeeklyPay|Option Income|& Target Income)\b',name)
    if single and single[1].isupper() and single[1] not in ('ETF','USD','DAILY'):
        target = single[1]
        if 'Income' in name:
            return target+' 연계 옵션으로 분배 수익 추구'
        if 'WeeklyPay' in name:
            return target+'의 주간 수익률을 확대하고 매주 분배금 지급 추구'
        mult = re.search(r'(\d+(?:\.\d+)?)x\b',name,re.I)
        if mult and 'daily' in name.lower():
            return target+'의 하루 수익률'+('과 반대로 ' if inverse else '의 ')+mult[1]+'배 추종 목표'
    index = fields[2]
    if index and index not in ('No Underlying Index','N/A'):
        target = index.split(' - ')[0]
        return target+(' 지수 하락 시 수익 추구' if inverse else ' 지수에 연계 투자')
    for key,subject in [('quantum','양자컴퓨팅'),('cybersecurity','사이버 보안'),
                        ('semiconductor','반도체'),('biotech','바이오 기술'),
                        ('uranium','우라늄'),('gold miners','금광 개발'),
                        ('bitcoin','비트코인'),('ether','이더리움'),
                        ('silver','은'),('gold','금'),('natural gas','천연가스')]:
        if re.search(r'\b'+key+r'\b',name,re.I):
            return subject+(' 관련 자산의 하락 시 수익 추구' if inverse else ' 관련 자산에 투자')
    target = re.sub(r'\s+(ETF|Fund|ETV|Shares)$','',name,flags=re.I)
    target = re.sub(r'^(?:iShares|Vanguard|SPDR|State Street|Amplify|Global X|WisdomTree|Roundhill|Corgi|ProShares|Invesco|First Trust|VanEck|Defiance|Fidelity|Themes) ', '',target)
    for label,ko in [('Clean Energy','청정에너지'),('Oil & Gas','석유·천연가스'),('Crude Oil','원유'),
                     ('Aerospace & Defense','항공우주·방산'),('Cloud Computing','클라우드'),
                     ('Real Estate','부동산'),('Health Care','헬스케어'),('Artificial Intelligence','인공지능'),
                     ('Technology','기술주'),('Robotics','로봇'),('Copper','구리'),('Mining','광업'),
                     ('Miners','채굴 기업'),('Treasury','미국 국채'),('Bonds?','채권'),('Equity','주식')]:
        target = re.sub(r'\b'+label+r'\b',ko,target,flags=re.I)
    if re.search(r'\b(?:Covered Call|Option Income)\b',target,re.I):
        asset = re.split(r'\b(?:Covered Call|Option Income)\b',target,flags=re.I)[0].strip()
        return (asset or symbol)+' 관련 옵션 매도로 분배 수익 추구'
    return target+(' 관련 자산의 하락 시 수익 추구' if inverse else ' 전략으로 운용')
