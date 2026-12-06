let RECOMMEND_DB={teams:[]};
let DB={monsters:[]};
let SKILL_DB={skills:[]};
let ABILITY_DETAILS={};
let TRAIT_DETAILS={};
let MONSTER_RECOMMENDATIONS={};
let mode='monster';
let monsterSearchValue='';
let planReturnScrollY=0;
let skillSearchValue='';
let STAT_THRESHOLDS={};

const q=document.getElementById('q');
const results=document.getElementById('results');
const statusEl=document.getElementById('status');
const net=document.getElementById('net');
const monsterTab=document.getElementById('monsterTab');
const skillTab=document.getElementById('skillTab');
const planTab=document.getElementById('planTab');
const recommendTab=document.getElementById('recommendTab');
const sortSelect=document.getElementById('sortSelect');
const sortDirection=document.getElementById('sortDirection');
const filterToggle=document.getElementById('filterToggle');
const monsterFilters=document.getElementById('monsterFilters');
const rankFilters=document.getElementById('rankFilters');
const familyFilters=document.getElementById('familyFilters');
const clearFilters=document.getElementById('clearFilters');
const sortRow=document.getElementById('sortRow');
const normalSearch=document.getElementById('normalSearch');
const acquiredCount=document.getElementById('acquiredCount');
const planControls=document.getElementById('planControls');
const recommendControls=document.getElementById('recommendControls');
const recommendPanelToggle=document.getElementById('recommendPanelToggle');
const recommendTarget=document.getElementById('recommendTarget');
const recommendStrategy=document.getElementById('recommendStrategy');
const recommendFormation=document.getElementById('recommendFormation');
const planTarget=document.getElementById('planTarget');
const buildPlanButton=document.getElementById('buildPlan');
const monsterOptions=document.getElementById('monsterOptions');
const planSubtabs=document.getElementById('planSubtabs');
const planCurrentTab=document.getElementById('planCurrentTab');
const planSavedTab=document.getElementById('planSavedTab');
const planMaterialsTab=document.getElementById('planMaterialsTab');
const planPanelToggle=document.getElementById('planPanelToggle');
const planMinRankEnabled=document.getElementById('planMinRankEnabled');
const planMinRank=document.getElementById('planMinRank');

function esc(s){
  return String(s??'').replace(/[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

function norm(s){
  return String(s??'')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60))
    .replace(/[\s\u30fb\uff65\u30fc]/g,'');
}

function traitDetail(name){
  const key=String(name||'');
  return (
    TRAIT_DETAILS[key]
    ||TRAIT_DETAILS[key.replace(/～/g,'〜')]
    ||TRAIT_DETAILS[key.replace(/〜/g,'～')]
    ||null
  );
}

let monsterIndexSource=null,monsterNameIndex=new Map();
function findMonster(name){
  if(monsterIndexSource!==DB.monsters){
    monsterIndexSource=DB.monsters;
    monsterNameIndex=new Map(DB.monsters.map(m=>[m.name,m]));
  }
  return monsterNameIndex.get(name);
}
// Keep the initial DOM small; later pages retain the same ordering and filters.
let resultPage=0;
function renderResultPage(items,card,prefix=''){
  const pageSize=30,pageCount=Math.ceil(items.length/pageSize);
  resultPage=Math.max(0,Math.min(resultPage,Math.max(0,pageCount-1)));
  const start=resultPage*pageSize;
  const controls=pageCount>1?`<nav class="result-pages" aria-label="検索結果のページ"><button data-result-page="${resultPage-1}" ${resultPage===0?'disabled':''}>前の30件</button><span>${start+1}〜${Math.min(start+pageSize,items.length)} / ${items.length}件</span><button data-result-page="${resultPage+1}" ${resultPage===pageCount-1?'disabled':''}>次の30件</button></nav>`:'';
  return prefix+controls+items.slice(start,start+pageSize).map(card).join('')+controls;
}
if(typeof document.addEventListener==='function')document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-result-page]');
  if(!button)return;
  resultPage=Number(button.dataset.resultPage);
  if(mode==='monster')renderMonsters(false);else if(mode==='skill')renderSkills(false);
  results.scrollIntoView?.({block:'start'});
});

function imgUrl(name){
  return 'https://www.google.com/search?tbm=isch&q='
    +encodeURIComponent('DQM4 '+name);
}

function jumpMonster(name){
  if(mode==='plan'){
    planReturnScrollY=window.scrollY||0;
  }

  monsterSearchValue=name;
  mode='monster';
  updateTabs();
  q.value=monsterSearchValue;
  render();
  scrollTo({top:0,behavior:'smooth'});
}

function jumpSkill(name){
  for(const id of ['skillSearchScope','skillSearchTag']){const field=document.getElementById(id);if(field)field.value='all';}
  const updated=document.getElementById('skillUpdatedOnly');if(updated)updated.checked=false;
  skillSearchValue=name;
  mode='skill';
  updateTabs();
  q.value=skillSearchValue;
  render();
  scrollTo({top:0,behavior:'smooth'});
}

