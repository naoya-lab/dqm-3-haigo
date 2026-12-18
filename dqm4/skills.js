const POSTGAME_PROOFS={"超回復SP":{"boss":"ジャミ","floor":"1階","proof":"超回復の証","weak":"なし"},"衝撃ガードSP":{"boss":"ジャミ","floor":"1階","proof":"衝撃ガードの証","weak":"なし"},"けんごうSP":{"boss":"ゴンズ","floor":"4階","proof":"けんごうの証","weak":"氷結"},"爆風ガードSP":{"boss":"ゴンズ","floor":"4階","proof":"爆風ガードの証","weak":"氷結"},"闇の爆炎SP":{"boss":"ゲマ","floor":"7階","proof":"闇の爆炎の証","weak":"電撃・幻惑"},"流氷ガードSP":{"boss":"ゲマ","floor":"7階","proof":"流氷ガードの証","weak":"電撃・幻惑"},"聖なる吹雪SP":{"boss":"イブール","floor":"9階","proof":"聖なる吹雪の証","weak":"水・地"},"白黒ガードSP":{"boss":"イブール","floor":"9階","proof":"白黒ガードの証","weak":"水・地"},"グランドブレスSP":{"boss":"ミルドラース","floor":"13階","proof":"グランドブレスの証","weak":"水"},"溶岩ガードSP":{"boss":"ミルドラース","floor":"13階","proof":"溶岩ガードの証","weak":"水"},"グランスペルSP":{"boss":"エスターク","floor":"頂上","proof":"グランスペルの証","weak":"爆発"},"稲妻ガードSP":{"boss":"エスターク","floor":"頂上","proof":"稲妻ガードの証","weak":"爆発"}};
function allSkillNames(){
  const names=new Set();

  SKILL_DB.skills.forEach(skill=>{
    if(skill.name){
      names.add(skill.name);
    }

    (skill.recipes||[])
      .forEach(recipe=>{
        recipe.forEach(name=>{
          names.add(name);
        });
      });

    (skill.evolvesTo||[])
      .forEach(evo=>{
        if(evo.result){
          names.add(evo.result);
        }

        (evo.required||[])
          .forEach(req=>{
            if(req.skill){
              names.add(req.skill);
            }
          });
      });
  });

  return [...names];
}

function findSkill(name){
  return SKILL_DB.skills.find(
    skill=>skill.name===name
  );
}

function uniqueObjects(items){
  const seen=new Set();

  return items.filter(item=>{
    const key=JSON.stringify(item);

    if(seen.has(key)){
      return false;
    }

    seen.add(key);
    return true;
  });
}

function skillRecipesFor(name){
  const recipes=[];

  SKILL_DB.skills.forEach(skill=>{
    if(skill.name===name){
      (skill.recipes||[])
        .forEach(recipe=>{
          recipes.push({
            type:'\u7d44\u307f\u5408\u308f\u305b',
            parents:recipe,
            result:skill.name,
            note:skill.note||''
          });
        });
    }

    (skill.evolvesTo||[])
      .forEach(evo=>{
        if(evo.result!==name){
          return;
        }

        recipes.push({
          type:evo.type||'上位進化',
          sourceUrl:evo.sourceUrl||'',
          parents:(evo.required||[])
            .map(
              req=>
                `${req.skill} ${req.points}P`
            ),
          result:evo.result,
          note:evo.note||''
        });
      });
  });

  return uniqueObjects(recipes);
}

function skillUsesFor(name){
  const uses=[];

  SKILL_DB.skills.forEach(skill=>{
    (skill.recipes||[])
      .forEach(recipe=>{
        if(recipe.includes(name)){
          uses.push({
            type:'\u7d44\u307f\u5408\u308f\u305b',
            parents:recipe,
            result:skill.name,
            note:skill.note||''
          });
        }
      });

    (skill.evolvesTo||[])
      .forEach(evo=>{
        const required=evo.required||[];

        if(
          required.some(
            req=>req.skill===name
          )
        ){
          uses.push({
            type:evo.type||'上位進化',
          sourceUrl:evo.sourceUrl||'',
            parents:required.map(
              req=>
                `${req.skill} ${req.points}P`
            ),
            result:evo.result,
            note:evo.note||''
          });
        }
      });
  });

  return uniqueObjects(uses);
}

function skillRoute(route){
  const parents=(route.parents||[])
    .map(value=>{
      const match=String(value)
        .match(
          /^(.*?)(?:\s+(\d+)P)?$/
        );

      const skillName=
        match
          ? match[1]
          : value;

      const points=
        match&&match[2]
          ? ` ${match[2]}P`
          : '';

      return (
        skillButton(skillName)
        +
        `<strong>${esc(points)}</strong>`
      );
    })
    .join(' \uff0b ');

  return `
    <div class="route skillroute">
      <span class="rtype">
        ${esc(route.type||'\u9032\u5316')}
      </span>

      ${parents}

      <span class="arrow">\u2192</span>

      ${skillButton(route.result)}

      ${
        route.note
          ? `
            <div class="skillnote">
              ${esc(route.note)}
            </div>
          `
          : ''
      }
      ${route.sourceUrl?sourceLink(route.sourceUrl):''}
    </div>
  `;
}

