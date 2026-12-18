const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),elements={};
const c={window:{},document:{getElementById:id=>elements[id]||(elements[id]={})},planState:{target:'キラーマシン2',routes:{},checked:{},minRankEnabled:false,minRank:'D'},savedPlans:[],clonePlanState:x=>JSON.parse(JSON.stringify(x))};vm.createContext(c);
for(const f of ['js/core/common.js','js/breeding/plan.js','js/monsters/monsters.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const data=JSON.parse(fs.readFileSync(path.join(root,'data.json'))),conditions=JSON.parse(fs.readFileSync(path.join(root,'recipe_conditions.json')));
c.database=data;vm.runInContext('DB=database',c);c.applyRecipeRankConditions(data,conditions);
const specs=[['もりもりスライム','スライム',3],['ジャンボドラキー','ドラキー',2],['もりもりベス','スライムベス',5],['ドラゴン','ドラゴンキッズ',5],['キラーマシン2','キラーマシン',20]];
for(const [result,parent,minimum] of specs){
 const m=data.monsters.find(m=>m.name===result),r=m.recipes.find(r=>r.parents.every(n=>n===parent));
 assert.equal(r.plusAfterMin,minimum);assert.equal(r.plusKind,'special');assert(c.recipeRankConditionHtml(r).includes('配合後＋'+minimum+'以上'));
 const uses=data.monsters.find(m=>m.name===parent).uses.filter(u=>u.result===result&&u.otherParents[0]===parent);
 assert(uses.length);assert(uses.every(u=>u.plusAfterMin===minimum));assert(c.recipeText(r).includes('子の＋値条件'));
}
const thresholds={F:2,E:6,D:11,C:21,B:36};let count=0;
for(const m of data.monsters)for(const r of m.recipes.filter(r=>r.plusKind==='family')){count++;assert.equal(r.plusAfterMin,thresholds[m.rank]);assert.equal(new Set(r.parents).size,2);assert(!r.rankCondition);assert(c.recipeRankCondition(r).includes('異なる系統同士'));}
assert.equal(count,210);
const target=data.monsters.find(m=>m.name==='デビルアーマー'),idx=target.recipes.findIndex(r=>r.plusKind==='family');
c.planState={target:target.name,routes:{[target.name+'::0']:idx},checked:{},minRankEnabled:false,minRank:'D'};
let summary=c.createMaterialRankSummary();c.collectMaterialRanks(c.buildPlanNode(target.name),summary);
assert.equal(summary.generic,2);assert.equal(Object.keys(summary.groups).length,0);assert.equal(Object.values(summary.plus)[0].minimum,6);
let html=c.materialRanksHtml(summary);assert(html.includes('配合後＋6以上'));assert(!html.includes('Eランク：最低'));assert(!html.includes('ランク条件は未確認'));
c.savedPlans=[JSON.parse(JSON.stringify(c.planState))];assert(c.savedMaterialChecklistHtml().includes('子の＋値条件：配合後＋6以上'));
c.planState.checked[target.name+'::0']=true;summary=c.createMaterialRankSummary();c.collectMaterialRanks(c.buildPlanNode(target.name),summary);assert.equal(Object.keys(summary.plus).length,0);
assert.equal(c.recipeRankCondition(target.recipes[0]),'どちらかがEランク');
console.log('PASS 5 special plus conditions, 210 family routes, reverse recipes, rank/plus distinction, saved checklist and completed-branch exclusion');
