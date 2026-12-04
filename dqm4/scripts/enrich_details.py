"""Read DQM4 individual sources; persist verified effects and size-specific levels."""
import json,re,time
from datetime import datetime
from zoneinfo import ZoneInfo
from concurrent.futures import ThreadPoolExecutor,as_completed
from urllib.request import Request,urlopen
from lxml import html
from update_database import ROOT, URL
from js_literal import Parser

def fetch(url):
    for attempt in range(3):
        try:
            with urlopen(Request(url,headers={'User-Agent':'DQM4-Database-Updater/1.0'}),timeout=30) as r:
                return r.read().decode('utf-8')
        except Exception:
            if attempt==2: raise
            time.sleep(1+attempt)

def body(page):
    doc=html.fromstring(page)
    for raw in doc.xpath('//script[@type="application/ld+json"]/text()'):
        try: obj=json.loads(raw)
        except ValueError: continue
        if isinstance(obj,dict) and obj.get('articleBody'): return obj['articleBody']
    raise ValueError('No article body')

def parse_levels(doc):
    observed={}
    for item in doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," dqm4-ability-list ")]//li'):
        names=[re.sub(r'\s*(?:Sサイズ|L追加)\s*Lv\d+\s*$', '',head.text_content()).strip() for head in item.xpath('.//div[@class="_head"]')]
        levels=item.xpath('.//span[@class="_level"]/text()')
        sizes=item.xpath('.//span[@class="_small" or @class="_large"]/text()')
        if names and levels and sizes:
            match=re.fullmatch(r'Lv(\d+)',levels[0].strip())
            if match: observed[(names[0].strip(),sizes[0].strip())]=int(match[1])
    return observed

RESISTANCE_NAMES = '火 水 風 地 爆発 氷結 電撃 光 闇 弱体化 幻惑 封じ MP吸収 混乱 眠り マヒ 休み 毒 即死'.split()

def parse_resistances(doc):
    blocks=doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," dqm4-week-and-resist ")]')
    if not blocks: return {}
    if len(blocks)!=2: raise ValueError('Expected separate S/L resistance tables')
    result={}
    for size,block in zip(('S','L'),blocks):
        values={}
        for group in block:
            numbers=group.xpath('./span/div/text()')
            if not numbers: continue
            value=int(numbers[0].strip())
            for cell in group.xpath('./div[@class="_att"]'):
                name=cell.text_content().strip()
                if name not in RESISTANCE_NAMES or name in values: raise ValueError('Unknown/duplicate resistance '+name)
                values[name]=value
        if set(values)!=set(RESISTANCE_NAMES): raise ValueError('Incomplete resistance table: '+size)
        result[size]=values
    return result

def enrich_passives(result):
    skills=json.loads((ROOT/'skills.json').read_text())['skills']
    missing={a['name'] for s in skills for a in s['abilities'] if a['name'] not in result['traits'] and a['name'] not in result['abilities'] and not re.match(r'^(最大HP|最大MP|攻撃力|守備力|すばやさ|かしこさ)\+\d+$',a['name'])}
    chosen={}
    for name in sorted(missing):
        skill=next(s for s in skills if any(a['name']==name for a in s['abilities']))
        chosen.setdefault(skill['name'],skill)
    def collect(skill):
        text=body(fetch(skill['sourceUrl']));found={}
        for i,a in enumerate(skill['abilities']):
            if a['name'] not in missing: continue
            match=re.search(re.escape(a['name'])+r'必要SP[:：]'+str(a['points']),text)
            if not match: continue
            start=match.end();ends=[text.find(skill['name']+'の所持モンスター',start)]
            for following in skill['abilities'][i+1:]:ends.append(text.find(following['name'],start))
            ends=[end for end in ends if end>=start]
            description=text[start:min(ends)] if ends else ''
            if 0<len(description)<150:found[a['name']]={'category':'特性・効果','description':description,'sourceUrl':skill['sourceUrl']}
        return found
    with ThreadPoolExecutor(max_workers=8) as pool:
        for job in as_completed([pool.submit(collect,s) for s in chosen.values()]):
            try: result['traits'].update(job.result())
            except Exception as e: print('Passive source unavailable:',str(e),flush=True)


