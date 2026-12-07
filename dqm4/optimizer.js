/* Transparent heuristic search. Scores are comparison points, never win probabilities. */
const DQM4Optimizer=(()=>{
  const ranks='GFEDCBASX';
  const themes={fire:'火',water:'水',wind:'風',earth:'地',explosion:'爆発',ice:'氷結',electric:'電撃',light:'光',dark:'闇',sleep:'ねむり',confusion:'こんらん',paralysis:'マヒ',stun:'休み',poison:'どく',blind:'幻惑',seal:'封じ',debuff:'弱体化',death:'即死',critical:'会心'};
  const statusKeys=new Set(['sleep','confusion','paralysis','stun','poison','blind','seal','debuff','death']);
  const aliases=s=>String(s||'').replace(/眠り/g,'ねむり').replace(/混乱/g,'こんらん').replace(/毒/g,'どく').replace(/ザキ/g,'即死').replace(/[１２３４]/g,c=>'１２３４'.indexOf(c)+1).replace(/[～~]/g,'〜');
  const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function validStats(m){return ['hp','mp','attack','defence','agility','wisdom'].every(k=>Number.isFinite(m.stats?.[k])&&m.stats[k]>0);}
  function activeTraits(m,size,level){return [...(m.traits?.S||[]),...(size==='L'?m.traits?.L||[]:[])].filter(t=>Number.isFinite(t.level)&&t.level<=level);}
  function actions(traits){let best=1;for(const t of traits){const n=aliases(t.name);const match=n.match(/([1-3])(?:〜([1-3]))?回行動/);if(match)best=Math.max(best,match[2]?(+match[1]+ +match[2])/2:+match[1]);}return best;}
  function skillFeatures(skills,abilities,traits){
    return skills.filter(s=>s.abilities?.length).map(s=>{
      const f={name:s.name,sourceUrl:s.sourceUrl,points:Math.max(...s.abilities.map(a=>a.points||0)),healing:0,revive:0,tank:0,support:0,attack:0,physical:0,magic:0,targets:{},stat:{},moves:[]};
      for(const a of s.abilities){
        const statMatch=aliases(a.name).match(/^(最大HP|最大MP|攻撃力|守備力|すばやかさ|すばやさ|かしこさ)\+(\d+)$/);
        if(statMatch)f.stat[statMatch[1]]=(f.stat[statMatch[1]]||0)+ +statMatch[2];
        const row=abilities[a.name]||traits[a.name];if(!row?.description)continue;
        const n=aliases(a.name),text=aliases(row.description),full=n+' '+text;f.moves.push(a.name);
        if(/(?:仲間|味方).*HP.*回復|回復.*(?:仲間|味方)|ベホマ|ベホイミ|ホイミ|ハッスルダンス/.test(full)&&!/(?:敵.*回復|自動HP回復|吸収)/.test(full))f.healing=Math.max(f.healing,/全体|全員|ベホマズン|ベホマラー/.test(full)?3:1);
        if(/ザオリク|ザオラル|生き返|復活させ/.test(full))f.revive=1;
        if(n==='みがわり'||/味方.*(?:身代わり|みがわり)/.test(text))f.tank=1;
        if(/バイキルト|スクルト|ピオリム|インテラ|ひかりのはどう|光のはどう/.test(full))f.support=1;
        if(/ダメージ|打撃|斬撃|呪文攻撃/.test(text)){f.attack=1;if(/斬撃|打撃|攻撃力/.test(text))f.physical=1;if(/呪文/.test(text))f.magic=1;}
        for(const [key,label]of Object.entries(themes)){
          let match=false;
          if(key==='critical')match=/まじん斬り|魔神斬り|会心/.test(full);
          else if(statusKeys.has(key)){
            const patterns={sleep:/ねむり|眠ら|眠り/,confusion:/こんらん/,paralysis:/マヒ|麻痺/,stun:/休み|動けなく|行動できなく|ひるませ/,poison:/どく/,blind:/幻惑|命中率.*下|まぶしい光|すなけむり/,seal:/封じ|封印|使えなく/,debuff:/攻撃力.*下|守備力.*下|すばやさ.*下|かしこさ.*下|弱体化/,death:/即死|死の効果/};
            match=patterns[key].test(full)&&/敵|相手/.test(text)&&!/耐性.*上|ガード/.test(n);
            if(/状態の敵|状態になっている敵/.test(text)&&!/状態にする|させる/.test(text))match=false;
          }
          else match=text.includes(label+'属性')&&/ダメージ|攻撃/.test(text);
          if(match)f.targets[key]=true;
        }
        
      }return f;
    }).filter(f=>f.moves.length||Object.keys(f.stat).length);
  }
  function chooseSkills(features,role,target,physical,resist){
    const score=f=>{
      let n=0;
      if(role==='heal')n=f.healing*18+f.revive*10+f.support*3;
      if(role==='tank')n=f.tank*65+f.support*8+f.healing*2;
      if(role==='attack')n=f.attack*12+(physical?f.physical:f.magic)*8+(f.targets[target]?45:0)+(String(target||'').startsWith('family-')&&f.familyDirect?25:0);
      if(role==='control')n=(f.targets[target]?55:0)+Object.keys(f.targets).filter(k=>statusKeys.has(k)).length*5+f.support*8;
      const keys=role==='heal'?['最大MP','かしこさ']:role==='tank'?['最大HP','守備力']:role==='control'?['すばやさ']:physical?['攻撃力']:['かしこさ','最大MP'];
      n+=keys.reduce((v,k)=>v+(f.stat[k]||0),0)*.025;return n;
    };
    const sorted=[...features].sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name,'ja'));
    const main=sorted.find(f=>role==='heal'?f.healing>0:role==='tank'?f.tank>0:role==='control'&&target&&statusKeys.has(target)?f.targets[target]:role==='attack'&&target&&(themes[target]||target.startsWith('family-'))?f.targets[target]:role==='attack'?f.attack>0:f.support>0);
    if(!main)return null;
    const selected=[main];
    // Add complementary verified passive bonuses; empty/unverified skill tables are never used.
    for(const f of sorted){if(selected.length>=3)break;if(selected.some(x=>x.name===f.name))continue;if(Object.keys(f.stat).some(k=>keysFor(role,physical).includes(k))||(!selected.some(x=>x.revive)&&role==='heal'&&f.revive))selected.push(f);}
    return selected;
  }
  function keysFor(role,physical){return role==='heal'?['最大MP','かしこさ']:role==='tank'?['最大HP','守備力']:role==='control'?['すばやさ']:physical?['攻撃力']:['かしこさ','最大MP'];}
  function prepare(input){
    const {monsters,skills,abilities={},traits={},config={}}=input;
    const level=+config.level||100,rankLimit=ranks.indexOf(config.maxRank||'X');
    const owned=new Set(config.owned||[]);
    const eligible=monsters.filter(m=>validStats(m)&&/^[GFEDCBASX]$/.test(m.rank)&&ranks.indexOf(m.rank)<=rankLimit&&(!config.ownedOnly||owned.has(m.name)));
    const distributions={};for(const key of ['hp','mp','attack','defence','agility','wisdom'])distributions[key]=monsters.filter(validStats).map(m=>m.stats[key]).sort((a,b)=>a-b);
    const percentile=(key,v)=>{const values=distributions[key];let l=0,r=values.length;while(l<r){const m=(l+r)>>1;if(values[m]<=v)l=m+1;else r=m;}return values.length?l/values.length:0;};
    const features=skillFeatures(skills,abilities,traits),candidates=[],buildCache=new Map();
    const family=String(config.target||'').startsWith('family-')?COUNTER_FAMILIES[config.target.slice(7)]:null;
    let familyProfile=null;
    if(family){
      const elements=Object.entries(themes).filter(([k])=>!statusKeys.has(k)&&k!=='critical');
      const rows=monsters.filter(m=>counterFamilyKey(m.family)===counterFamilyKey(family[0])).flatMap(m=>['S','L'].map(s=>m.resistances?.[s])).filter(v=>v&&elements.every(([,l])=>Number.isFinite(v[l])));
      const ordered=elements.map(([key,label])=>({key,label,mean:rows.length?rows.reduce((sum,v)=>sum+v[label],0)/rows.length:Infinity})).sort((a,b)=>a.mean-b.mean);
      const best=rows.length?ordered.slice(0,2).filter(x=>x.mean<100):[];
      familyProfile={count:rows.length,labels:best.map(x=>x.label)};
      const skillByName=new Map(skills.map(s=>[s.name,s]));
      for(const f of features){
        const direct=counterMoves(skillByName.get(f.name)||{},family);
        if(direct.length||best.some(x=>f.targets[x.key])){f.targets[config.target]=true;f.familyDirect=direct.length>0;}
      }
    }
    const target=family?config.target:themes[config.target]?config.target:null;
    const targetLabel=themes[target];
    for(const monster of eligible)for(const size of ['S','L']){
      const active=activeTraits(monster,size,level),names=active.map(t=>aliases(t.name)),has=re=>names.some(n=>re.test(n));
      const act=actions(active),cost=size==='L'?2:1;
      const p=Object.fromEntries(Object.keys(distributions).map(k=>[k,percentile(k,monster.stats[k])]));
      const values=monster.resistances?.[size];
      const known=values&&Object.keys(values).length>=19;
      const resistance=known?Object.values(values).reduce((s,v)=>s+clamp((v+75)/175,0,1),0)/19:0;
      const danger=config.danger&&known&&own(values,config.danger)?clamp((values[config.danger]+75)/175,0,1):resistance;
      const defenceTraits=has(/メタルボディ|くじけぬ心|ぼうえいほんのう|ラストスタンド/)?1:has(/まもりの霧|スカラ|マホカンタ|みかわし/)? .5:0;
      const healTraits=has(/回復のコツ|癒しの大力|癒やしの大力/)?1:has(/癒しの力|癒やしの力|セラピー/)? .5:0;
      let affinity=0,affinityNames=[];
      if(target&&!family){
        affinityNames=names.filter(n=>n.includes(targetLabel)&&/コツ|ブレイク|攻撃|会心/.test(n));
        affinity=(affinityNames.some(n=>n.includes('ブレイク'))? .6:0)+(affinityNames.some(n=>/コツ|攻撃|会心/.test(n))?.4:0);
        if(target==='critical')affinity=has(/超会心|会心率アップ超/)?1:has(/会心率アップ大/)? .7:has(/会心/)? .35:0;
      }
      const controlTraits=has(/ブレイク|おだてじょうず|いやがらせ|ラブリー|プレッシャー/)?1:has(/攻撃|ボディ/)? .4:0;
      const physical=p.attack>=p.wisdom;
      for(const role of ['attack','heal','tank','control']){
        const roleTarget=role==='attack'&&!statusKeys.has(target)||role==='control'&&statusKeys.has(target)?target:null;
        const natural=Object.keys(themes).filter(k=>role==='attack'?!statusKeys.has(k)&&k!=='critical':statusKeys.has(k)).find(k=>names.some(n=>n.includes(themes[k])&&/ブレイク|コツ/.test(n)));
        const skillTarget=roleTarget||((role==='attack'||role==='control')?natural:null);
        const buildKey=[role,skillTarget,physical].join(':');
        if(!buildCache.has(buildKey))buildCache.set(buildKey,chooseSkills(features,role,skillTarget,physical,values));
        const build=buildCache.get(buildKey);if(!build)continue;
        let stat,trait;
        if(role==='attack'){stat=35*Math.max(p.attack,p.wisdom)+10*p.agility+5*p.mp;trait=(has(physical?/バトルマニア|いきなりバイキルト|会心/:/いきなりインテ|やまびこ|魔力暴走/)?10:0);}
        if(role==='heal'){stat=25*p.wisdom+20*p.mp+5*p.hp;trait=20*healTraits;}
        if(role==='tank'){stat=25*p.hp+25*p.defence;trait=20*defenceTraits;}
        if(role==='control'){stat=30*p.agility+10*p.wisdom+10*p.hp;trait=12*controlTraits;}
        if(!target&&natural&&(role==='attack'||role==='control'))trait+=10;
        const familyAffinity=family&&role==='attack'?(build[0].familyDirect?1:build[0].targets[target]?.65:0):0;
        const breakdown={stats:stat,traits:trait,actions:clamp((act-1)*12,0,20),resistance:10*((resistance+danger)/2),theme:family?20*familyAffinity:roleTarget?20*affinity:0,skills:role==='heal'?Math.min(10,build[0].healing*2+build[0].revive*4):role==='tank'?10:5};
        const score=clamp(Object.values(breakdown).reduce((s,v)=>s+v,0));
        candidates.push({id:monster.name+':'+size+':'+role,name:monster.name,size,cost,role,score,breakdown,stats:monster.stats,traits:active,affinity:family?familyAffinity:roleTarget?affinity:0,affinityNames,actions:act,knownResistance:!!known,resistances:values,physical,skills:build.map(f=>({name:f.name,sourceUrl:f.sourceUrl,points:f.points,moves:f.moves})),sourceUrl:monster.sourceUrl,guard:danger});
      }
    }
    return {candidates,eligibleCount:eligible.length,excludedCount:monsters.length-eligible.length,target,config,familyProfile};
  }
  function evaluate(members,config){
    const specialist=members.reduce((s,m)=>s+m.score*m.cost,0)/members.reduce((s,m)=>s+m.cost,0);
    const attack=Math.max(0,...members.filter(m=>m.role==='attack').map(m=>m.score));
    const healing=Math.max(0,...members.filter(m=>m.role==='heal').map(m=>m.score));
    const protection=Math.max(0,...members.filter(m=>m.role==='tank').map(m=>m.score));
    const control=Math.max(0,...members.filter(m=>m.role==='control').map(m=>m.score));
    const guard=members.reduce((s,m)=>s+m.guard*m.cost,0)/members.reduce((s,m)=>s+m.cost,0)*100;
    const strategy=config.strategy==='all'?'stable':config.strategy;
    const weights=strategy==='power'?{specialist:.5,attack:.3,healing:.08,utility:.07,guard:.05}:strategy==='control'?{specialist:.45,attack:.1,healing:.1,utility:.3,guard:.05}:{specialist:.45,attack:.15,healing:.2,utility:.1,guard:.1};
    const parts={specialist:weights.specialist*specialist,attack:weights.attack*attack,healing:weights.healing*healing,utility:weights.utility*(strategy==='control'?control:Math.max(control,protection)),guard:weights.guard*guard};
    const penalty=(attack===0?15:0)+(healing===0?(strategy==='stable'?18:6):0)+(strategy==='control'&&control===0?18:0);
    return {score:clamp(Object.values(parts).reduce((a,b)=>a+b,0)-penalty),parts,penalty,coverage:{attack,healing,protection,control,guard},members};
  }
  function solve(input){
    const prepared=prepare(input),{candidates,config,target}=prepared;
    if(!candidates.length)return {...prepared,teams:[],examined:0};
    const poolMap=new Map();
    for(const size of ['S','L'])for(const role of ['attack','heal','tank','control']){
      const rows=candidates.filter(c=>c.size===size&&c.role===role).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id,'ja'));
      rows.slice(0,10).forEach(c=>poolMap.set(c.id,c));
      if(target)rows.filter(c=>c.affinity>0).slice(0,8).forEach(c=>poolMap.set(c.id,c));
    }
    const pool=[...poolMap.values()],formations=config.formation==='all'?['SSSS','LSS','LL']:[config.formation];
    let examined=0;const finished=new Map();
    for(const form of formations){
      const sizes={SSSS:['S','S','S','S'],LSS:['L','S','S'],LL:['L','L']}[form];if(!sizes)continue;
      let beam=[{members:[],score:0}];
      for(const size of sizes){
        const next=new Map();
        for(const partial of beam)for(const candidate of pool){
          if(candidate.size!==size||partial.members.some(m=>m.name===candidate.name))continue;
          const members=[...partial.members,candidate],key=members.map(m=>m.id).sort().join('|');
          if(next.has(key))continue;
          examined++;next.set(key,evaluate(members,config));
        }
        // Preserve role/target coverage as a secondary beam family so high raw stats cannot erase theme candidates.
        const sorted=[...next.values()].sort((a,b)=>b.score-a.score||a.members.map(m=>m.id).join().localeCompare(b.members.map(m=>m.id).join(),'ja'));
        beam=sorted.slice(0,100);
        if(target){const special=sorted.filter(t=>t.members.some(m=>m.affinity>0)).slice(0,40);const seen=new Set(beam.map(t=>t.members.map(m=>m.id).sort().join('|')));for(const t of special){const key=t.members.map(m=>m.id).sort().join('|');if(!seen.has(key)){beam.push(t);seen.add(key);}}}
      }
      for(const t of beam){
        if(t.members.length!==sizes.length||target&&!t.members.some(m=>m.affinity>0))continue;
        const key=t.members.map(m=>m.name+':'+m.size).sort().join('|');const prev=finished.get(key);
        if(!prev||t.score>prev.score)finished.set(key,{...t,formation:form});
      }
    }
    return {...prepared,poolCount:pool.length,examined,teams:[...finished.values()].sort((a,b)=>b.score-a.score).slice(0,3)};
  }
  return {solve,prepare,evaluate,activeTraits,actions,skillFeatures,themes,ranks};
})();
