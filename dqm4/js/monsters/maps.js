/* DQM4 field names and map-page references, checked 2026-12-02. */
const HABITAT_FIELDS=[
  {
    "n": "カレキ地方",
    "a": [
      "カレキ平原",
      "ジメジメ湿原",
      "カラット荒野",
      "荒れ地の洞窟",
      "沈黙のほこら・地下1階"
    ],
    "op": [
      "昼",
      "夜",
      "草むら限定"
    ],
    "aid": "590082"
  },
  {
    "n": "荒れ地の洞くつ",
    "a": [
      "荒れ地の洞窟"
    ],
    "op": [
      ""
    ],
    "aid": "590081"
  },
  {
    "n": "沈黙のほこら",
    "a": [
      "沈黙のほこら・地下1階"
    ],
    "op": [
      ""
    ],
    "aid": "590080"
  },
  {
    "n": "マルタ地方",
    "a": [
      "トコナッツ海岸",
      "うずしお海底",
      "沈没船_上層",
      "沈没船_下層"
    ],
    "op": [
      ""
    ],
    "aid": "591359"
  },
  {
    "n": "うずしお海底",
    "a": [
      "うずしお海底"
    ],
    "op": [
      ""
    ],
    "aid": "591527"
  },
  {
    "n": "沈没船",
    "a": [
      "沈没船"
    ],
    "op": [
      ""
    ],
    "aid": "590794"
  },
  {
    "n": "タイボク地方",
    "a": [
      "タイボク地方"
    ],
    "op": [
      ""
    ],
    "aid": ""
  },
  {
    "n": "からくり屋敷",
    "a": [
      "からくり屋敷"
    ],
    "op": [
      ""
    ],
    "aid": "590808"
  },
  {
    "n": "ジュヒョウ地方",
    "a": [
      "ガチゴチ氷河",
      "ゴウセツ岳",
      "わざわいの塔"
    ],
    "op": [
      ""
    ],
    "aid": ""
  },
  {
    "n": "わざわいの塔",
    "a": [
      "わざわいの塔"
    ],
    "op": [
      ""
    ],
    "aid": "590830"
  },
  {
    "n": "タイジュ地方",
    "a": [
      "タイジュ地方"
    ],
    "op": [
      ""
    ],
    "aid": ""
  },
  {
    "n": "パインパレス",
    "a": [
      "パインパレス"
    ],
    "op": [
      ""
    ],
    "aid": "590898"
  },
  {
    "n": "豊作の神殿",
    "a": [
      "豊作の神殿"
    ],
    "op": [
      ""
    ],
    "aid": "590945"
  },
  {
    "n": "愁嘆の魔巣",
    "a": [
      "愁嘆の魔巣"
    ],
    "op": [
      ""
    ],
    "aid": "591255"
  },
  {
    "n": "トコナッツ海岸",
    "a": [
      "トコナッツ海岸"
    ],
    "op": [
      ""
    ],
    "aid": "591525"
  }
];

