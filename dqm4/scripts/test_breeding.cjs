const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),elements={},values=new Map();
const c={console,window:{},document:{getElementById:id=>elements[id]||(elements[id]={addEventListener(){}}),addEventListener(){}},localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},scrollTo(){},updateTabs(){},setTimeout,Date};vm.createContext(c);
for(const f of ['js/core/common.js','js/core/storage.js','js/breeding/breeding.js','js/breeding/plan.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
c.data=JSON.parse(fs.readFileSync(path.join(root,'data.json')));vm.runInContext('DB=data',c);
const plain=x=>JSON.parse(JSON.stringify(x));
// Worked public example: slime/nature parents and four distinct agility families.
let b=c.breedPercent(['スライム系','自然系'],['スライム系','自然系','魔獣系','ゾンビ系'],5);
assert.deepEqual(plain(b.rows.map(x=>x.percent)),[.6,.4,.2,.6,1,.8]);assert(b.complete&&b.distinct);
b=c.breedPercent(['スライム系','スライム系'],Array(4).fill('スライム系'),100);assert(!b.distinct);assert.equal(b.rows[4].percent,16);
b=c.breedPercent(['スライム系','自然系'],['スライム系','自然系','魔獣系',''],5);assert(!b.complete&&!b.distinct);assert.equal(b.rows[4].percent,.7);
b=c.breedPercent(['ドラゴン系','悪魔系'],['ドラゴン系','悪魔系','物質系','？？？系'],100);assert.equal(b.rows[2].percent,20);assert.equal(b.rows[2].percent,c.breedPercent(['ドラゴン系','悪魔系'],['ドラゴン系','悪魔系','物質系','？？？系'],100).rows[2].percent);
// Floor after all multiplicative corrections, then personality offset.
const m=c.data.monsters.find(x=>x.name==='メタルハンター');b=c.breedPercent(['物質系','スライム系'],['ドラゴン系','スライム系','',''],5);
let row=c.breedUpperLimits(m,b,'S','いのちしらず')[2];assert.equal(row.percent,.3);assert.equal(row.upper,713);assert.equal(row.without,712);
b.rows[2].percent=.6;row=c.breedUpperLimits(m,b,'S','いのちしらず')[2];assert.equal(row.upper,715);assert.equal(row.delta,3);
assert.equal(c.breedActionMultiplier({traits:{S:[],L:[{name:'1〜3回行動'}]}},'S'),1);assert.equal(c.breedActionMultiplier({traits:{S:[],L:[{name:'1〜3回行動'}]}},'L'),.8);
assert.equal(c.breedNumber('',0,100),null);assert(Number.isNaN(c.breedNumber('101',0,100)));assert(Number.isNaN(c.breedNumber('10.5',10,100)));assert.equal(c.breedNumber('0',0,100),0);
vm.runInContext("planState.target='メタルハンター';breedSettings().plusMode='manual';planState.minRankEnabled=true;planState.minRank='X'",c);
const slots=c.breedRouteSlots(c.breedRouteRoot());assert.equal(slots.p0.name,'トルトリーナ');assert.equal(vm.runInContext('planState.minRankEnabled',c),true);
let html=c.breedingPanelHtml();assert(html.includes('配合後の＋値を入力'));assert(html.includes('breedMonsterOptions'));
vm.runInContext("breedSettings().route.child={plus:'5'};breedSettings().route.p0={level:'10'};breedSettings().route.p1={level:'10'}",c);
html=c.breedingPanelHtml();assert(html.includes('親の合計Lv20'));assert(html.includes('系統・＋値の上昇率'));
vm.runInContext("breedSettings().route.child.plus='6'",c);assert(c.breedingPanelHtml().includes('0〜5の整数'));
vm.runInContext("breedSettings().mode='custom';breedSettings().custom={child:{plus:'5'},p1:{name:'スライム'}}",c);html=c.breedingPanelHtml();assert(html.includes('親Aは作りたいモンスターと同種'));assert.equal(c.breedSlotValue(c.breedSettings(),slots,'p0').name,'メタルハンター');
// Save/reopen and backup retain separate custom/route inputs and untouched older plans.
c.savePlanState();const before=values.get('dqm4-plan-v1');let entries=c.parseBackup(JSON.stringify(c.createBackup()));assert.equal(entries['dqm4-plan-v1'],before);
c.saveCurrentPlanToSlot();vm.runInContext('planState.breeding={}',c);c.openSavedPlan(0);assert.equal(vm.runInContext("breedSettings().custom.child.plus",c),'5');
assert.doesNotThrow(()=>c.validateBackupPlan({target:'スライム',checked:{},routes:{}}));assert.throws(()=>c.validateBreedingBackup({x:{mode:'hack',size:'S',personality:''}}));assert.throws(()=>c.validateBreedingBackup({x:{mode:'route',size:'S',personality:'',route:{bad:{name:'x'}}}}));
console.log('PASS family example, distinct/incomplete ancestry, upper limits, rounding, size/actions, numeric validation, route extraction, custom family, save/reopen and backup');

// Auto mode replaces stale child values and requires all four parent numbers.
vm.runInContext("planState.target='ケイローン';planState.minRankEnabled=false;breedSettings().mode='custom';breedSettings().custom={child:{plus:'100'},p0:{level:'50',plus:'5'},p1:{name:'りゅうおう',level:'50',plus:'5'}}",c);
let settings=c.breedSettings(),autoSlots=c.breedRouteSlots(c.breedRouteRoot());
assert.equal(c.breedAutomaticPlus(settings,autoSlots).plus,14);
c.breedSyncAutomaticPlus(settings,autoSlots);assert.equal(settings.custom.child.plus,'14');
assert(c.breedingPanelHtml().includes('value="14"'));assert(c.breedingPanelHtml().includes('readonly aria-readonly="true"'));assert(c.breedingPanelHtml().includes('合計Lv100の加算＋9'));
settings.custom.p0.level='100';settings.custom.p1.level='100';assert.equal(c.breedAutomaticPlus(settings,autoSlots).plus,25);assert.equal(c.breedAutomaticPlus(settings,autoSlots).bonus,20);
settings.custom.p0.plus='95';assert.equal(c.breedAutomaticPlus(settings,autoSlots).plus,100);assert.equal(c.breedAutomaticPlus(settings,autoSlots).raw,115);
settings.custom.p1.plus='';c.breedSyncAutomaticPlus(settings,autoSlots);assert.equal(settings.custom.child.plus,'');assert(c.breedingPanelHtml().includes('4項目を入力'));
settings.plusMode='manual';settings.custom.p0.plus='20';settings.custom.child.plus='30';c.breedSyncAutomaticPlus(settings,autoSlots);assert.equal(settings.custom.child.plus,'30');assert(c.breedingPanelHtml().includes('手入力した子の＋値を使用中'));
for(const [lo,hi,bonus] of [[20,29,1],[30,39,2],[40,49,3],[50,59,4],[60,69,5],[70,79,6],[80,89,7],[90,99,8],[100,109,9],[110,119,10],[120,129,11],[130,139,12],[140,149,13],[150,159,14],[160,169,15],[170,179,16],[180,199,18],[200,200,20]]){assert.equal(c.breedLevelBonus(lo),bonus);assert.equal(c.breedLevelBonus(hi),bonus);}
assert.equal(c.breedLevelBonus(19),null);assert.equal(c.breedLevelBonus(201),null);
c.savePlanState();assert.doesNotThrow(()=>c.parseBackup(JSON.stringify(c.createBackup())));assert.throws(()=>c.validateBreedingBackup({x:{mode:'route',size:'S',personality:'',plusMode:'unknown'}}));
console.log('PASS all level boundaries, 50+50 -> +14, max/highest rather than sum, +20 increment cap, rank cap, stale value clearing, manual override and backup');
