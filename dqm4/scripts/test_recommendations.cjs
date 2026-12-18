const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');const read=f=>JSON.parse(fs.readFileSync(path.join(root,f)));
const db=read('recommendations.json'),monsters=new Set(read('data.json').monsters.map(x=>x.name)),skills=new Set(read('skills.json').skills.map(x=>x.name));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const ctx={RECOMMEND_DB:db,recommendTarget:{value:'all'},recommendStrategy:{value:'all'},recommendFormation:{value:'all'},statusEl:{},results:{},esc,monsterButton:esc,skillButton:esc,sourceLink:url=>'<a href="'+esc(url)+'">出典</a>'};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/recommendations/recommend.js'),'utf8'),ctx);
assert.equal(db.game,'DQM4');assert.equal(new Set(db.teams.map(t=>t.id)).size,db.teams.length);
for(const t of db.teams){
 assert(t.sourceUrl.startsWith('https://'));assert(t.checkedAt&&t.sizeBasis);
 assert(ctx.recommendationSlots(t)<=4);
 for(const m of t.members){assert(monsters.has(m.name),m.name);assert(['S','L'].includes(m.size));for(const s of m.skills)assert(skills.has(s),s);}
 assert(ctx.recommendationMatches(t,'all','all','all'));
 const large=t.members.filter(m=>m.size==='L').length;assert(ctx.recommendationMatches(t,'all','all',['SSSS','LSS','LL'][large]));
 for(const stage of ['early','mid','late','postgame','pvp'])assert.equal(ctx.recommendationMatches(t,stage,'all','all'),t.stage===stage);
}
ctx.renderCuratedRecommendations();assert(ctx.statusEl.textContent.includes('9件'));assert.equal((ctx.results.innerHTML.match(/recommendation-card/g)||[]).length,9);
ctx.recommendTarget.value='pvp';ctx.renderCuratedRecommendations();assert(ctx.results.innerHTML.includes('Lダークドレアム'));assert(!ctx.results.innerHTML.includes('Lゾーマ'));
ctx.recommendFormation.value='LL';ctx.renderCuratedRecommendations();assert(ctx.results.innerHTML.includes('この条件の編成は未登録'));
const unsafe={...db.teams[0],title:'<script>bad</script>'};assert(ctx.recommendationCard(unsafe).includes('&lt;script>'));
console.log('PASS 9 sourced teams, names/skills, 4-slot limits, stage/strategy/size filters, no-result state and escaping');
