const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const values=new Map(),frames=[];
const c={console,localStorage:{setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)||null},window:{scrollY:321,addEventListener(){}},document:{querySelector:()=>({scrollLeft:72}),addEventListener(){}},setTimeout,clearTimeout,requestAnimationFrame:f=>frames.push(f),scrollTo:o=>c.scroll=o,findMonster:n=>n==='ケイローン'?{}:null,planState:{target:'ケイローン'},mode:'plan',planView:'current',planReturnScrollY:0,planTreePages:new Map([['ケイローン',[{key:'ケイローン::0.0',name:'親'}]]]),planFoldedBranches:new Set(['fold'])};vm.createContext(c);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js/core/usability.js'),'utf8'),c);
c.savePlanView();c.mode='monster';c.planTreePages.clear();c.planFoldedBranches.clear();assert(c.restorePlanView());while(frames.length)frames.shift()();assert.equal(c.mode,'plan');assert.equal(c.scroll.top,321);assert.equal(c.planTreePages.get('ケイローン')[0].key,'ケイローン::0.0');assert(c.planFoldedBranches.has('fold'));
c.mode='skill';c.savePlanView();assert.equal(c.restorePlanView(),false);assert.equal(c.mode,'skill');
values.set('dqm4-plan-view-v1','{broken');assert.equal(c.restorePlanView(),false);
values.set('dqm4-plan-view-v1',JSON.stringify({target:'別の目標',resume:true}));assert.equal(c.restorePlanView(),false);
console.log('PASS resume restores target history/folds/scroll, respects last tab, ignores corrupt and mismatched view data');
