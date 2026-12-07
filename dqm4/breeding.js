let breedPanelOpen=false;
/* DQM4 upper-limit estimates. Rates are hundredths of a percent per child +1.
 * Checked 2026-12-06: gamewith.jp/monsters4/575829 and /575832.
 * Older generations' bonuses do not accumulate into the child's family bonus. */
const BREED_STATS=['hp','mp','attack','defence','agility','wisdom'];
const BREED_LABELS=['HP','MP','攻撃力','守備力','すばやさ','かしこさ'];
const BREED_FAMILIES={スライム系:[0,4,5],ドラゴン系:[0,1,2],自然系:[3,4,5],魔獣系:[1,3,4],悪魔系:[1,2,3],ゾンビ系:[0,1,4],物質系:[2,3,5],'？？？系':[0,2,5]};
const BREED_CAPS={G:3,F:5,E:10,D:20,C:35,B:50,A:70,S:85,X:100};
const BREED_PERSONALITIES={がんばりや:[200,-100,0,0,-100,0],じょうねつか:[0,200,-100,-100,0,0],ゆうかん:[-100,0,200,0,0,-100],まけずぎらい:[0,0,-100,200,0,-100],ちょとつもうしん:[0,-100,0,-100,200,0],れいせい:[-100,0,0,0,-100,200],らくてんか:[100,-100,100,0,-100,0],きまぐれ:[100,0,0,100,-100,-100],せっきょくてき:[-100,100,-100,0,100,0],たかびしゃ:[-100,100,0,-100,0,100],いのちしらず:[0,0,100,-100,100,-100],にんじょうか:[0,-100,-100,100,0,100],まじめ:[0,0,0,0,0,0]};
function breedFamily(name){const m=findMonster(name);return m?.family||(BREED_FAMILIES[name]?name:'');}
function breedPercent(parents,grandparents,plus){
  const p=Array.from({length:2},(_,i)=>breedFamily(parents[i]));
  const g=Array.from({length:4},(_,i)=>breedFamily(grandparents[i]));
  const complete=[...p,...g].every(f=>Object.hasOwn(BREED_FAMILIES,f));
  const distinct=g.every(Boolean)&&new Set(g).size===4;
  return {complete,distinct,parents:p,grandparents:g,rows:BREED_STATS.map((key,i)=>{
    const parent=p.reduce((n,f)=>n+(BREED_FAMILIES[f]?.includes(i)?4:0),0);
    const grandparent=g.reduce((n,f)=>n+(BREED_FAMILIES[f]?.includes(i)?2:0),0);
    const different=distinct?4:0;
    return {key,parent:parent/100,grandparent:grandparent/100,different:different/100,percent:(parent+grandparent+different)*plus/100};
  })};
}
function breedActionMultiplier(monster,size){
  const names=[...(monster.traits?.S||[]),...(size==='L'?monster.traits?.L||[]:[])].map(t=>t.name.replace(/～/g,'〜'));
  let rate=1;
  for(const name of names){const m={'1〜2回行動':.9,'1〜3回行動':.8,'2回行動':.8,'2〜3回行動':.7}[name];if(m)rate=Math.min(rate,m);}
  return rate;
}
function breedUpperLimits(monster,bonus,size='S',personality=''){
  const action=breedActionMultiplier(monster,size),offset=BREED_PERSONALITIES[personality]||[0,0,0,0,0,0];
  return bonus.rows.map((row,i)=>{
    const base=monster.stats?.[row.key],scale=(size==='L'?(i<2?1.5:1.1):1)*action;
    if(!Number.isFinite(base)||base<=0)return {...row,base:null,without:null,upper:null,delta:null};
    const without=Math.floor(base*scale+1e-9)+offset[i],upper=Math.floor(base*(1+row.percent/100)*scale+1e-9)+offset[i];
    return {...row,base,without,upper,delta:upper-without};
  });
}
function breedSettings(){
  planState.breeding||={};
  return planState.breeding[planState.target]||={mode:'route',size:'S',personality:'',route:{},custom:{}};
}
function breedRouteRoot(){
  const old=planState.minRankEnabled;
  try{planState.minRankEnabled=false;return buildPlanNode(planState.target,'0',[],2);}finally{planState.minRankEnabled=old;}
}
function breedRouteSlots(root){
  const slots={child:root,p0:root.children.length===2?root.children[0]:null,p1:root.children.length===2?root.children[1]:null};
  for(let p=0;p<2;p++)for(let g=0;g<2;g++)slots['g'+p+g]=root.children.length===4?root.children[p*2+g]:(slots['p'+p]?.children.length===2?slots['p'+p].children[g]:null);
  return slots;
}
function breedSlotValue(settings,slots,key){
  const data=settings[settings.mode]||{},saved=data[key]||{};
  let name=slots[key]?.name||'';
  if(settings.mode==='custom')name=key==='child'||key==='p0'?planState.target:key==='g00'?slots.p0?.name||'':key==='g01'?slots.p1?.name||'':'';
  return {...saved,name:saved.name===undefined?name:saved.name};
}
function breedNumber(value,min,max){if(value===''||value===undefined||value===null)return null;const n=Number(value);return Number.isInteger(n)&&n>=min&&n<=max?n:NaN;}
// GameWith 571021 and game-cap breeding-guide agree on these boundaries.
function breedLevelBonus(total){
  if(!Number.isInteger(total)||total<20||total>200)return null;
  return total===200?20:total>=180?18:Math.floor(total/10)-1;
}
function breedAutomaticPlus(settings,slots){
  const parents=['p0','p1'].map(k=>breedSlotValue(settings,slots,k));
  const levels=parents.map(p=>breedNumber(p.level,10,100));
  const pluses=parents.map(p=>breedNumber(p.plus,0,BREED_CAPS[findMonster(p.name)?.rank]??100));
  if([...levels,...pluses].some(n=>n===null||!Number.isFinite(n)))return null;
  const total=levels[0]+levels[1],bonus=breedLevelBonus(total),highest=Math.max(...pluses);
  const cap=BREED_CAPS[findMonster(planState.target)?.rank];
  if(cap===undefined)return null;
  return {total,bonus,highest,raw:highest+bonus,cap,plus:Math.min(highest+bonus,cap)};
}
function breedSyncAutomaticPlus(settings,slots){
  if(settings.plusMode==='manual')return;
  settings[settings.mode]||={};settings[settings.mode].child||={};
  const calculated=breedAutomaticPlus(settings,slots);
  settings[settings.mode].child.plus=calculated?String(calculated.plus):'';
}
function breedSlotHtml(key,label,settings,slots){
  const s=breedSlotValue(settings,slots,key),family=breedFamily(s.name),fixed=key==='child'||settings.mode==='custom'&&key==='p0';
  if(key==='child'&&settings.plusMode!=='manual')s.plus=breedAutomaticPlus(settings,slots)?.plus??'';
  const condition=settings.mode==='route'?slots[key]?.name||'':'';
  return `<fieldset class="breed-slot"><legend>${esc(label)}</legend>${fixed?`<strong>${esc(s.name)}</strong>`:`<label>モンスター名<input type="search" list="breedMonsterOptions" autocomplete="off" data-breed-slot="${key}" data-breed-field="name" value="${esc(s.name)}" placeholder="名前で検索・選択"></label>`}
    <div class="small">${family?esc(family):'未入力・家系なし（系統未確認）'}${condition&&!fixed?` / ルート指定：${esc(condition)}`:''}</div>
    ${key==='child'||key[0]==='p'?`<div class="breed-number-fields">${key!=='child'?`<label>配合に使うLv<input type="number" inputmode="numeric" min="10" max="100" step="1" data-breed-slot="${key}" data-breed-field="level" value="${esc(s.level??'')}" placeholder="10〜100"></label>`:''}<label>${key==='child'?(settings.plusMode==='manual'?'配合後の＋値（手入力）':'配合後の＋値（自動計算）'):'この親の＋値（未配合なら0）'}<input type="number" inputmode="numeric" min="0" max="${BREED_CAPS[findMonster(s.name)?.rank]??100}" step="1" data-breed-slot="${key}" data-breed-field="plus" ${key==='child'&&settings.plusMode!=='manual'?'readonly aria-readonly="true"':''} value="${esc(s.plus??'')}" placeholder="未入力"></label></div>`:''}</fieldset>`;
}
function breedResultHtml(settings,slots){
  const m=findMonster(planState.target),data=Object.fromEntries(['child','p0','p1','g00','g01','g10','g11'].map(k=>[k,breedSlotValue(settings,slots,k)]));
  const automatic=settings.plusMode!=='manual',calculated=breedAutomaticPlus(settings,slots);
  const plus=automatic?(calculated?.plus??null):breedNumber(data.child.plus,0,BREED_CAPS[m.rank]??100),issues=[];
  if(Number.isNaN(plus))issues.push(`配合後の＋値は0〜${BREED_CAPS[m.rank]??100}の整数で入力してください。`);
  for(const k of ['p0','p1']){
    const level=breedNumber(data[k].level,10,100),parent=findMonster(data[k].name),parentPlus=breedNumber(data[k].plus,0,BREED_CAPS[parent?.rank]??100);
    if(Number.isNaN(level))issues.push(`${k==='p0'?'親A':'親B'}の配合Lvは10〜100の整数で入力してください。`);
    if(Number.isNaN(parentPlus))issues.push(`${k==='p0'?'親A':'親B'}の＋値がランク上限を超えているか不正です。`);
    if(plus!==null&&!Number.isNaN(plus)&&parentPlus!==null&&!Number.isNaN(parentPlus)&&plus<Math.min(parentPlus,BREED_CAPS[m.rank]??100))issues.push('子の＋値が親の＋値より低い入力です。ゲーム内の配合後の値を確認してください。');
  }
  for(const k of ['p0','p1','g00','g01','g10','g11']){
    if(data[k].name&&!breedFamily(data[k].name))issues.push(`${esc(data[k].name)}は図鑑に一致しません。候補から選択してください。`);
    const expected=settings.mode==='route'?slots[k]?.name:'';
    if(expected&&data[k].name&&data[k].name!==expected&&(!BREED_FAMILIES[expected]||breedFamily(data[k].name)!==expected))issues.push(`${esc(data[k].name)}はルートの指定「${esc(expected)}」と異なります。`);
  }
  if(issues.length)return `<div class="breed-warning" role="status">${issues.map(x=>`<p>${x}</p>`).join('')}</div>`;
  if(plus===null)return `<p class="breed-warning" role="status">${automatic?'親A・親Bの配合Lvと＋値の4項目を入力してください。未配合の親は＋0を入力します。入力がそろうと子の＋値と能力上限を自動計算します。':'配合後の＋値を入力すると、6能力の上限上昇率を計算します。'}</p>`;
  const bonus=breedPercent([data.p0.name,data.p1.name],['g00','g01','g10','g11'].map(k=>data[k].name),plus),rows=breedUpperLimits(m,bonus,settings.size,settings.personality);
  const levels=['p0','p1'].map(k=>breedNumber(data[k].level,10,100));
  const levelText=levels.every(n=>Number.isFinite(n))?`親の合計Lv${levels[0]+levels[1]}。`:'親のLvは未入力でも、子の実際の＋値があれば補正率を計算できます。';
  return `${automatic?`<p class="breed-distinct">親の高い方＋${calculated.highest} ＋ 合計Lv${calculated.total}の加算＋${calculated.bonus} ＝ ＋${calculated.raw}${calculated.raw>calculated.cap?` → ${m.rank}ランク上限で＋${calculated.cap}`:''}</p>`:'<p class="breed-warning">手入力した子の＋値を使用中です。親の入力から自動計算するには「子の＋値」を自動計算に戻してください。</p>'}<p>${levelText} 計算に使う子の＋値：<strong>＋${plus}</strong>（${m.rank}ランク上限＋${BREED_CAPS[m.rank]??'未確認'}）</p>
    ${!bonus.complete?'<p class="breed-warning">親・祖父母に未入力または家系なしの枠があります。以下は登録済みの系統分のみの値です。実際に祖先がいる場合は入力してください。</p>':''}
    <p class="breed-distinct">祖父母4系統ボーナス：${bonus.distinct?'あり（全能力に0.04% × 子の＋値）':'なし（4体すべて別系統のときに適用）'}</p>
    <div class="breed-table-wrap"><table class="breed-table"><caption>${bonus.complete?'家系入力済み':'入力済みの家系分'} · ${esc(settings.size)}サイズ · ${esc(settings.personality||'性格補正なし')}</caption><thead><tr><th>能力</th><th>系統・＋値の上昇率</th><th>上限の計算値</th><th>系統分の増加</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><th>${BREED_LABELS[i]}</th><td><strong>＋${Number(r.percent.toFixed(4))}%</strong></td><td>${r.upper??'未確認'}${r.base?`<div class="small">基礎比 ${r.upper>=r.base?'＋':''}${Number(((r.upper/r.base-1)*100).toFixed(2))}%</div>`:''}</td><td>${r.delta===null?'未確認':'＋'+r.delta}</td></tr>`).join('')}</tbody></table></div>
    <details><summary>計算の内訳を見る</summary><p>系統ボーナスは直近の親2体・祖父母4体で決まり、それ以前の世代の％は足し合わせません。Lvは子の＋値に影響します。自動計算では両親の高い方の＋値に合計Lvによる加算値を足し、子のランク上限で制限します。手入力を選んだときだけ実際の値で上書きできます。</p>
    <p>基礎上限 ×（1＋系統上昇率÷100）× サイズ倍率 × 行動回数倍率を切り捨て、性格補正を加算。行動回数倍率：${breedActionMultiplier(m,settings.size)}倍。上限の基礎比は図鑑の基礎上限との比較です。表の増加は同じサイズ・行動回数・性格で系統補正がない場合との差です。</p>
    <ul>${bonus.rows.map((r,i)=>`<li>${BREED_LABELS[i]}：（親${r.parent}%＋祖父母${r.grandparent}%＋4系統${r.different}%）×${plus}＝${Number(r.percent.toFixed(4))}%</li>`).join('')}</ul></details>`;
}
function breedFamilyTableHtml(){
  return `<details class="breed-family-guide"><summary>系統と上がる能力の対応表</summary><p>配合相手や祖父母を選ぶときの目安です。上がるのは、生まれる子の能力上限です。</p><div class="breed-table-wrap"><table class="breed-table"><caption>系統ごとの能力上限ボーナス</caption><thead><tr><th scope="col">親・祖父母の系統</th><th scope="col">上限が上がる能力</th></tr></thead><tbody>${Object.entries(BREED_FAMILIES).map(([family,indices])=>`<tr><th scope="row">${esc(family)}</th><td>${indices.map(i=>BREED_LABELS[i]).join('・')}</td></tr>`).join('')}</tbody></table></div><p class="small">対象能力ごとに、親1体につき0.04%、祖父母1体につき0.02%を加算します。祖父母4体がすべて別系統なら全能力に0.04%を追加し、合計に子の＋値を掛けます。</p><p class="small">例：物質系を親に1体入れ、子が＋10なら、その親の分として攻撃力・守備力・かしこさの上限に各＋0.4%。もう一方の親と祖父母の分は別に加算します。</p><p class="small"><a href="https://gamewith.jp/monsters4/575829" target="_blank" rel="noopener">出典：系統ボーナスの対応表（2026-12-07確認）</a></p></details>`;
}
function breedPersonalityTableHtml(){
  const changes=(values,positive)=>values.map((n,i)=>(positive?n>0:n<0)?`${BREED_LABELS[i]} ${n>0?'＋':'−'}${Math.abs(n)}`:'').filter(Boolean).join('・')||'なし';
  return `<details class="breed-personality-guide"><summary>性格による補正値の対応表</summary><p>能力上限に加減算する実数値です。記載のない能力は補正0。サイズ・行動回数・系統ボーナスを計算した後に加えます。</p><div class="breed-table-wrap"><table class="breed-table"><caption>全13性格の能力上限補正</caption><thead><tr><th scope="col">性格</th><th scope="col">上がる能力・補正値</th><th scope="col">下がる能力・補正値</th></tr></thead><tbody>${Object.entries(BREED_PERSONALITIES).map(([name,values])=>`<tr><th scope="row">${esc(name)}</th><td>${changes(values,true)}</td><td>${changes(values,false)}</td></tr>`).join('')}</tbody></table></div><p class="small">「完成時の性格」を選ぶと、下の上限計算に反映されます。例：ゆうかんは攻撃力＋200、HP−100、かしこさ−100です。</p><p class="small"><a href="https://gamewith.jp/monsters4/575832" target="_blank" rel="noopener">出典：ステータス上限の性格補正（2026-12-07確認）</a></p></details>`;
}
function breedingPanelHtml(){
  const settings=breedSettings(),slots=breedRouteSlots(breedRouteRoot());
  return `<details class="card breeding-panel" id="breedingPanel" ${breedPanelOpen?'open':''} ontoggle="if(this.isConnected)breedPanelOpen=this.open"><summary class="breed-panel-toggle">配合後のステータス上限<span class="breed-panel-hint">タップして開閉</span></summary><div class="breed-panel-body"><p>今回の家系で、能力上限が何％上がるか確認します。現在の能力値や、Lvアップ時の伸び率ではありません。</p>
  ${breedFamilyTableHtml()}
  ${breedPersonalityTableHtml()}
  <div class="breed-settings"><label>子の＋値<select data-breed-setting="plusMode"><option value="auto" ${settings.plusMode!=='manual'?'selected':''}>親のLv・＋値から自動計算</option><option value="manual" ${settings.plusMode==='manual'?'selected':''}>ゲーム内の結果を手入力</option></select></label><label>計算する配合<select data-breed-setting="mode"><option value="route" ${settings.mode==='route'?'selected':''}>作成ルート通り</option><option value="custom" ${settings.mode==='custom'?'selected':''}>目標モンスターを任意の相手と再配合</option></select></label><label>完成時のサイズ<select data-breed-setting="size"><option ${settings.size==='S'?'selected':''}>S</option><option ${settings.size==='L'?'selected':''}>L</option></select></label><label>完成時の性格<select data-breed-setting="personality"><option value="">性格補正なし</option>${Object.keys(BREED_PERSONALITIES).map(k=>`<option ${settings.personality===k?'selected':''}>${k}</option>`).join('')}</select></label></div>
  <p class="small">${settings.mode==='route'?'選択中の配合ルートから親・祖父母を表示します。最低ランクや作成済みのチェックで省略された家系も参照します。系統素材の枠は、その系統の具体的なモンスターを選べます。':'親Aは作りたいモンスターと同種です。親Bと、両側の祖父母4体を自由に選べます。祖父母の組み合わせで各親が生まれる条件は、この試算では自動保証しません。実際の家系に合わせてください。'}</p>
  ${settings.mode==='route'&&slots.child.children.length===4?'<p class="breed-warning">4体配合の素材4体を祖父母に表示しています。中間の親A・親Bは実際に作るモンスターを指定してください。</p>':''}
  ${breedSlotHtml('child','完成するモンスター',settings,slots)}
  <div class="breed-parents">${[0,1].map(p=>`<div>${breedSlotHtml('p'+p,'親'+(p?'B':'A'),settings,slots)}<details class="breed-grandparents" open><summary>親${p?'B':'A'}の両親（完成する子の祖父母）</summary>${[0,1].map(g=>breedSlotHtml('g'+p+g,'祖父母'+(p*2+g+1),settings,slots)).join('')}</details></div>`).join('')}</div>
  <datalist id="breedMonsterOptions">${DB.monsters.map(m=>`<option value="${esc(m.name)}">${esc(m.family)} / ${esc(m.rank)}</option>`).join('')}</datalist>
  <div id="breedResult" aria-live="polite">${breedResultHtml(settings,slots)}</div>
  <p class="small">上限の計算値は公開攻略情報に基づく試算です。性格未選択時は補正0。スキル・アクセサリーの加算、種で到達するまでの育成過程は含みません。</p>
  <details><summary>合計Lvごとの＋値加算表</summary><p>親の＋値は2体分を足さず、高い方だけ使います。合計Lvは平均ではなく2体分の合計です。</p><div class="breed-table-wrap"><table class="breed-table"><thead><tr><th>両親の合計Lv</th><th>加算される＋値</th></tr></thead><tbody>${Array.from({length:16},(_,i)=>20+i*10).map(n=>`<tr><td>${n}〜${n+9}</td><td>＋${breedLevelBonus(n)}</td></tr>`).join('')}<tr><td>180〜199</td><td>＋18</td></tr><tr><td>200</td><td>＋20</td></tr></tbody></table></div></details><p class="small">根拠（2026-12-06確認）：<a href="https://gamewith.jp/monsters4/571021" target="_blank" rel="noopener">＋値加算表</a> / <a href="https://gamewith.jp/monsters4/575829" target="_blank" rel="noopener">系統ボーナス</a> / <a href="https://gamewith.jp/monsters4/575832" target="_blank" rel="noopener">上限・サイズ・行動回数・性格</a></p><div id="breedSaveStatus" class="small" role="status"></div></div></details>`;
}
function updateBreedInput(event){
  const el=event.target,slot=el.dataset?.breedSlot,field=el.dataset?.breedField,setting=el.dataset?.breedSetting;
  if(!slot&&!setting)return;
  const settings=breedSettings();
  if(setting){settings[setting]=el.value;breedSyncAutomaticPlus(settings,breedRouteSlots(breedRouteRoot()));savePlanState();renderPlanKeepingPosition();return;}
  settings[settings.mode]||={};settings[settings.mode][slot]||={};settings[settings.mode][slot][field]=el.value;
  const slots=breedRouteSlots(breedRouteRoot());
  breedSyncAutomaticPlus(settings,slots);
  savePlanState();
  if(settings.plusMode!=='manual'){const childInput=document.querySelector('[data-breed-slot="child"][data-breed-field="plus"]');if(childInput)childInput.value=settings[settings.mode].child.plus;}
  document.getElementById('breedResult').innerHTML=breedResultHtml(settings,slots);
  if(field==='name'&&event.type!=='input')renderPlanKeepingPosition();
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('change',updateBreedInput);
  document.addEventListener('input',event=>{if(['name','level','plus'].includes(event.target.dataset?.breedField))updateBreedInput(event);});
}