function abilityTable(skill){
  const abilities=skill?.abilities||[];

  if(!abilities.length){
    return `
      <div class="small">
        \u7279\u6280\u30fb\u52b9\u679c\u30c7\u30fc\u30bf\u672a\u767b\u9332
      </div>
    `;
  }

  return `
    <div class="skilltable">
      ${
        abilities
          .slice()
          .sort(
            (a,b)=>
              Number(a.points||0)
              -
              Number(b.points||0)
          )
          .map(ability=>{
            const isTrait=ability.type==='trait'||!!traitDetail(ability.name);
            const bonus=ability.name.match(/^(最大HP|最大MP|攻撃力|守備力|すばやさ|かしこさ)\+(\d+)$/);
            const detail=ability.description?ability:isTrait
              ? traitDetail(ability.name)
              : (ABILITY_DETAILS[ability.name]||(bonus?{category:'能力上昇',description:bonus[1]+'が'+bonus[2]+'上がる。'}:null));

            return `
              <div class="skillability">
                <div class="skillability-main">
                  <span class="skillpoints">
                    ${esc(ability.points)}P
                  </span>

                  <span class="abilityname">
                    ${esc(ability.name)}
                  </span>

                  ${detail ? `
                    <span class="ability-class">
                      ${esc(detail.category)}
                    </span>

                    ${
                      !isTrait && detail.mp!==undefined
                        ? `<span class="ability-mp">MP ${esc(detail.mp)}</span>`
                        : ''
                    }
                  ` : ''}
                </div>

                ${detail?.description ? `
                  <div class="ability-description">
                    ${esc(detail.description)}
                  </div>
                ` : '<div class="ability-description">説明未確認</div>'}
              </div>
            `;
          })
          .join('')
      }
    </div>
  `;
}

function skillHolders(name){
  return DB.monsters
    .filter(monster=>
      (monster.talents||[])
        .some(talent=>talent.name===name)
    )
    .sort((a,b)=>
      Number(a.no||9999)-Number(b.no||9999)
    );
}

function skillDescription(skill){
  if(!skill){
    return '\u8a73\u7d30\u30c7\u30fc\u30bf\u304c\u672a\u767b\u9332\u306e\u30b9\u30ad\u30eb\u3067\u3059\u3002';
  }

  const abilities=skill.abilities||[];
  const active=abilities
    .filter(x=>x.type!=='trait'&&!traitDetail(x.name)&&!/^.+\+\d+$/.test(x.name))
    .map(x=>x.name)
    .filter(Boolean);
  const passive=abilities
    .filter(x=>x.type==='trait'||traitDetail(x.name)||/^.+\+\d+$/.test(x.name))
    .map(x=>x.name)
    .filter(Boolean);

  const parts=[];

  if(active.length){
    const names=active.slice(0,3).map(x=>`\u300c${x}\u300d`).join('\u30fb');
    parts.push(`${names}${active.length>3?'\u306a\u3069':''}\u306e\u7279\u6280\u30fb\u546a\u6587\u3092\u7fd2\u5f97\u3067\u304d\u308b\u3002`);
  }

  if(passive.length){
    const names=passive.slice(0,3).map(x=>`\u300c${x}\u300d`).join('\u30fb');
    parts.push(`${names}${passive.length>3?'\u306a\u3069':''}\u306e\u80fd\u529b\u4e0a\u6607\u30fb\u7279\u6027\u3082\u7fd2\u5f97\u3067\u304d\u308b\u3002`);
  }

  if(!parts.length){
    parts.push('\u7fd2\u5f97\u5185\u5bb9\u306e\u8a73\u7d30\u306f\u672a\u767b\u9332\u3067\u3059\u3002');
  }

  if(skill.category){
    parts.push(`\u5206\u985e\uff1a${skill.category}\u3002`);
  }

  return parts.join('');
}

function skillHolderHtml(monster){
  return `
    <div class="skill-holder-row">
      ${monsterButton(monster.name)}
      ${monster.rank?`<span class="mini-badge">${esc(monster.rank)}\u30e9\u30f3\u30af</span>`:''}
      ${monster.family?`<span class="mini-badge">${esc(monster.family)}</span>`:''}
    </div>
  `;
}

