const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),rd=n=>JSON.parse(fs.readFileSync(path.join(root,n)));
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'js/recommendations/optimizer.js'),'utf8')+'\nthis.engine=DQM4Optimizer',context);const engine=context.engine;
const db=rd('data.json'),details=rd('details.json');db.monsters.forEach(m=>{const d=details.monsters[m.name];m.resistances=d?.resistances;m.traits=d?.traits||m.traits;});
const base={monsters:db.monsters,skills:rd('skills.json').skills,abilities:details.abilities,traits:details.traits};
const config={target:'fire',strategy:'stable',formation:'all',level:100,maxRank:'X'};
const spellNames=new Set(base.skills.filter(s=>s.abilities?.length).map(s=>s.name));
let result=engine.solve({...base,config});assert(result.teams.length);assert(result.eligibleCount>500);
for(const team of result.teams){assert.equal(team.members.reduce((s,m)=>s+m.cost,0),4);assert.equal(new Set(team.members.map(m=>m.name)).size,team.members.length);assert(team.members.some(m=>m.affinity>0));assert(team.coverage.attack>0);assert(team.coverage.healing>0);assert(team.score>=0&&team.score<=100);for(const m of team.members){assert(m.traits.every(t=>t.level<=100));assert(m.skills.length<=3);assert(m.skills.every(s=>spellNames.has(s.name)));}}
for(const formation of ['SSSS','LSS','LL']){result=engine.solve({...base,config:{...config,formation,maxRank:'B',level:20}});assert(result.teams.length,formation);for(const t of result.teams){assert.equal(t.formation,formation);for(const m of t.members){assert(engine.ranks.indexOf(db.monsters.find(x=>x.name===m.name).rank)<=engine.ranks.indexOf('B'));assert(m.traits.every(x=>x.level<=20));}}}
const small=base.monsters.filter(m=>['スライム','ドラキー','ホイミスライム','ベビーサタン'].includes(m.name));
result=engine.solve({...base,config:{...config,target:'all',formation:'SSSS',ownedOnly:true,owned:small.map(m=>m.name)}});assert(result.teams.length);assert(result.teams.every(t=>t.members.every(m=>small.some(s=>s.name===m.name))));
assert.equal(engine.solve({...base,config:{...config,ownedOnly:true,owned:[]}}).teams.length,0);
const sample={traits:{S:[{name:'火のコツ',level:1},{name:'2回行動',level:20},{name:'未確認',level:null}],L:[{name:'火ブレイク大',level:60}]}};
assert.equal(engine.activeTraits(sample,'S',100).length,2);assert.equal(engine.activeTraits(sample,'L',40).length,2);assert.equal(engine.activeTraits(sample,'L',60).length,3);assert.equal(engine.actions(engine.activeTraits(sample,'S',1)),1);assert.equal(engine.actions(engine.activeTraits(sample,'S',20)),2);
const unknown={name:'未登録',rank:'G',stats:{hp:1}};assert.equal(engine.prepare({...base,monsters:[unknown],config}).eligibleCount,0);
const unmapped=engine.skillFeatures([{name:'未確認',abilities:[]},{name:'自分だけ',abilities:[{name:'吸血',points:10}]}],{'吸血':{description:'敵にダメージを与えて自分のHPを回復する。'}},{});assert.equal(unmapped.length,1);assert.equal(unmapped[0].healing,0);
// Numeric inputs must affect role scores; source text/order does not determine the result.
const chosen=small[0];const prepared=engine.prepare({...base,monsters:base.monsters,config:{...config,target:'all'}});const improved=engine.prepare({...base,monsters:base.monsters.map(m=>m.name===chosen.name?{...m,stats:{...m.stats,attack:99999,wisdom:99999}}:m),config:{...config,target:'all'}});
assert(improved.candidates.find(m=>m.name===chosen.name&&m.role==='attack'&&m.size==='S').breakdown.stats>prepared.candidates.find(m=>m.name===chosen.name&&m.role==='attack'&&m.size==='S').breakdown.stats);
for(const target of Object.keys(engine.themes)){const out=engine.solve({...base,config:{...config,target,strategy:['sleep','confusion','paralysis','death','debuff','poison','stun','blind','seal'].includes(target)?'control':'power',formation:'LSS'}});assert(out.teams.length,'supported theme '+target);assert(out.teams.every(t=>t.members.some(m=>m.affinity>0)),target);}
const counter=engine.skillFeatures([{name:'追撃',abilities:[{name:'眠り追撃',points:10}]}],{'眠り追撃':{description:'ねむり状態の敵に大ダメージを与える。'}},{});assert(!counter[0].targets.sleep);
console.log('PASS optimizer: all 19 themes, sizes, owned/rank/Lv limits, four slots, distinct species, role coverage, verified skills, missing data and numeric scoring');
// A quick tab switch before fetch completion must not cache an empty solution.
const fields={optimizerRank:{value:'X'},optimizerLevel:{value:'100'},optimizerDanger:{value:''},optimizerOwned:{checked:false}};
Object.assign(context,{DB:{monsters:[]},SKILL_DB:{skills:[]},ABILITY_DETAILS:base.abilities,TRAIT_DETAILS:base.traits,acquiredMonsters:new Set(),document:{getElementById:id=>fields[id]},recommendTarget:{value:'all'},recommendStrategy:{value:'all'},recommendFormation:{value:'all'},statusEl:{},results:{},esc:x=>String(x),monsterButton:x=>x,skillButton:x=>x,sourceLink:()=>'',traitDetail:()=>null});
vm.runInContext(fs.readFileSync(path.join(root,'js/recommendations/recommend.js'),'utf8'),context);
context.renderOptimizer();assert(context.statusEl.textContent.includes('読み込み中'));
context.DB={monsters:base.monsters};context.SKILL_DB={skills:base.skills};context.renderOptimizer();assert(context.statusEl.textContent.includes('3案'));
context.DB={monsters:base.monsters.filter(m=>m.rank==='G')};context.renderOptimizer();assert(context.statusEl.textContent.includes('候補'+context.DB.monsters.length+'体'));
console.log('PASS initial empty load, fetch completion and changed database invalidate optimizer cache');
