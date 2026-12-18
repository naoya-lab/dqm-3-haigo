const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),elements={};
const context={window:{},document:{getElementById:id=>elements[id]||(elements[id]={})},planState:{target:'デビルアーマー',routes:{},checked:{},minRankEnabled:false,minRank:'D'},savedPlans:[],clonePlanState:x=>JSON.parse(JSON.stringify(x)),updatePlanSavedTabLabel:()=>{},MAX_SAVED_PLANS:16};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'js/core/common.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'js/breeding/plan.js'),'utf8'),context);
const data=JSON.parse(fs.readFileSync(path.join(root,'data.json'))),conditions=JSON.parse(fs.readFileSync(path.join(root,'recipe_conditions.json')));
context.database=data;vm.runInContext('DB=database',context);context.applyRecipeRankConditions(data,conditions);
function summary(){const out=context.createMaterialRankSummary();context.collectMaterialRanks(context.buildPlanNode(context.planState.target),out);return out;}
let result=summary(),groups=Object.values(result.groups);
assert.equal(result.generic,2);assert.equal(groups.length,1);assert.equal(groups[0].rank,'E');assert.equal(groups[0].count,1);assert.equal(groups[0].pending.length,2);
let display=context.materialRanksHtml(result);assert(display.includes('Eランク：最低1体'));assert(display.includes('合計2体'));assert(display.includes('悪魔系 ＋ 物質系'));
context.planState.checked['デビルアーマー::0.0']=true;
result=summary();assert.equal(result.generic,1);display=context.materialRanksHtml(result);assert(display.includes('0〜1体'));assert(display.includes('準備済みの親が条件を満たせば'));
context.planState.checked['デビルアーマー::0.1']=true;result=summary();assert.equal(result.generic,0);assert.equal(Object.keys(result.groups).length,0);
context.planState.checked={'デビルアーマー::0':true};result=summary();assert.equal(Object.keys(result.groups).length,0);
context.planState.checked={};context.planState.minRankEnabled=true;context.planState.minRank='E';result=summary();assert.equal(Object.keys(result.groups).length,0);
context.planState.minRankEnabled=false;
context.savedPlans=[{target:'デビルアーマー',checked:{},routes:{}},{target:'デビルアーマー',checked:{},routes:{}}];
const before=JSON.stringify(context.planState),savedBefore=JSON.stringify(context.savedPlans);result=context.createMaterialRankSummary();const totals=context.collectSavedPlanMaterials(result);
assert.equal(totals['物質系'],2);assert.equal(totals['悪魔系'],2);assert.equal(Object.values(result.groups)[0].count,2);assert(context.materialRanksHtml(result).includes('Eランク：最低2体'));assert.equal(JSON.stringify(context.planState),before);assert.equal(JSON.stringify(context.savedPlans),savedBefore);
context.renderSavedMaterialTotals();assert(elements.results.innerHTML.includes('ランク別の必要素材'));assert(elements.status.textContent.includes('合計4体'));
// Fixed leaf ranks, unknown ranks and at-least conditions stay distinct.
result=context.createMaterialRankSummary();context.collectMaterialRanks({name:'固定',key:'fixed',monster:{rank:'F'},children:[]},result);assert.equal(result.fixed.F,1);
context.collectMaterialRanks({name:'未確認',key:'unknown',monster:null,children:[]},result);assert.equal(result.unknown,1);
context.planState.checked={};const node={name:'test',key:'test',monster:{rank:'B'},recipe:{parents:['物質系','悪魔系'],rankCondition:'どちらかE以上'},children:[{name:'物質系',key:'a',generic:true,children:[]},{name:'悪魔系',key:'b',generic:true,children:[]}]};result=context.createMaterialRankSummary();context.collectMaterialRanks(node,result);assert(context.materialRanksHtml(result).includes('Eランク以上：最低1体'));
// Changing a saved recipe must remove its former family-pair constraint.
data.monsters.push({name:'ルート切替テスト',rank:'B',recipes:[{parents:['物質系','悪魔系'],rankCondition:'どちらかE'},{parents:['スライム','スライム']}]});context.planState.target='ルート切替テスト';context.planState.routes={'ルート切替テスト::0':1};result=summary();assert.equal(Object.keys(result.groups).length,0);assert.equal(result.fixed.G,2);
console.log('PASS rank counts, shared either-parent conditions, partial/all checks, minimum-rank stops, saved route aggregation, route changes, unknowns and state preservation');
// Total-view controls alter exactly one occurrence, synchronize, undo, and survive saves.
context.saveSavedPlans=()=>true;context.savePlanState=()=>{};context.setMonsterAcquired=()=>{};
context.document.querySelector=()=>null;context.requestAnimationFrame=fn=>fn();context.window.scrollTo=()=>{};context.scrollTo=()=>{};context.renderPlan=()=>{};
context.savedPlans=[{target:'デビルアーマー',checked:{},routes:{}},{target:'デビルアーマー',checked:{},routes:{}}];
context.planState={target:'デビルアーマー',checked:{},routes:{},minRankEnabled:false,minRank:'D'};
let checklist=context.savedMaterialChecklistHtml();assert(checklist.includes('ランク未選択'));assert(checklist.includes('toggleSavedMaterial'));assert(checklist.includes('setSavedMaterialRank'));
context.window.setSavedMaterialRank(0,'デビルアーマー::0.0','E');
assert.equal(context.savedPlans[0].materialRanks['デビルアーマー::0.0'],'E');assert.equal(context.planState.materialRanks['デビルアーマー::0.0'],'E');
assert(context.savedMaterialChecklistHtml().includes('選択ランクで条件達成'));
context.window.setSavedMaterialRank(0,'デビルアーマー::0.0','F');context.window.setSavedMaterialRank(0,'デビルアーマー::0.1','F');assert(context.savedMaterialChecklistHtml().includes('条件を満たしません'));
context.window.toggleSavedMaterial(0,'デビルアーマー::0.0','物質系',true);assert.equal(context.collectSavedPlanMaterials()['物質系'],1);assert.equal(context.planState.checked['デビルアーマー::0.0'],true);assert.equal(context.savedPlans[1].checked['デビルアーマー::0.0'],undefined);
context.window.toggleSavedMaterial(0,'デビルアーマー::0.0','物質系',false);assert.equal(context.collectSavedPlanMaterials()['物質系'],2);
context.window.toggleSavedMaterial(0,'デビルアーマー::0','デビルアーマー',true);assert.equal(context.collectSavedPlanMaterials()['悪魔系'],1);
context.window.toggleSavedMaterial(0,'デビルアーマー::0','デビルアーマー',false);assert.equal(context.collectSavedPlanMaterials()['悪魔系'],2);
context.window.togglePlanCheck('デビルアーマー::0.1','悪魔系',true);assert.equal(context.savedPlans[0].checked['デビルアーマー::0.1'],true);
context.saveSavedPlans=()=>false;const snapshot=JSON.stringify(context.savedPlans);context.window.toggleSavedMaterial(0,'デビルアーマー::0','デビルアーマー',true);assert.equal(JSON.stringify(context.savedPlans),snapshot);
console.log('PASS total-view occurrence checks, undo, current/saved sync, rank selection, condition validation, write-failure rollback');
// Prepared parent stays available for undo; descendants and their conditions vanish.
context.saveSavedPlans=()=>true;
context.savedPlans=[{target:'デビルアーマー',routes:{},checked:{'デビルアーマー::0':true}}];
checklist=context.savedMaterialChecklistHtml();assert(checklist.includes('デビルアーマー（E）'));assert(!checklist.includes('物質系のランク')); assert(!checklist.includes('親の条件：'));
context.window.toggleSavedMaterial(0,'デビルアーマー::0','デビルアーマー',false);assert(context.savedMaterialChecklistHtml().includes('物質系'));
// Route changes sync without another save, and invalidate only descendants.
context.planState={target:'ルート切替テスト',routes:{},checked:{'ルート切替テスト::0.0':true,unrelated:true},materialRanks:{'ルート切替テスト::0.0':'E'},minRankEnabled:false,minRank:'D'};
context.savedPlans=[{target:'ルート切替テスト',routes:{},checked:{}},{target:'デビルアーマー',routes:{},checked:{}}];
context.window.changePlanRoute('ルート切替テスト::0','1');
assert.equal(context.savedPlans[0].routes['ルート切替テスト::0'],1);assert.equal(context.savedPlans[0].checked['ルート切替テスト::0.0'],undefined);assert.equal(context.planState.checked.unrelated,true);assert.equal(context.savedPlans[0].materialRanks['ルート切替テスト::0.0'],undefined);
assert.equal(context.collectSavedPlanMaterials()['スライム'],2);assert.equal(context.savedPlans[1].routes['ルート切替テスト::0'],undefined);
context.window.changePlanRoute('ルート切替テスト::0','0');context.window.setPlanMaterialRank('ルート切替テスト::0.0','E');assert.equal(context.savedPlans[0].materialRanks['ルート切替テスト::0.0'],'E');assert(context.materialRankSelectHtml({name:'物質系',key:'ルート切替テスト::0.0'}).includes('value="E" selected'));
context.window.togglePlanCheck('ルート切替テスト::0.0','物質系',true);assert.equal(context.collectSavedPlanMaterials()['物質系'],1);
context.window.clearPlanChecks();assert.equal(context.collectSavedPlanMaterials()['物質系'],2);
console.log('PASS prepared-branch hiding/undo, route/check/rank synchronization, stale descendant invalidation, other-route isolation');
// Re-render may reset browser scroll and change row offsets. Keep the clicked
// row at its original viewport position through both layout frames.
let rowOffset=1500,focusedAgain=false,calls=[];context.window.scrollY=1200;
const check={type:'checkbox',focus:options=>{assert.equal(options.preventScroll,true);focusedAgain=true;}};
const anchor={contains:element=>element===check,getBoundingClientRect:()=>({top:rowOffset-context.window.scrollY}),querySelector:()=>check};
context.document.activeElement=check;
const oldGet=context.document.getElementById;context.document.getElementById=id=>id==='anchor'?anchor:oldGet(id);
const oldDetail={open:false,querySelector:()=>({textContent:'saved route'})};let detail=oldDetail;
context.document.querySelectorAll=()=>[detail];
context.scrollTo=options=>{assert.equal(options.behavior,'instant');context.window.scrollY=options.top;calls.push(options.top);};
context.renderPlanKeepingPosition(()=>{context.window.scrollY=0;rowOffset=1700;detail={open:true,querySelector:()=>({textContent:'saved route'})};},'anchor');
assert.equal(context.window.scrollY,1400);assert.equal(rowOffset-context.window.scrollY,300);assert.equal(detail.open,false);assert(focusedAgain);assert.equal(calls.length,3);
console.log('PASS viewport row anchoring after layout changes, instant scroll, focus without scrolling, collapsed-route preservation');
// G-only conditions need no rank entry; higher-rank conditions stay unconfirmed.
data.monsters.push({name:'G自動テスト',rank:'G',recipes:[{parents:['スライム系','魔獣系'],rankCondition:'どちらかG'}]});
context.savedPlans=[{target:'G自動テスト',routes:{},checked:{}}];
context.planState={target:'G自動テスト',routes:{},checked:{},minRankEnabled:false,minRank:'D'};
let gRoot=context.buildPlanNode('G自動テスト');assert.equal(gRoot.children[0].defaultMaterialRank,'G');assert(context.materialRankSelectHtml(gRoot.children[0]).includes('Gランク（自動）'));
let gHtml=context.savedMaterialChecklistHtml();assert(gHtml.includes('選択ランクで条件達成'));assert(!gHtml.includes('親のランクを選んでください'));
result=context.createMaterialRankSummary();assert.equal(context.collectSavedPlanMaterials(result)['スライム系'],1);assert(Object.values(result.groups)[0].satisfied);assert.equal(context.savedPlans[0].materialRanks,undefined);
context.savedPlans[0].materialRanks={'G自動テスト::0.0':'F'};assert(context.savedMaterialChecklistHtml().includes('選択ランクで条件達成'));
context.savedPlans[0].materialRanks['G自動テスト::0.1']='E';assert(context.savedMaterialChecklistHtml().includes('条件を満たしません'));
context.savedPlans=[{target:'デビルアーマー',routes:{},checked:{}}];assert(context.savedMaterialChecklistHtml().includes('親のランクを選んでください'));
console.log('PASS automatic G defaults, explicit override, exact-G validation, no false acquisition or saved-data mutation, higher-rank conditions unchanged');
// Partial planning search, kana normalization, and half-width input.
vm.runInContext(fs.readFileSync(path.join(root,"js/monsters/monsters.js"),"utf8"),context);
assert.equal(context.norm('ｽﾗｲﾑ'),context.norm('すらいむ'));assert.equal(context.norm('メタル'),context.norm('めたる'));
assert(context.planSearchCandidates('らいむ').some(m=>m.name==='スライム'));
assert(context.planSearchCandidates('ｽﾗｲﾑ').some(m=>m.name==='スライム'));
assert.equal(context.planSearchCandidates('').length,0);assert.equal(context.planSearchCandidates('存在しないモンスター名XYZ').length,0);
context.planTarget=elements.planTarget;elements.planTarget.value='らいむ';context.renderPlanSuggestions();assert(elements.planSuggestions.innerHTML.includes('data-plan-candidate="スライム"'));assert.equal(elements.planSuggestions.hidden,false);
elements.planTarget.value='';context.renderPlanSuggestions();assert.equal(elements.planSuggestions.hidden,true);
console.log('PASS partial name candidates, kana/half-width normalization, empty/no-match queries, candidate display and clearing');

// Kanji names remain searchable by their displayed spelling and by kana aliases.
for(const [query,name] of [['りゅうおう','竜王'],['リュウオウ','竜王'],['せきたん','石炭つむり'],['しょうぐん','ギュメイ将軍'],['したい','くさった死体'],['りゅう','いっかく竜'],['竜王','竜王']]){assert(context.planSearchCandidates(query).some(m=>m.name===name),query);}
assert.equal(context.monsterSearchReading({name:'竜王',reading:'登録済みの読み'}),'登録済みの読み');
console.log('PASS kanji spelling, kana aliases, partial readings, and existing reading precedence');
