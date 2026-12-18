const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),elements={};
const c={URL,window:{},document:{getElementById:id=>elements[id]||(elements[id]={})}};vm.createContext(c);
for(const f of ['js/core/common.js','js/monsters/monsters.js','guide/postgame-data.js','js/skills/skills.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const skills=JSON.parse(fs.readFileSync(path.join(root,'skills.json'))),monsters=JSON.parse(fs.readFileSync(path.join(root,'data.json'))),rules=JSON.parse(fs.readFileSync(path.join(root,'skill_evolutions.json')));
c.skills=skills;c.monsters=monsters;vm.runInContext('SKILL_DB=skills;DB=monsters',c);
assert.equal(rules.routes.length,68);
for(const rule of rules.routes){
 assert(c.findSkill(rule.result));const rows=c.skillRecipesFor(rule.result).filter(row=>row.parents.join('|')===rule.required.map(req=>req.skill+' '+req.points+'P').join('|'));
 assert.equal(rows.length,1,rule.result);assert(rows[0].sourceUrl.startsWith('https://'));
 const html=c.skillRoute(rows[0]);for(const req of rule.required){assert(html.includes(req.points+'P'));assert(c.skillUsesFor(req.skill).some(row=>row.result===rule.result));}
 assert(html.includes('出典を確認'));assert(!html.includes('undefined'));
}
assert.equal(c.skillRecipesFor('けんごうSP').length,6);assert.equal(c.skillRecipesFor('聖なる吹雪SP').length,10);assert.equal(c.skillRecipesFor('グランドブレスSP').length,3);
assert(c.skillRecipesFor('火の極意')[0].parents.includes('火の心 100P'));assert(c.skillRecipesFor('守備力アップ2')[0].parents.includes('守備力アップ1 85P'));
assert(c.skillRecipesFor('獄炎')[0].parents.includes('火炎 100P'));assert.equal(c.skillRecipesFor('火炎の極意').length,0);
assert(c.skillCard('グランスペルSP').includes('闇の爆炎SP'));assert(c.skillCard('火の心').includes('火の極意'));if(!c.findSkill('グランスペルSP').abilities.length)assert(c.skillCard('グランスペルSP').includes('詳細は確認待ち'));else assert(c.skillCard('グランスペルSP').includes(c.findSkill('グランスペルSP').abilities[0].name));
const escaped=c.skillRoute({parents:['<img> 100P'],result:'<script>',note:'<svg>',sourceUrl:'javascript:alert(1)'});assert(escaped.includes('&lt;script&gt;'));assert(escaped.includes('&lt;svg&gt;'));assert(!escaped.includes('href="javascript:'));
console.log('PASS 68 routes, point requirements, all forward/reverse links, alternative combinations, current names, source links, unknown details, escaping');