def main():
    source=fetch(URL)
    script=next(s.text for s in html.fromstring(source).xpath('//script') if 'window.wmt.monsterDatas=' in (s.text or ''))
    embedded={}
    for m in re.finditer(r'window\.wmt\.(\w+)\s*=\s*',script):
        tail=script[m.end():]
        embedded[m[1]]=Parser('['+tail[15:tail.find('`)',15)]+']').val() if tail.startswith('safeParseList(`') else Parser(tail).val()
    traits={t['id']:t for t in embedded['abilityDatas']}
    tasks=[m for m in embedded['monsterDatas'] if m.get('aid')]
    result={'game':'DQM4','sourceUrl':URL,'monsters':{},'traits':{},'abilities':{}}
    previous=ROOT/'details.json'
    if previous.exists():
        result=json.loads(previous.read_text())
        if result.get('game')!='DQM4': raise ValueError('Unexpected details database')
    errors=[]
    def collect(m):
        url='https://gamewith.jp/monsters4/'+m['aid']
        cached=result['monsters'].get(m['n'])
        today=datetime.now(ZoneInfo('Asia/Tokyo')).date().isoformat()
        if cached and cached.get('checkedAt')==today and cached.get('parserVersion')==3 and cached.get('resistances') and cached.get('sourceUrl')==url:
            expected={size:[traits[k]['n'] for k in m.get(key,[])] for size,key in [('S','ab'),('L','abl')]}
            if all([t['name'] for t in cached['traits'][size]]==expected[size] and all(t['level'] is not None for t in cached['traits'][size]) for size in ['S','L']):
                return m['n'],cached
        doc=html.fromstring(fetch(url)); rows={}
        observed=parse_levels(doc)
        for size,key,label in [('S','ab','Sサイズ'),('L','abl','L追加')]:
            rows[size]=[]
            for tid in m.get(key,[]):
                name=traits[tid]['n']
                rows[size].append({'name':name,'level':observed.get((name,label))})
        return m['n'],{'traits':rows,'resistances':parse_resistances(doc),'sourceUrl':url,'checkedAt':datetime.now(ZoneInfo('Asia/Tokyo')).date().isoformat(),'parserVersion':3}
    with ThreadPoolExecutor(max_workers=16) as pool:
        jobs={pool.submit(collect,m):m for m in tasks}
        for i,job in enumerate(as_completed(jobs),1):
            try:
                name,value=job.result();result['monsters'][name]=value
            except Exception as e: errors.append(jobs[job]['n'])
            if i%40==0: print(f'Verified {i}/{len(tasks)}',flush=True)
    # Short factual game effects, with an individual source for each entry.
    for key,target,category in [('abilityDatas','traits','特性'),('tokugiDatas','abilities','特技・呪文')]:
        for item in embedded[key]:
            if not item.get('txt'): continue
            result[target][item['n']]={'description':item['txt'],'category':category,'sourceUrl':'https://gamewith.jp/monsters4/'+item['aid'] if item.get('aid') else URL}
    enrich_passives(result)
    result['checkedAt']=datetime.now(ZoneInfo('Asia/Tokyo')).date().isoformat()
    result['failedMonsters']=errors
    if len(result['monsters'])<100: raise ValueError('Insufficient verified monster pages; preserving previous database')
    pending=ROOT/'details.tmp'
    pending.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    pending.replace(ROOT/'details.json')
    print('Completed',len(result['monsters']),'monsters;',len(result['traits']),'traits;',len(result['abilities']),'moves; failed:',errors,flush=True)
if __name__=='__main__': main()
