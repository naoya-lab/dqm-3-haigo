"""Verify individual DQM4 skill tables; retain prior verified entries on failures."""
import json,re,sys
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from concurrent.futures import ThreadPoolExecutor,as_completed
from lxml import html
from js_literal import Parser
from enrich_details import fetch
ROOT=Path(__file__).resolve().parents[1]
CATALOGUE='https://gamewith.jp/monsters4/563426'

def parse_catalogue(page):
    script=next(x.text for x in html.fromstring(page).xpath('//script') if 'window.wmt.skillDatas=' in (x.text or ''))
    match=re.search(r'window\.wmt\.skillDatas\s*=\s*',script);tail=script[match.end():]
    rows=Parser('['+tail[15:tail.find('`)',15)]+']').val() if tail.startswith('safeParseList(`') else Parser(tail).val()
    assert len(rows)>250 and len({r['n'] for r in rows})==len(rows)
    return rows

def parse_skill(page,name,url):
    doc=html.fromstring(page)
    headings=[h for h in doc.xpath('//h2') if name in h.text_content() and ('覚えられる' in h.text_content() or '覚える' in h.text_content())]
    if len(headings)!=1:raise ValueError('Skill heading not verified: '+name)
    listing=headings[0].getnext()
    if listing is None or listing.tag!='ol':raise ValueError('Missing skill list')
    rows=[]
    for item in listing.xpath('./li'):
        head=item.xpath('.//div[@class="_head"]');body=item.xpath('.//div[@class="_body"]')
        if not head or not body:raise ValueError('Incomplete skill row')
        links=head[0].xpath('./a');names=[a.text_content().strip() for a in links]
        if names:move=names[0]
        else:
            clone=html.fromstring(html.tostring(head[0]));
            for node in clone.xpath('.//img|.//noscript|.//div[@class="_float-right"]'):node.drop_tree()
            move=clone.text_content().strip()
        sp=re.search(r'必要SP[:：]\s*(\d+)', ''.join(body[0].xpath('./b//text()')))
        if not move or not sp:raise ValueError('Missing name/SP')
        category=(head[0].xpath('./img/@alt')or['特性・効果'])[0]
        mp=re.search(r'消費MP[:：]\s*(\d+)',head[0].text_content())
        clone=html.fromstring(html.tostring(body[0]));
        for node in clone.xpath('./b'):node.drop_tree()
        description=clone.text_content().strip()
        if not description:raise ValueError('Missing description')
        row={'name':move,'points':int(sp[1]),'description':description,'category':category,'sourceUrl':links[0].get('href') if links else url}
        if mp:row['mp']=int(mp[1])
        if category not in ['攻撃','回復','補助','妨害']:row['type']='trait'
        rows.append(row)
    if not rows or any(rows[i]['points']>=rows[i+1]['points'] for i in range(len(rows)-1)):raise ValueError('Missing or unordered SP rows')
    return rows

def apply_contents(database,overlay=None):
    if overlay is None:
        path=ROOT/'skill_contents.json'
        if not path.exists():return database
        overlay=json.loads(path.read_text())
    assert overlay['game']==database['game']=='DQM4'
    index={s['name']:s for s in database['skills']}
    for name,row in overlay['skills'].items():
        if name not in index:
            index[name]={'name':name,'recipes':[],'evolvesTo':[]};database['skills'].append(index[name])
        target=index[name];target.update(row);target['maxPoints']=max(a['points'] for a in row['abilities']);target['dataStatus']='details'
    database['contentsCheckedAt']=overlay['checkedAt'];database['contentsSummary']=overlay.get('summary',{})
    return database

def main():
    catalogue=parse_catalogue(fetch(CATALOGUE));today=datetime.now(ZoneInfo('Asia/Tokyo')).date().isoformat()
    dest=ROOT/'skill_contents.json';result=json.loads(dest.read_text()) if dest.exists() else {'game':'DQM4','skills':{}}
    old={s['name']:s for s in apply_contents(json.loads((ROOT/'skills.json').read_text()),result)['skills']};errors=[];changes=[]
    def collect(raw):
        url='https://gamewith.jp/monsters4/'+str(raw['aid']);abilities=parse_skill(fetch(url),raw['n'],url)
        prior=old.get(raw['n'],{});before=[(a['name'],a['points'])for a in prior.get('abilities',[])];after=[(a['name'],a['points'])for a in abilities]
        change='added' if not before else 'updated' if before!=after else ''
        value={'abilities':abilities,'reading':raw.get('k',''),'sourceUrl':url,'contentCheckedAt':today,'searchCategories':raw.get('c',[])}
        if change:value.update(contentUpdatedAt=today,contentChange=change)
        elif prior.get('contentUpdatedAt'):value.update(contentUpdatedAt=prior['contentUpdatedAt'],contentChange=prior.get('contentChange',''))
        return raw['n'],value,change
    with ThreadPoolExecutor(max_workers=10) as pool:
        jobs={pool.submit(collect,raw):raw['n'] for raw in catalogue if raw.get('aid')}
        for i,job in enumerate(as_completed(jobs),1):
            try:
                name,row,change=job.result();result['skills'][name]=row
                if change:changes.append({'name':name,'change':change})
            except Exception as e:errors.append(jobs[job]);print('Unavailable:',jobs[job],str(e),flush=True)
            if i%40==0:print('Verified',i,'/',len(jobs),flush=True)
    if len(result['skills'])<200:raise ValueError('Insufficient verified skill pages; preserving previous file')
    result.update(checkedAt=today,sourceUrl=CATALOGUE,failedSkills=errors,summary={'verified':len(result['skills']),'added':sum(c['change']=='added'for c in changes),'updated':sum(c['change']=='updated'for c in changes),'failed':len(errors)},changes=changes)
    dest.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    target=ROOT/'skills.json';target.write_text(json.dumps(apply_contents(json.loads(target.read_text()),result),ensure_ascii=False,indent=2)+'\n')
    print('Completed',result['summary'],flush=True)
if __name__=='__main__':main()