function parseHabitat(location){
  const text=String(location.name||'').trim();
  const match=text.match(/^([^\-－]+)[\-－]([^（(\n]+)(?:[（(]([^）)]*)[）)])?([\s\S]*)$/);
  if(!match)return {region:'地域未分類',area:text||'場所未確認',condition:'',note:'',sourceUrl:location.sourceUrl||''};
  return {region:match[1].trim(),area:match[2].trim(),condition:(match[3]||'').trim(),note:(match[4]||'').trim(),sourceUrl:location.sourceUrl||''};
}
function habitatKey(place){return JSON.stringify([place.region,place.area]);}
function habitatMatchesTime(place,time){
  if(time==='all')return true;
  if(!/[昼夜]/.test(place.condition))return true;
  return place.condition.includes(time==='day'?'昼':'夜');
}
function habitatRecords(){
  return DB.monsters.flatMap(monster=>(monster.locations||[]).map(location=>({monster,place:parseHabitat(location)})));
}
function habitatMapUrl(place){
  const exact=HABITAT_FIELDS.find(f=>f.aid&&f.n===place.area);
  const group=HABITAT_FIELDS.find(f=>f.aid&&f.n===place.region);
  const field=exact||group;
  return field?'https://gamewith.jp/monsters4/'+field.aid:'';
}
function habitatLink(url,label){
  try{if(new URL(url).protocol!=='https:')return '';}catch{return '';}
  return `<a class="habitat-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
}
function habitatMapHtml(monster){
  if(!(monster.locations||[]).length)return '';
  return `<details class="habitat-map" data-monster-id="${esc(monster.id)}" ontoggle="openHabitatMap(this)">
    <summary>🗺 生息地マップを開く</summary>
    <div class="habitat-map-body"></div>
  </details>`;
}
function habitatMapContent(monster,selectedKey,time='all'){
  const places=(monster.locations||[]).map(parseHabitat);
  const records=habitatRecords();
  const selected=records.find(r=>habitatKey(r.place)===selectedKey)?.place||places[0];
  if(!selected)return '<p>生息地情報は未登録です。</p>';
  const key=habitatKey(selected);
  const regions=[...new Set(places.map(p=>p.region))];
  const targets=new Set(places.filter(p=>habitatMatchesTime(p,time)).map(habitatKey));
  const sections=regions.map(region=>{
    const group=HABITAT_FIELDS.find(f=>f.n===region);
    const areas=[...new Set([...(group?.a||[]).filter(area=>area!==region),...records.filter(r=>r.place.region===region).map(r=>r.place.area)])];
    return `<section class="habitat-region"><h3>${esc(region)}</h3><div class="habitat-areas">${areas.map(area=>{
      const place={region,area};const areaKey=habitatKey(place);const target=targets.has(areaKey);
      return `<button type="button" class="habitat-area ${target?'habitat-target':''}" data-key="${esc(areaKey)}" aria-pressed="${areaKey===key}" onclick="chooseHabitat(this)">
        <span class="habitat-area-name">${esc(area.replace(/_/g,'・'))}</span>
        <span class="habitat-area-marker">${target?'📍 '+esc(monster.name):'エリアを選択'}</span>
      </button>`;
    }).join('')}</div></section>`;
  }).join('');
  const residents=new Map();
  for(const record of records){
    if(habitatKey(record.place)!==key||!habitatMatchesTime(record.place,time))continue;
    if(!residents.has(record.monster.id))residents.set(record.monster.id,{monster:record.monster,places:[]});
    residents.get(record.monster.id).places.push(record.place);
  }
  const conditions=places.filter(p=>habitatKey(p)===key).map(p=>[p.condition||'時間帯未確認',p.note].filter(Boolean).join(' / '));
  return `<p class="habitat-focus">探しているモンスター：<strong>${esc(monster.name)}</strong></p>
    <p class="small">エリア単位の簡略図です。並び順は地形・方角・道順を表しません。📍は生息エリアの印で、正確な出現地点は未確認です。</p>
    <div class="habitat-toolbar"><div class="habitat-time-buttons" role="group" aria-label="時間帯">${[['all','すべて'],['day','昼'],['night','夜']].map(([value,label])=>`<button type="button" class="habitat-time-button" data-time="${value}" aria-pressed="${time===value}" onclick="filterHabitatTime(this)">${label}</button>`).join('')}</div>
      <div><button type="button" onclick="zoomHabitat(this,-1)" aria-label="生息エリア図を縮小">−</button><button type="button" onclick="zoomHabitat(this,0)">等倍</button><button type="button" onclick="zoomHabitat(this,1)" aria-label="生息エリア図を拡大">＋</button></div>
    </div>
    <div class="habitat-viewport" tabindex="0" role="region" aria-label="${esc(monster.name)}の生息エリア図。拡大後は横にスクロールできます"><div class="habitat-canvas">${sections}</div></div>
    <div class="habitat-selected" aria-live="polite"><h3>${esc(selected.region)} / ${esc(selected.area.replace(/_/g,'・'))}</h3>
      <p>${conditions.length?esc(monster.name)+'の出現条件：'+esc([...new Set(conditions)].join('、')):'このエリアでの'+esc(monster.name)+'の生息情報は未登録です。'}</p>
      ${habitatMapUrl(selected)?habitatLink(habitatMapUrl(selected),'実際の地図を攻略サイトで見る'):'<p class="small">このエリアの地図ページは未登録です。</p>'}
      ${conditions.length?habitatLink(places.find(p=>habitatKey(p)===key)?.sourceUrl,'モンスターの生息地の出典'):''}
      <h4>このエリアの登録済みモンスター（${residents.size}体）</h4>
      <p class="small">選んだ時間帯で絞り込んでいます。時間帯未確認の情報も含みます。</p>
      <div class="habitat-residents">${[...residents.values()].map(({monster:resident,places:entries})=>`<div class="habitat-resident ${resident.id===monster.id?'is-target':''}"><button type="button" class="jump" data-name="${esc(resident.name)}" onclick="jumpMonster(this.dataset.name)">${resident.id===monster.id?'📍 ':''}${esc(resident.name)}</button><span>${esc([...new Set(entries.map(p=>[p.condition||'時間帯未確認',p.note].filter(Boolean).join(' / ')))].join('、'))}</span></div>`).join('')||'<p>該当する登録データはありません。</p>'}</div>
    </div>`;
}
function renderHabitatPanel(panel){
  const monster=DB.monsters.find(m=>m.id===panel.dataset.monsterId);if(!monster)return;
  panel.querySelector('.habitat-map-body').innerHTML=habitatMapContent(monster,panel.dataset.selectedKey,panel.dataset.time||'all');
  const canvas=panel.querySelector('.habitat-canvas');if(canvas)canvas.style.width=(Number(panel.dataset.zoom||1)*100)+'%';
}
window.openHabitatMap=function(panel){if(panel.open)renderHabitatPanel(panel);};
window.chooseHabitat=function(button){
  const panel=button.closest('.habitat-map');panel.dataset.selectedKey=button.dataset.key;renderHabitatPanel(panel);
  [...panel.querySelectorAll('.habitat-area')].find(b=>b.dataset.key===panel.dataset.selectedKey)?.focus({preventScroll:true});
};
window.filterHabitatTime=function(button){
  const panel=button.closest('.habitat-map');
  const time=button.dataset.time;
  if(!['all','day','night'].includes(time)||panel.dataset.time===time)return;
  panel.dataset.time=time;
  renderHabitatPanel(panel);
  // Restore keyboard focus to a plain button; do not reopen a native picker.
  [...panel.querySelectorAll('.habitat-time-button')].find(item=>item.dataset.time===time)?.focus({preventScroll:true});
};
window.zoomHabitat=function(button,direction){
  const panel=button.closest('.habitat-map');const zoom=direction===0?1:Math.max(1,Math.min(2,Number(panel.dataset.zoom||1)+direction*.25));
  panel.dataset.zoom=String(zoom);panel.querySelector('.habitat-canvas').style.width=(zoom*100)+'%';
};
