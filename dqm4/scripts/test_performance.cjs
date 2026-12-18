const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const c={console,window:{},document:{getElementById:()=>({}),addEventListener(){}},localStorage:{getItem:()=>null},Date};vm.createContext(c);
for(const f of ['js/core/common.js','js/breeding/plan.js','js/breeding/breeding.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
c.data=JSON.parse(fs.readFileSync(path.join(root,'data.json')));vm.runInContext("DB=data;planState={target:'ケイローン',routes:{},checked:{},materialRanks:{},minRankEnabled:false}",c);
const count=n=>1+n.children.reduce((s,x)=>s+count(x),0);
const full=c.buildPlanNode('ケイローン'),shallow=c.breedRouteRoot();
assert(count(shallow)<=21);assert(count(full)>count(shallow));
const signature=root=>Object.entries(c.breedRouteSlots(root)).map(([k,v])=>[k,v?.name,v?.key,v?.monster?.family]);
assert.deepEqual(signature(full),signature(shallow));
const measure=fn=>{const t=performance.now();for(let i=0;i<200;i++)fn();return performance.now()-t;};
console.log(JSON.stringify({fullNodes:count(full),calculationNodes:count(shallow),full200ms:measure(()=>c.buildPlanNode('ケイローン')),shallow200ms:measure(()=>c.breedRouteRoot())}));
const items=Array.from({length:87},(_,i)=>i),seen=[];
for(let p=0;p<3;p++){vm.runInContext('resultPage='+p,c);const h=c.renderResultPage(items,n=>{seen.push(n);return `<article>${n}</article>`;});assert((h.match(/<article>/g)||[]).length<=30);}
assert.deepEqual(seen,items);vm.runInContext('resultPage=9',c);assert(c.renderResultPage([1],String).includes('1'));assert.equal(vm.runInContext('resultPage',c),0);
console.log('PASS bounded ancestry preserves all calculator slots; pagination covers every result in order without duplicates');
// Page traversal must keep every original node addressable; no saved state changes.
const snapshot=vm.runInContext('JSON.stringify(planState)',c),visited=new Set();
function visitPage(node){
 const walk=(n,d)=>{visited.add(n.key);if(d===2){if(n.children.length)visitPage(n);return;}n.children.forEach(x=>walk(x,d+1));};
 // Continue from this boundary as the root of the next page.
 visited.add(node.key);node.children.forEach(x=>walk(x,1));
}
visitPage(full);assert.equal(visited.size,count(full));
c.pageEntry={key:full.children[0].key,name:full.children[0].name};
vm.runInContext('planTreePages.set(planState.target,[pageEntry])',c);
assert.equal(c.planTreePage(full).node.key,full.children[0].key);
vm.runInContext('planState.checked[pageEntry.key]=true',c);
assert.equal(c.planTreePage(full).node.key,full.children[0].key);
vm.runInContext('planTreePages.set(planState.target,[{key:"invalid",name:"old route"}])',c);
assert.equal(c.planTreePage(full).node.key,full.key);
vm.runInContext('delete planState.checked[pageEntry.key]',c);
assert.equal(vm.runInContext('JSON.stringify(planState)',c),snapshot);
console.log('PASS paged traversal reaches every node, stable keys, invalid path resets and navigation leaves saved state unchanged');