window.toggleSkillHolders=function(id,button){
  const body=document.getElementById(id);
  if(!body) return;
  const willOpen=body.hidden;
  body.hidden=!willOpen;
  button.textContent=(willOpen?'\u25bc':'\u25b6')+button.dataset.label;
  button.setAttribute('aria-expanded',willOpen?'true':'false');
};
function skillCard(name){
  const skill=findSkill(name);
  const recipes=skillRecipesFor(name);
  const uses=skillUsesFor(name);
  const holders=skillHolders(name);
  const holderId='skill-holders-'+encodeURIComponent(name).replace(/%/g,'');
  const holderLabel=` \u3053\u306e\u30b9\u30ad\u30eb\u3092\u6301\u3064\u30e2\u30f3\u30b9\u30bf\u30fc\uff08${holders.length}\u4f53\uff09`;

  return `
    <section class="card">
      <div class="skillname">
        ${esc(name)}
      </div>

      <div class="meta">
        ${
          skill?.maxPoints
            ? `
              <span class="badge">
                \u6700\u5927 ${esc(skill.maxPoints)}P
              </span>
            `
            : ''
        }
        ${
          skill?.category
            ? `<span class="badge">${esc(skill.category)}</span>`
            : ''
        }
      </div>

      <div class="skill-description">
        ${esc(skillDescription(skill))}
      </div>

      <p class="small">${skill?.contentCheckedAt?'習得表確認：'+esc(skill.contentCheckedAt):'習得表の個別確認は未完了'} ${skill?.sourceUrl?sourceLink(skill.sourceUrl):''}</p>
      ${skill?.contentChange?`<p class="skill-update-badge">${skill.contentChange==='added'?'習得内容を追加':'習得表を更新'} ${esc(skill.contentUpdatedAt||'')}</p>`:''}
      <details class="skill-card-details" ${typeof q!=='undefined'&&norm(q.value)===norm(name)?'open':''}><summary>覚える特技・必要SP・入手方法を開く</summary>
      <div class="skill-holder-section">
        <button
          class="skill-holder-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="${holderId}"
          data-label="${esc(holderLabel)}"
          onclick="toggleSkillHolders('${holderId}',this)"
        >
          \u25b6${esc(holderLabel)}
        </button>

        <div
          id="${holderId}"
          class="skill-holder-list"
          hidden
        >
          ${
            holders.length
              ? holders.map(skillHolderHtml).join('')
              : `
                <div class="small">
                  \u73fe\u5728\u306e\u56f3\u9451\u30c7\u30fc\u30bf\u3067\u306f\u6240\u6301\u30e2\u30f3\u30b9\u30bf\u30fc\u306f\u672a\u767b\u9332\u3067\u3059\u3002
                </div>
              `
          }
        </div>
      </div>

      ${skill?.dataStatus==='evolutionConditionsOnly'?'<p class="small">進化条件を先行登録しています。習得特技・効果の詳細は確認待ちです。</p>':''}
      <h2>覚える特技・効果</h2><div class="small">技・効果は必要SPで習得します。特性の習得Lvはモンスター詳細に表示します。</div>
      ${abilityTable(skill)}
      ${POSTGAME_PROOFS[name]?`<h2>証での入手方法</h2><div class="route"><strong>${esc(POSTGAME_PROOFS[name].proof)}</strong><p>クリア後・愁嘆の魔巣 ${esc(POSTGAME_PROOFS[name].floor)} ${esc(POSTGAME_PROOFS[name].boss)} の報酬候補。弱点：${esc(POSTGAME_PROOFS[name].weak)}。別マップ移動で再戦可能。</p>${sourceLink("https://gamewith.jp/monsters4/591734")}</div>`:""}

      <h2>このスキルの作り方・進化条件</h2>
      ${
        recipes.length
          ? recipes.map(skillRoute).join('')
          : `
            <div class="small">
              配合での進化条件は未登録です。
            </div>
          `
      }

      <h2>このスキルから作れる上位スキル</h2>
      ${
        uses.length
          ? uses.map(skillRoute).join('')
          : `
            <div class="small">
              上位進化の登録はありません。
            </div>
          `
      }
      </details>
    </section>
  `;
}