function jumpToPlan(name){
  if(!findMonster(name)) return;

  planState.target=name;
  planState.checked={};
  planState.routes={};
  savePlanState();

  mode='plan';
  updateTabs();
  planTarget.value=name;
  renderPlan();
  scrollTo({top:0,behavior:'smooth'});
}

window.jumpMonster=jumpMonster;
window.jumpSkill=jumpSkill;
window.jumpToPlan=jumpToPlan;

function monsterButton(name){
  return `
    <button class="jump"
      onclick='jumpMonster(${JSON.stringify(name)})'>
      ${esc(name)}
    </button>
  `;
}

function skillButton(name){
  return `
    <button class="jump skilljump"
      onclick='jumpSkill(${JSON.stringify(name)})'>
      ${esc(name)}
    </button>
  `;
}

function sourceLink(url){
  try{if(new URL(url).protocol!=='https:')return '';}catch{return '';}
  return `<a class="small" target="_blank" rel="noopener noreferrer" href="${esc(url)}">出典を確認</a>`;
}

function recipeConditionKey(result,parents){return JSON.stringify([result,[...parents].sort()]);}
function applyRecipeRankConditions(database,conditionData){
  const index=new Map(conditionData.recipes.map(row=>[recipeConditionKey(row.result,row.parents),row]));
  for(const monster of database.monsters){
    for(const recipe of monster.recipes||[]){
      const row=index.get(recipeConditionKey(monster.name,recipe.parents||[]));
      if(row&&!recipe.plusAfterMin){recipe.rankCondition=row.condition;recipe.rankConditionSource=row.sourceUrl;}
    }
    for(const use of monster.uses||[]){
      const row=index.get(recipeConditionKey(use.result,[use.source,...(use.otherParents||[])]));
      if(row&&!use.plusAfterMin){use.rankCondition=row.condition;use.rankConditionSource=row.sourceUrl;}
    }
  }
}
function recipeRankCondition(recipe){
  if(Number.isSafeInteger(recipe.plusAfterMin)&&recipe.plusAfterMin>0){
    return `配合後＋${recipe.plusAfterMin}以上${recipe.plusKind==='family'?'（異なる系統同士）':''}`;
  }
  const raw=recipe.rankCondition||((recipe.note||'').match(/(?:どちらか|いずれか)[^）)\n/]+/)||[])[0];
  if(raw)return String(raw).replace(/(どちらか|いずれか)(?:が)?([XSABCDEFG])(?:ランク)?/g,'$1が$2ランク');
  const parents=recipe.parents||[recipe.source,...(recipe.otherParents||[])];
  return parents.length===2&&parents.every(p=>String(p||'').endsWith('系'))?'ランク条件：未確認':'';
}
function recipeRankConditionHtml(recipe){
  const condition=recipeRankCondition(recipe);
  return condition?`<div class="recipe-rank-condition ${recipe.plusAfterMin?'recipe-plus-condition':''}">${recipe.plusAfterMin?'子の＋値条件':'親の条件'}：${esc(condition)}${recipe.plusAfterMin?'<div class="small">親2体の＋値の合計ではありません。配合画面に出る子の＋値を確認してください。</div>':''}</div>`:'';
}

// Search-only aliases. Display names and saved-plan identifiers remain unchanged.
const MONSTER_KANJI_SEARCH_WORDS={
  '石炭':'せきたん','邪竜軍王':'じゃりゅうぐんおう','覇海軍王':'はかいぐんおう',
  '魔戦士':'ませんし','闇竜':'あんりゅう','竜神王':'りゅうじんおう','竜王':'りゅうおう',
  '騎兵':'きへい','枯れ':'かれ','荒野':'こうや','神獣':'しんじゅう','放浪':'ほうろう',
  '天馬':'てんま','黒竜丸':'こくりゅうまる','心眼':'しんがん','魔犬':'まけん',
  '鉄鬼軍王':'てっきぐんおう','童子':'どうじ','将軍':'しょうぐん','妖魔軍王':'ようまぐんおう',
  '邪神':'じゃしん','死体':'したい','王子':'おうじ','剣士':'けんし','悪鬼丸':'あっきまる',
  '御前':'ごぜん','暴霊':'ぼうれい','黄泉':'よみ','番人':'ばんにん','屍騎軍王':'しきぐんおう',
  '暗黒神':'あんこくしん','凶座長':'きょうざちょう','邪黒鳥':'じゃこくちょう',
  '守護者':'しゅごしゃ','聖鳥':'せいちょう','大魔王':'だいまおう','堕天使':'だてんし',
  '魔軍司令':'まぐんしれい','冥獣王':'めいじゅうおう','大帝':'たいてい',
  '神さま':'かみさま','亜種':'あしゅ','大王':'だいおう','竜':'りゅう','王':'おう','子':'こ','真':'しん'
};
function monsterSearchReading(monster){
  if(monster.reading)return monster.reading;
  let name=monster.name||'';
  for(const [word,reading] of Object.entries(MONSTER_KANJI_SEARCH_WORDS).sort((a,b)=>b[0].length-a[0].length)){
    name=name.split(word).join(reading);
  }
  return name;
}
