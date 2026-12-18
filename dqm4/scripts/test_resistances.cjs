const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const ctx={window:{},esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/monsters/monsters.js'),'utf8'),ctx);
const details=JSON.parse(fs.readFileSync(path.join(root,'details.json')));
let count=0;
for(const [name,m]of Object.entries(details.monsters)){
 if(!m.resistances||Object.keys(m.resistances).length===0)continue;count++;
 for(const size of ['S','L']){
  assert.equal(Object.keys(m.resistances[size]).length,19,name);
  assert(Object.values(m.resistances[size]).every(Number.isFinite),name);
  const rendered=ctx.resistanceTableHtml({...m,name},size);
  assert.equal((rendered.match(/class="resistance-value /g)||[]).length,19,name);
 }
}
assert(count>500);
const slime=details.monsters['スライム'];assert.equal(slime.resistances.S['電撃'],75);assert.equal(slime.resistances.L['眠り'],50);assert.equal(slime.resistances.S['水'],25);
assert(ctx.resistanceTableHtml({name:'未登録'},'S').includes('確認待ち'));
const sections=[{dataset:{resistanceSize:'S'}},{dataset:{resistanceSize:'L'}}];
const buttons=[{setAttribute:(k,v)=>buttons[0][k]=v},{setAttribute:(k,v)=>buttons[1][k]=v}];
buttons[1].closest=()=>({querySelectorAll:s=>s.includes('data-resistance')?sections:buttons});
ctx.window.switchResistanceSize(buttons[1],'L');assert.equal(sections[0].hidden,true);assert.equal(sections[1].hidden,false);assert.equal(buttons[1]['aria-pressed'],'true');
console.log('PASS',count,'DQM4 monsters × 19 resistances × 2 sizes, verified values, missing data and size switching');
