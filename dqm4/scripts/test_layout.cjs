const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),sw=read('sw.js');
const scripts=[...html.matchAll(/<script src="\.\/([^"]+)"/g)].map(x=>x[1]);
assert.equal(scripts.length,13);for(const src of scripts){assert(fs.existsSync(path.join(root,src.split('?')[0])),src);assert(sw.includes("'./"+src+"'"),src);}
assert(scripts.findIndex(x=>x.startsWith('guide/postgame-data.js'))<scripts.findIndex(x=>x.startsWith('js/skills/skills.js')));
const c={};vm.createContext(c);vm.runInContext(read('guide/postgame-data.js')+'\nthis.guide=POSTGAME_GUIDE;this.proofs=POSTGAME_PROOFS;',c);
const skills=new Set(JSON.parse(read('skills.json')).skills.map(x=>x.name));assert.equal(Object.keys(c.proofs).length,c.guide.bosses.reduce((n,b)=>n+b.proofs.length,0));for(const name of Object.keys(c.proofs))assert(skills.has(name),name);
console.log('PASS script paths, cache coverage, dependency order and proof references');