function skillSearchNorm(value){
  let text=norm(value);
  for(const [from,to]of Object.entries({'回復':'かいふく','攻撃':'こうげき','守備':'しゅび','全体':'ぜんたい','蘇生':'そせい','復活':'ふっかつ','電撃':'でんげき','氷結':'ひょうけつ','爆発':'ばくはつ','火':'ひ','水':'みず','風':'かぜ','地':'ち','光':'ひかり','闇':'やみ','眠り':'ねむり','混乱':'こんらん','毒':'どく','封じ':'ふうじ','無効':'むこう','心':'こころ','極意':'ごくい'}))text=text.replaceAll(from,to);
  return text;
}
let skillSearchIndex=null,skillSearchDB=null,skillSearchMonsters=null,skillSearchDetails=null;
function buildSkillSearchIndex(){
  if(skillSearchIndex&&skillSearchDB===SKILL_DB&&skillSearchMonsters===DB&&skillSearchDetails===ABILITY_DETAILS)return skillSearchIndex;
  skillSearchDB=SKILL_DB;skillSearchMonsters=DB;skillSearchDetails=ABILITY_DETAILS;
  skillSearchIndex=allSkillNames().map(name=>{
    const skill=findSkill(name),abilities=skill?.abilities||[];
    const effects=abilities.map(a=>[a.name,a.category||'',a.description||traitDetail(a.name)?.description||ABILITY_DETAILS[a.name]?.description||''].join(' ')).join(' ');
    const scopes={name:skillSearchNorm(name+' '+(skill?.reading||'')),ability:skillSearchNorm(abilities.map(a=>a.name).join(' ')),effect:skillSearchNorm(effects),holder:skillSearchNorm(skillHolders(name).map(m=>m.name+' '+(m.reading||'')).join(' ')),route:skillSearchNorm(skillRecipesFor(name).concat(skillUsesFor(name)).map(r=>r.parents.join(' ')+' '+r.result).join(' '))};
    const raw=abilities.map(a=>a.name+' '+(a.description||traitDetail(a.name)?.description||ABILITY_DETAILS[a.name]?.description||'')).join(' ');
    const tags=[];
    for(const attribute of ['火','水','風','地','爆発','氷結','電撃','光','闇'])if(raw.includes(attribute+'属性'))tags.push(attribute);
    if(/ホイミ|ベホ|仲間.*HP.*回復|味方.*回復/.test(raw))tags.push('回復');
    if(/ザオ|復活させ|生き返/.test(raw))tags.push('蘇生');
    if(/バイキルト|スクルト|ピオリム|スカラ|インテラ|みがわり/.test(raw))tags.push('補助');
    if(/眠り|ねむり|混乱|こんらん|マヒ|毒|どく|動けなく|封じ|幻惑/.test(raw))tags.push('状態異常');
    if(/ガード|耐性/.test(raw+' '+name))tags.push('耐性');
    if(/(?:攻撃力|守備力|最大HP|最大MP|すばやさ|かしこさ)\+/.test(raw))tags.push('能力アップ');
    if((skill?.searchCategories||[]).includes('t6')||/SP$/.test(name))tags.push('SP');
    return {name,skill,scopes,all:Object.values(scopes).join(' '),tags:[...new Set(tags)]};
  });return skillSearchIndex;
}
function searchSkillRecords(query,scope='all',tag='all',updatedOnly=false){
  const terms=String(query||'').trim().split(/[\s　]+/).map(skillSearchNorm).filter(Boolean);
  return buildSkillSearchIndex().filter(row=>terms.every(term=>(scope==='all'?row.all:row.scopes[scope]||'').includes(term))&&(tag==='all'||row.tags.includes(tag))&&(!updatedOnly||!!row.skill?.contentChange)).map(row=>{
    const queryNorm=skillSearchNorm(query);const nameNorm=skillSearchNorm(row.name);
    const score=!queryNorm?5:nameNorm===queryNorm?0:row.scopes.name.startsWith(queryNorm)?1:row.scopes.ability.includes(queryNorm)?2:row.scopes.name.includes(queryNorm)?3:4;
    return {...row,score};
  }).sort((a,b)=>a.score-b.score||a.name.localeCompare(b.name,'ja'));
}
function renderSkills(resetPage=true){
  if(resetPage)resultPage=0;
  const get=id=>document.getElementById(id);
  const scope=get('skillSearchScope')?.value||'all',tag=get('skillSearchTag')?.value||'all',updated=get('skillUpdatedOnly')?.checked||false;
  const found=searchSkillRecords(q.value,scope,tag,updated);
  statusEl.textContent=`スキル検索：${found.length}件 / 全${allSkillNames().length}件`;
  const summary=SKILL_DB.contentsSummary;
  const info=`<p class="small">習得表の確認日：${esc(SKILL_DB.contentsCheckedAt||SKILL_DB.checkedAt||'未確認')}${summary?' · 個別確認 '+summary.verified+'件':''}。複数語は空白で区切って絞り込めます。</p>`;
  results.innerHTML=(found.length?renderResultPage(found,row=>`<div class="skill-search-result"><p class="skill-search-tags">${row.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join(' ')}</p>${skillCard(row.name)}</div>`,info):info+'<div class="empty">該当するスキルがありません。キーワードを減らすか、検索対象・分類の条件を戻してください。</div>');
}
window.setSkillQuickSearch=function(value){q.value=value;skillSearchValue=value;renderSkills();};
window.resetSkillSearch=function(){q.value='';skillSearchValue='';document.getElementById('skillSearchScope').value='all';document.getElementById('skillSearchTag').value='all';document.getElementById('skillUpdatedOnly').checked=false;renderSkills();};
