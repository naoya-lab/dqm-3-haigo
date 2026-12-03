"""Collect explicit parent-rank qualifiers without inferring them from child rank."""
import json,re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.request import Request,urlopen
from lxml import html
ROOT=Path(__file__).resolve().parents[1]

def collect(page,url):
    result=[]
    doc=html.fromstring(page)
    for item in doc.xpath('//div[@class="_item"]'):
        heads=item.xpath('./div[@class="_head"]/a')
        if not heads:continue
        name=heads[0].text_content().strip()
        for section in item.xpath('.//div[@class="_section"]'):
            labels=section.xpath('./div[1]/text()')
            if not labels or labels[0].strip()!='配合':continue
            for body in section.xpath('./div[position()>1]'):
                for fragment in re.split(r'<br\s*/?>',html.tostring(body,encoding='unicode'),flags=re.I):
                    node=html.fragment_fromstring(fragment,create_parent='div')
                    parents=[a.text_content().strip() for a in node.xpath('.//a')]
                    if len(parents)!=2 or not all(p.endswith('系') for p in parents):continue
                    conditions=re.findall(r'[（(]([^）)]+)[）)]',node.text_content())
                    if not conditions:continue
                    result.append({'result':name,'parents':parents,'condition':' / '.join(conditions),'sourceUrl':url})
    return result

def collect_individual(page,name,url):
    doc=html.fromstring(page);rows=[]
    for item in doc.xpath('//li[.//*[@data-either]]'):
        parents=[a.text_content().strip() for a in item.xpath('./div/a')]
        values=item.xpath('.//@data-either')
        if len(parents)==2 and all(p.endswith('系') for p in parents) and len(values)==1:
            value=values[0].strip()
            if re.fullmatch(r'[XSABCDEFG](?:以上|以下)?',value):rows.append({'result':name,'parents':parents,'condition':'どちらか'+value,'sourceUrl':url})
    return rows

def main():
    def get(url):
        with urlopen(Request(url,headers={'User-Agent':'DQM4-Database-Updater/1.0'}),timeout=40) as r:return r.read().decode('utf-8')
    url='https://gamewith.jp/monsters4/563442'
    merged={}
    def add(rows):
        for row in rows:
            key=(row['result'],tuple(sorted(row['parents'])))
            if key in merged and merged[key]['condition']!=row['condition']:raise ValueError('Conflicting conditions: '+row['result'])
            merged[key]=row
    add(collect(get(url),url))
    db=json.loads((ROOT/'monsters.source.json').read_text())
    missing=[m for m in db['monsters'] if any(len(r['parents'])==2 and all(p.endswith('系') for p in r['parents']) and (m['name'],tuple(sorted(r['parents']))) not in merged for r in m['recipes'])]
    def enrich(m):return collect_individual(get(m['sourceUrl']),m['name'],m['sourceUrl'])
    failures=[]
    with ThreadPoolExecutor(max_workers=12) as pool:
        from concurrent.futures import as_completed
        jobs={pool.submit(enrich,m):m['name'] for m in missing}
        for i,job in enumerate(as_completed(jobs),1):
            try:add(job.result())
            except Exception as e:failures.append(jobs[job])
            if i%20==0:print('Verified missing pages',i,'/',len(missing),flush=True)
    if len(merged)<150:raise ValueError('Incomplete recipe conditions; preserving previous database')
    path=ROOT/'recipe_conditions.json'
    if path.exists():
        old=json.loads(path.read_text())
        for row in old.get('recipes',[]):
            key=(row['result'],tuple(sorted(row['parents'])))
            if key not in merged: merged[key]=row
    data={'game':'DQM4','checkedAt':datetime.now(ZoneInfo('Asia/Tokyo')).date().isoformat(),'failedMonsters':failures,'recipes':sorted(merged.values(),key=lambda x:(x['result'],x['parents']))}
    pending=ROOT/'recipe_conditions.tmp';pending.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');pending.replace(path)
    print('Verified conditions:',len(merged),'failed:',failures)
if __name__=='__main__':main()
