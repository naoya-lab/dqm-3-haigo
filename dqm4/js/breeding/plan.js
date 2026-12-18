function nodeKey(target,path){
  return target+'::'+path;
}

const PLAN_RANK_ORDER={
  G:0,
  F:1,
  E:2,
  D:3,
  C:4,
  B:5,
  A:6,
  S:7,
  X:8
};

function shouldStopAtMinRank(monster){
  if(!planState.minRankEnabled) return false;

  const monsterRank=
    PLAN_RANK_ORDER[
      String(monster?.rank||'').toUpperCase()
    ];

  const minimumRank=
    PLAN_RANK_ORDER[
      String(planState.minRank||'D').toUpperCase()
    ];

  if(monsterRank===undefined || minimumRank===undefined){
    return false;
  }

  return monsterRank<=minimumRank;
}

function buildPlanNode(
  name,
  path='0',
  stack=[],
  maxDepth=Infinity
){
  const monster=findMonster(name);

  const key=nodeKey(
    planState.target,
    path
  );

  if(!monster){
    return {
      name,
      key,
      monster:null,
      generic:true,
      children:[]
    };
  }

  if(stack.includes(name)){
    return {
      name,
      key,
      monster,
      cycle:true,
      children:[]
    };
  }

  if(shouldStopAtMinRank(monster)){
    return {
      name,
      key,
      monster,
      minRankStop:true,
      children:[]
    };
  }

  if(stack.length>=maxDepth)return {name,key,monster,children:[]};

  const recipes=monster.recipes||[];

  if(!recipes.length){
    return {
      name,
      key,
      monster,
      children:[]
    };
  }

  let routeIndex=
    Number(
      planState.routes[key]
      ??0
    );

  if(!Number.isInteger(routeIndex)||routeIndex<0||routeIndex>=recipes.length){
    routeIndex=0;
  }

  const recipe=recipes[routeIndex];

  const children=(recipe.parents||[])
    .map(
      (parent,index)=>
        buildPlanNode(
          parent,
          `${path}.${index}`,
          [...stack,name],
          maxDepth
        )
    );

  // G is the lowest rank. For G conditions, unspecified family parents can
  // be planned as G without requiring manual input; explicit choices still win.
  if(/(?:どちらか|いずれか)がGランク(?:以上)?$/.test(recipeRankCondition(recipe))){
    children.forEach(child=>{if(child.generic&&child.name.endsWith('系'))child.defaultMaterialRank='G';});
  }

  return {
    name,
    key,
    monster,
    recipes,
    routeIndex,
    recipe,
    children
  };
}

function shortLocation(monster){
  const locations=
    monster?.locations||[];

  return locations.length
    ? locations[0].name
    : '';
}

function shortEgg(monster){
  const eggs=
    monster?.eggs||[];

  if(!eggs.length){
    return '';
  }

  const egg=eggs[0];

  return (
    `${egg.name}\u306e\u5375`
    +
    (
      egg.postGameOnly
        ? '\uff08\u30af\u30ea\u30a2\u5f8c\uff09'
        : ''
    )
  );
}

// View-only folding: never changes checked, routes, saved plans or material counts.
const planFoldedBranches=new Set();
function planFoldKey(node){return JSON.stringify([node.key,node.name,node.routeIndex??0]);}
// Fold only this DOM subtree; do not rebuild the plan or recalculate materials.
window.togglePlanBranch=function(button){
  const branch=button.closest('.plan-branch');
  const children=branch?.querySelector(':scope > .plan-children');
  if(!children)return;
  const key=button.dataset.foldKey,folded=!children.hidden;
  if(folded)planFoldedBranches.add(key);else planFoldedBranches.delete(key);
  children.hidden=folded;
  button.textContent=folded?'🔽':'🔼';
  button.setAttribute('aria-expanded',String(!folded));
  button.setAttribute('aria-label',button.dataset.foldName+'の配合枝を'+(folded?'展開':'収納'));
};
// Navigation is display-only. Stable node keys continue to identify checks/routes.
const planTreePages=new Map();
function planTreePage(root){
  const history=planTreePages.get(planState.target)||[];
  let node=root;const valid=[];
  for(const entry of history){
    const find=n=>n.key===entry.key&&n.name===entry.name?n:(planState.checked[n.key]?null:n.children.map(find).find(Boolean));
    const next=find(node);
    if(!next||next===node)break;
    valid.push(entry);node=next;
  }
  planTreePages.set(planState.target,valid);
  return {node,history:valid};
}
window.openPlanTreePage=function(key,name){
  const history=planTreePages.get(planState.target)||[];
  history.push({key,name});planTreePages.set(planState.target,history);
  renderPlan();document.querySelector('.plan-tree-navigation')?.scrollIntoView({block:'start'});
};
window.backPlanTreePage=function(first=false){
  const history=planTreePages.get(planState.target)||[];
  if(first)history.length=0;else history.pop();
  planTreePages.set(planState.target,history);renderPlan();
  document.querySelector('.plan-tree-navigation')?.scrollIntoView({block:'start'});
};
function planTreeNavigationHtml(page){
  return `<nav class="plan-tree-navigation" aria-label="配合ツリーのページ"><button type="button" onclick="backPlanTreePage()" ${page.history.length?'':'disabled'}>前の層へ</button><button type="button" onclick="backPlanTreePage(true)" ${page.history.length?'':'disabled'}>最初に戻る</button><p>表示中：${esc(page.node.name)} ／ ${page.history.length+1}枚目</p><p class="small">1枚に3世代ずつ表示します。続きを見たい枝の「次の層へ」を押してください。</p>${page.history.length?`<p class="small">経路：${[planState.target,...page.history.map(x=>x.name)].map(esc).join(' → ')}</p>`:''}</nav>`;
}
function planNodeHtml(node,depth=0,maxDepth=Infinity){
  const folded=planFoldedBranches.has(planFoldKey(node));
  const manualChecked=
    Boolean(
      planState.checked[
        node.key
      ]
    );

  const autoChecked=
    Boolean(
      node.monster
      &&shouldStopAtMinRank(node.monster)
    );

  const checked=
    manualChecked
    ||autoChecked;

  const indent=depth;

  const routeSelect=
    (
      node.recipes
      &&
      node.recipes.length>1
    )
      ? `
        <select
          class="route-select"
          onchange='changePlanRoute(
            ${JSON.stringify(node.key)},
            this.value
          )'
        >
          ${
            node.recipes
              .map(
                (recipe,index)=>`
                  <option
                    value="${index}"
                    ${
                      index===node.routeIndex
                        ? 'selected'
                        : ''
                    }
                  >
                    ${esc(
                      (recipe.parents||[])
                        .join(' \uff0b ')+(recipeRankCondition(recipe)?' / '+recipeRankCondition(recipe):'')
                    )}
                  </option>
                `
              )
              .join('')
          }
        </select>
      `
      : '';

  const location=
    shortLocation(node.monster);

  const egg=
    shortEgg(node.monster);

  return `
    <div class="plan-branch">
    <div
      class="plan-node ${autoChecked?'is-auto-checked':manualChecked?'is-manual-checked':''}"
      style="--depth:${indent}"
    >
      <div class="plan-node-head">
        ${!checked&&node.children.length?'<button type="button" class="plan-fold-toggle" data-fold-key="'+esc(planFoldKey(node))+'" data-fold-name="'+esc(node.name)+'" aria-expanded="'+String(!folded)+'" aria-label="'+esc(node.name)+'の配合枝を'+(folded?'展開':'収納')+'" onclick="togglePlanBranch(this)">'+(folded?'🔽':'🔼')+'</button>':''}
        <input
          type="checkbox"
          class="plan-check"
          aria-label="${esc(node.name)}：${autoChecked?'最低ランク自動チェック':'作成済みチェック（素材から除外）'}"
          ${checked?'checked':''}
          ${autoChecked?'disabled':''}
          ${autoChecked?'title="最低ランク以下のため自動チェック"':''}
          onchange='togglePlanCheck(
            ${JSON.stringify(node.key)},
            ${JSON.stringify(node.name)},
            this.checked
          )'
        >

        <div class="plan-name-stack">
        <button
          class="plan-name"
          onclick='openMonsterDetails(
            ${JSON.stringify(node.name)}
          )'
          ${!node.monster?'disabled':''}
        >
          ${esc(node.name)}
        </button>
        ${acquiredMonsters.has(node.name) ? '<span class="mini-badge acquired-badge">✓ 入手済み</span>' : ''}
        </div>

        ${
          node.monster?.rank
            ? `
              <span class="mini-badge">
                ${esc(node.monster.rank)}
              </span>
            `
            : ''
        }

        ${planFamilyBadgeHtml(node)}
        ${node.generic&&node.name.endsWith('系')?materialRankReadOnlyHtml(node):''}
        ${manualChecked && !autoChecked ? '<span class="mini-badge manual-check-badge">✓ 作成済み</span>' : ''}
        ${autoChecked ? `
          <span class="mini-badge auto-rank-badge">
            最低ランク自動
          </span>
        ` : ''}
      </div>

      ${
        location
          ? `
            <div class="plan-location">
              \ud83d\udccd ${esc(location)}
            </div>
          `
          : ''
      }

      ${
        egg
          ? `
            <div class="plan-egg">
              \ud83e\udd5a ${esc(egg)}
            </div>
          `
          : ''
      }


      ${routeSelect}
      ${node.recipe?recipeRankConditionHtml(node.recipe):''}
      ${node.recipe?.note?`<div class="plan-location">条件：${esc(node.recipe.note)}</div>`:''}

      ${
        node.cycle
          ? `
            <div class="small">
              \u5faa\u74b0\u3059\u308b\u914d\u5408\u306e\u305f\u3081\u5c55\u958b\u505c\u6b62
            </div>
          `
          : ''
      }
    </div>

    ${
      (
        !checked
        &&
        node.children.length
      )
        ? depth>=maxDepth ? `<div class="plan-children" ${folded?'hidden':''}><button type="button" class="plan-next-layer" onclick='openPlanTreePage(${JSON.stringify(node.key)},${JSON.stringify(node.name)})'>${esc(node.name)}の次の層へ →</button></div>` : '<div class="plan-children"'+(folded?' hidden':'')+'>'+node.children
            .map(
              child=>
                planNodeHtml(
                  child,
                  depth+1,
                  maxDepth
                )
            )
            .join('')+'</div>'
        : ''
    }
    </div>
  `;
}

function collectPlanStats(node,stats){
  stats.total++;

  if(
    planState.checked[node.key]
    ||(
      node.monster
      &&shouldStopAtMinRank(node.monster)
    )
  ){
    stats.checked++;
    return;
  }

  if(!node.children.length){
    stats.leaves[node.name]=
      (
        stats.leaves[node.name]
        ||0
      )
      +1;

    return;
  }

  node.children.forEach(
    child=>
      collectPlanStats(
        child,
        stats
      )
  );
}

function remainingHtml(stats,rankSummary=null){
  const items=
    Object.entries(stats.leaves)
      .sort(
        (a,b)=>
          b[1]-a[1]
          ||
          a[0].localeCompare(
            b[0],
            'ja'
          )
      );

  if(!items.length){
    return `
      <div class="plan-complete">
        \ud83c\udf89 \u5fc5\u8981\u7d20\u6750\u306f\u3059\u3079\u3066\u6e96\u5099\u6e08\u307f\u3067\u3059
      </div>
    `;
  }

  return (rankSummary?materialRanksHtml(rankSummary):'')+items.map(
    ([name,count])=>{
      const monster=
        findMonster(name);

      const locations=
        monster?.locations||[];

      const eggs=
        monster?.eggs||[];

      return `
        <div class="material-row">
          <div>
            ${materialDetailButton(name)}

            <span class="material-count">
              \u00d7${count}
            </span>
          </div>

          ${
            locations.length
              ? `
                <div class="material-location">
                  \ud83d\udccd
                  ${esc(
                    locations
                      .slice(0,2)
                      .map(x=>x.name)
                      .join(' / ')
                  )}
                </div>
              `
              : ''
          }

          ${
            eggs.length
              ? `
                <div class="material-egg">
                  \ud83e\udd5a
                  ${esc(
                    eggs
                      .map(
                        egg=>
                          `${egg.name}\u306e\u5375${
                            egg.postGameOnly
                              ? '\uff08\u30af\u30ea\u30a2\u5f8c\uff09'
                              : ''
                          }`
                      )
                      .join(' / ')
                  )}
                </div>
              `
              : ''
          }
        </div>
      `;
    }
  ).join('');
}

function createMaterialRankSummary(){return {fixed:{},groups:{},unknown:0,generic:0,plus:{}};}
function materialNodePrepared(node){
  return Boolean(planState.checked[node.key]||(node.monster&&shouldStopAtMinRank(node.monster)));
}
function collectMaterialRanks(node,summary){
  if(materialNodePrepared(node))return;
  if(node.recipe?.plusAfterMin){
    summary.plus||={};
    const key=JSON.stringify([node.name,node.recipe.parents,node.recipe.plusAfterMin]);
    const item=summary.plus[key]||(summary.plus[key]={name:node.name,parents:node.recipe.parents,minimum:node.recipe.plusAfterMin,count:0});
    item.count++;
  }
  if(!node.children.length){
    const rank=String(node.monster?.rank||'');
    if(Object.hasOwn(PLAN_RANK_ORDER,rank))summary.fixed[rank]=(summary.fixed[rank]||0)+1;
    else if(node.generic&&node.name.endsWith('系'))summary.generic++;
    else summary.unknown++;
    return;
  }
  const parents=node.recipe?.parents||[];
  if(!node.recipe?.plusAfterMin&&parents.length===2&&parents.every(name=>name.endsWith('系'))){
    const pending=node.children.filter(child=>!materialNodePrepared(child)).map(child=>child.name).sort();
    if(pending.length){
      const condition=recipeRankCondition(node.recipe);
      const match=condition.match(/(?:どちらか|いずれか)が([XSABCDEFG])ランク(以上|以下)?$/);
      const selected=node.children.map(child=>planState.materialRanks?.[child.key]||child.defaultMaterialRank||'');
      const meets=rank=>match&&rank&&(match[2]==='以上'?PLAN_RANK_ORDER[rank]>=PLAN_RANK_ORDER[match[1]]:match[2]==='以下'?PLAN_RANK_ORDER[rank]<=PLAN_RANK_ORDER[match[1]]:rank===match[1]);
      const satisfied=selected.some(meets);
      const item={satisfied,parents:[...parents].sort(),pending,condition,rank:match?.[1]||'',qualifier:match?.[2]||'',count:0};
      const key=JSON.stringify([item.parents,pending,condition,item.satisfied]);
      if(!summary.groups[key])summary.groups[key]=item;
      summary.groups[key].count++;
    }
  }
  node.children.forEach(child=>collectMaterialRanks(child,summary));
}
function materialRanksHtml(summary){
  const fixed=Object.entries(summary.fixed).sort((a,b)=>PLAN_RANK_ORDER[b[0]]-PLAN_RANK_ORDER[a[0]]);
  const groups=Object.values(summary.groups).sort((a,b)=>(PLAN_RANK_ORDER[b.rank]??-1)-(PLAN_RANK_ORDER[a.rank]??-1)||a.condition.localeCompare(b.condition,'ja'));
  const plus=Object.values(summary.plus||{});
  if(!fixed.length&&!groups.length&&!summary.unknown&&!summary.generic&&!plus.length)return '';
  const conditional={};
  for(const group of groups){
    if(!group.rank||group.satisfied)continue;
    const key=group.rank+group.qualifier;
    const value=conditional[key]||(conditional[key]={rank:group.rank,qualifier:group.qualifier,min:0,max:0});
    if(group.pending.length===2)value.min+=group.count;
    value.max+=group.count;
  }
  return `<section class="card material-rank-summary"><h2>ランク別の必要素材</h2>
    ${fixed.length?`<h3>モンスターが決まっている素材</h3><div class="material-rank-badges">${fixed.map(([rank,count])=>`<span class="badge">${esc(rank)}ランク ×${count}体</span>`).join('')}</div>`:''}
    ${groups.length?`<h3>系統から選ぶ素材のランク条件</h3><div class="material-rank-badges">${Object.values(conditional).map(item=>`<span class="badge">${esc(item.rank)}ランク${esc(item.qualifier)}：${item.min===item.max?'最低'+item.min+'体':item.min+'〜'+item.max+'体（準備済み側による）'}</span>`).join('')}</div>
      <p class="small">系統素材${summary.generic}体の内訳です。素材総数に追加する数ではありません。</p>`:''}
    ${plus.length?`<h3>＋値条件がある配合</h3><p class="small">各配合で生まれる子の＋値を確認してください。以下は素材総数に追加する数ではありません。</p>${plus.map(item=>`<div class="material-rank-group recipe-plus-condition"><strong>${esc(item.name)}：配合後＋${item.minimum}以上 ×${item.count}回</strong><div>${item.parents.map(esc).join(' ＋ ')}</div></div>`).join('')}`:''}
    ${summary.unknown?`<p class="small">ランク未確認の固有素材：${summary.unknown}体</p>`:''}
    ${summary.generic&&!groups.length&&!plus.length?`<p class="small">系統素材${summary.generic}体のランク条件は未確認です。</p>`:''}
  </section>`;
}

function collectSavedPlanMaterials(rankSummary=null){
  const totals={};
  const originalState=planState;

  const aggregateMinRankEnabled=
    Boolean(originalState.minRankEnabled);

  const aggregateMinRank=
    originalState.minRank||'D';

  try{
    for(const saved of savedPlans){
      planState={
        target:saved.target||'',
        checked:clonePlanState(saved.checked||{}),
        materialRanks:clonePlanState(saved.materialRanks||{}),
        routes:clonePlanState(saved.routes||{}),
        minRankEnabled:aggregateMinRankEnabled,
        minRank:aggregateMinRank
      };

      const root=buildPlanNode(planState.target);
      const stats={
        total:0,
        checked:0,
        leaves:{}
      };

      collectPlanStats(root,stats);
      if(rankSummary)collectMaterialRanks(root,rankSummary);

      for(const [name,count] of Object.entries(stats.leaves)){
        totals[name]=(totals[name]||0)+count;
      }
    }
  }
  finally{
    planState=originalState;
  }

  return totals;
}

function materialAggregateRows(items){
  if(!items.length){
    return `
      <div class="small">
        該当する素材はありません。
      </div>
    `;
  }

  return items.map(([name,count])=>{
    const monster=findMonster(name);
    const locations=monster?.locations||[];
    const eggs=monster?.eggs||[];

    return `
      <div class="material-row material-total-row">
        <div class="material-total-head">
          ${materialDetailButton(name)}
          <span class="material-count">×${count}</span>
        </div>

        ${locations.length ? `
          <div class="material-location">
            📍 ${esc(
              locations
                .slice(0,3)
                .map(x=>x.name)
                .join(' / ')
            )}
          </div>
        ` : ''}

        ${eggs.length ? `
          <div class="material-egg">
            🥚 ${esc(
              eggs
                .map(egg=>
                  `${egg.name}の卵${egg.postGameOnly?'（クリア後）':''}`
                )
                .join(' / ')
            )}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function isSpecialSynthesisOnly(monster){
  const recipes=monster?.recipes||[];
  if(!recipes.length) return false;

  return recipes.every(recipe=>{
    if(recipe.type==='4体配合'){
      return true;
    }

    const parents=recipe.parents||[];
    if(!parents.length) return false;

    return parents.every(parent=>
      Boolean(findMonster(parent))
    );
  });
}

function isOtherAcquisitionMaterial(monster){return Boolean(monster&&(monster.eggs||[]).length)||monster?.acquisitionStatus==='specialOnly';}

function renderSavedMaterialTotals(){
  updatePlanSavedTabLabel();

  if(!savedPlans.length){
    statusEl.textContent='保存ルートがありません';
    results.innerHTML=`
      <div class="empty">
        まず「作成中」で配合ルートを作り、
        保存ルートに登録してください。
      </div>
    `;
    return;
  }

  const rankSummary=createMaterialRankSummary();
  const totals=collectSavedPlanMaterials(rankSummary);
  const entries=Object.entries(totals)
    .sort(
      (a,b)=>
        b[1]-a[1]
        ||a[0].localeCompare(b[0],'ja')
    );

  const catchable=[];
  const other=[];
  const unknown=[];

  for(const item of entries){
    const monster=findMonster(item[0]);

    if((monster?.locations||[]).length){
      catchable.push(item);
    }else if(isOtherAcquisitionMaterial(monster)){
      other.push(item);
    }
    else{
      unknown.push(item);
    }
  }

  const totalCount=entries.reduce(
    (sum,[,count])=>sum+count,
    0
  );

  const catchCount=catchable.reduce(
    (sum,[,count])=>sum+count,
    0
  );

  statusEl.textContent=
    `保存${savedPlans.length}体分 / 必要素材 合計${totalCount}体`;

  results.innerHTML=`
    <section class="card material-total-summary">
      <div class="skillname">
        保存ルートの素材合計
      </div>

      <div class="material-total-stats">
        <span class="badge">
          保存ルート ${savedPlans.length}/${MAX_SAVED_PLANS}
        </span>
        <span class="badge">
          捕まえる数 ${catchCount}体
        </span>
        <span class="badge">
          素材総数 ${totalCount}体
        </span>
        <span class="badge">
          種類 ${entries.length}種
        </span>
      </div>

      <div class="small">
        各保存ルートの選択中の配合経路を合算しています。
        作成済みチェックが付いた枝は合計から除外します。
        ${planState.minRankEnabled
          ? '現在の最低'+esc(planState.minRank||'D')+'ランク設定を16体すべてに適用しています。'
          : '最低ランク指定はOFFです。'}
      </div>
    </section>

    ${materialRanksHtml(rankSummary)}
    ${savedMaterialChecklistHtml()}
    <section class="card">
      <h2 class="plan-title">
        📍 捕まえるモンスター
      </h2>
      ${materialAggregateRows(catchable)}
    </section>

    ${unknown.length?`<section class="card"><h2>入手方法・系統条件の確認待ち</h2>${materialAggregateRows(unknown)}</section>`:''}
    ${other.length ? `
      <section class="card">
        <h2 class="plan-title">
          🥚 その他の素材
        </h2>
        <div class="small material-total-note">
          卵で入手するモンスター、または特殊配合でのみ入手できるモンスターです。
        </div>
        ${materialAggregateRows(other)}
      </section>
    ` : ''}
  `;
}

function renderSavedPlans(){
  updatePlanSavedTabLabel();

  statusEl.textContent=
    `保存ルート：${savedPlans.length}/${MAX_SAVED_PLANS}体`;

  if(!savedPlans.length){
    results.innerHTML=`
      <div class="empty">
        保存した配合計画はありません。<br>
        「作成中」で配合ルートを作り、
        「この経路を保存」を押してください。
      </div>
    `;
    return;
  }

  results.innerHTML=`
    <section class="card saved-plan-list">
      <div class="saved-plan-note">
        最大${MAX_SAVED_PLANS}体まで保存できます。
        配合ルートと作成済みチェック状態も一緒に保存します。
      </div>

      ${savedPlans.map((saved,index)=>{
        const monster=findMonster(saved.target);
        const checkedCount=
          Object.values(saved.checked||{})
            .filter(Boolean)
            .length;

        return `
          <div class="saved-plan-row">
            <div class="saved-plan-main">
              <div class="saved-plan-name">
                ${esc(saved.target)}
              </div>

              <div class="saved-plan-meta">
                ${monster?.rank ? esc(monster.rank)+'ランク' : ''}
                ${monster?.family ? ' / '+esc(monster.family) : ''}
                ${checkedCount ? ' / 作成済み '+checkedCount+'件' : ''}
                ${saved.minRankEnabled ? ' / 最低'+esc(saved.minRank||'D')+'ランク' : ''}
              </div>
            </div>

            <div class="saved-plan-actions">
              <button
                class="saved-plan-open"
                type="button"
                onclick="openSavedPlan(${index})"
              >
                開く
              </button>

              <button
                class="saved-plan-delete"
                type="button"
                onclick="deleteSavedPlan(${index})"
              >
                削除
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </section>
  `;
}

function renderPlan(){
  const target=planState.target;

  if(!target){
    statusEl.textContent=
      '\u4f5c\u308a\u305f\u3044\u30e2\u30f3\u30b9\u30bf\u30fc\u3092\u5165\u529b\u3057\u3066\u304f\u3060\u3055\u3044';

    results.innerHTML=`
      <div class="empty">
        \u4e0a\u306e\u6b04\u304b\u3089\u76ee\u6a19\u30e2\u30f3\u30b9\u30bf\u30fc\u3092\u9078\u3073\u3001
        \u300c\u914d\u5408\u30eb\u30fc\u30c8\u3092\u4f5c\u6210\u300d\u3092\u62bc\u3057\u3066\u304f\u3060\u3055\u3044\u3002
      </div>
    `;

    return;
  }

  const monster=findMonster(target);

  if(!monster){
    statusEl.textContent=
      '\u30e2\u30f3\u30b9\u30bf\u30fc\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093';

    results.innerHTML=`
      <div class="empty">
        \u6b63\u3057\u3044\u30e2\u30f3\u30b9\u30bf\u30fc\u540d\u3092\u9078\u629e\u3057\u3066\u304f\u3060\u3055\u3044\u3002
      </div>
    `;

    return;
  }

  const root=
    buildPlanNode(target);

  const treePage=planTreePage(root);
  const treeDepth=Math.min(2,visiblePlanDepth(treePage.node));

  const stats={
    total:0,
    checked:0,
    leaves:{}
  };

  collectPlanStats(root,stats);
  const currentRankSummary=createMaterialRankSummary();
  collectMaterialRanks(root,currentRankSummary);

  statusEl.textContent=
    `\u76ee\u6a19\uff1a${target}`;

  const progress=
    stats.total
      ? (
          stats.checked
          /
          stats.total
          *
          100
        )
      :0;

  results.innerHTML=`
    <section class="card plan-summary">
      <div class="skillname">
        ${esc(target)}
      </div>

      <div class="progress-text">
        \u4f5c\u6210\u6e08\u307f\uff1a
        ${stats.checked}
        /
        ${stats.total}
      </div>

      ${planState.minRankEnabled ? `
        <div class="plan-rank-summary">
          配合する最低ランク：
          <strong>${esc(planState.minRank)}</strong>
          （このランク以下は自動チェックして素材合計から除外します）
        </div>
      ` : ''}

      <div class="progressbar">
        <div
          class="progressbar-inner"
          style="width:${progress}%"
        ></div>
      </div>

      <div class="plan-summary-actions">
        <button
          class="save-plan-button"
          onclick="saveCurrentPlanToSlot()"
        >
          💾 この経路を保存
        </button>

        <button
          class="clearbutton"
          onclick="clearPlanChecks()"
        >
          \u30c1\u30a7\u30c3\u30af\u3092\u3059\u3079\u3066\u89e3\u9664
        </button>
      </div>
    </section>

    ${breedingPanelHtml()}

    <section class="card">
      <h2 class="plan-title">
        \u914d\u5408\u7cfb\u7d71\u56f3
      </h2>

      <p class="plan-legend">入手済みは図鑑の記録です。作成済みと最低ランク自動チェックは素材集計に反映します。</p>
      <p class="plan-legend">🔼／🔽は表示だけを開閉します。作成済みチェックや必要素材数には影響しません。</p>
      ${planTreeNavigationHtml(treePage)}
      <div
        class="plan-tree"
        aria-label="配合系統図。深い階層は横にスクロールできます"
      >
        <div
          class="plan-tree-canvas"
          style="--tree-depth:${treeDepth}"
        >
          ${planNodeHtml(treePage.node,0,2)}
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="plan-title">
        \u6b8b\u308a\u5fc5\u8981\u7d20\u6750
      </h2>

      ${remainingHtml(stats,currentRankSummary)}
    </section>
  `;
}

window.togglePlanCheck=
  function(key,name,checked){
    planState.checked[key]=checked;

    if(checked){
      setMonsterAcquired(name,true);
    }

    syncSavedMaterialProgress();
    savePlanState();
    renderPlanKeepingPosition();
  };

window.changePlanRoute=
  function(key,value){
    const route=Number(value);
    if(!Number.isSafeInteger(route)||route<0||Number(planState.routes[key]||0)===route)return;
    // Descendant paths now refer to different monsters; old checks/ranks must not
    // mark the replacement parents as already prepared.
    for(const field of ['checked','routes','materialRanks']){
      for(const path of Object.keys(planState[field]||{})){
        if(path.startsWith(key+'.'))delete planState[field][path];
      }
    }
    if(planState.breeding?.[planState.target])planState.breeding[planState.target].route={};
    planState.routes[key]=route;
    syncSavedMaterialProgress();

    savePlanState();
    renderPlanKeepingPosition();
  };

window.clearPlanChecks=
  function(){
    planState.checked={};
    syncSavedMaterialProgress();
    savePlanState();
    renderPlan();
  };

function createPlan(){
  const query=planTarget.value.trim();
  const matches=planSearchCandidates(query);
  const exact=findMonster(query)||matches.find(m=>norm(m.name)===norm(query));
  const monster=exact||(matches.length===1?matches[0]:null);
  if(!monster){
    renderPlanSuggestions();
    statusEl.textContent=matches.length?'候補から作りたいモンスターを選んでください':'モンスター名の一部を入力してください';
    return;
  }
  const name=monster.name;
  planTarget.value=name;
  document.getElementById('planSuggestions').hidden=true;

  planState.target=name;
  planView='current';
  savePlanState();
  updatePlanSubtabs();
  renderPlan();
}

function preserveAutoRankChecks(){
  if(
    !planState.minRankEnabled
    ||!planState.target
    ||!findMonster(planState.target)
  ){
    return;
  }

  const root=buildPlanNode(planState.target);

  function visit(node){
    if(
      node.monster
      &&shouldStopAtMinRank(node.monster)
    ){
      planState.checked[node.key]=true;
    }

    (node.children||[]).forEach(visit);
  }

  visit(root);
}


function visiblePlanDepth(node,depth=0){
  if(!node.children?.length||planState.checked[node.key]||(node.monster&&shouldStopAtMinRank(node.monster))){
    return depth;
  }

  return Math.max(
    depth,
    ...node.children.map(
      child=>visiblePlanDepth(
        child,
        depth+1
      )
    )
  );
}


function materialProgressRowId(index,key){
  return 'material-progress-'+index+'-'+encodeURIComponent(key);
}
function renderPlanKeepingPosition(renderer=renderPlan,anchorId=''){
  const tree=document.querySelector('.plan-tree');
  const treeScrollLeft=tree?.scrollLeft||0;
  const pageScrollY=window.scrollY||0;
  const anchor=anchorId?document.getElementById(anchorId):null;
  const anchorTop=anchor?.getBoundingClientRect?.().top;
  const focused=anchor?.contains?.(document.activeElement)
    &&document.activeElement?.type==='checkbox';
  // Preserve collapsed saved routes as well as the position within the page.
  const closed=new Set(Array.from(document.querySelectorAll?.('.material-progress-route')||[])
    .filter(detail=>!detail.open).map(detail=>detail.querySelector('summary')?.textContent));
  renderer();
  for(const detail of document.querySelectorAll?.('.material-progress-route')||[]){
    if(closed.has(detail.querySelector('summary')?.textContent))detail.open=false;
  }
  const restore=()=>{
    const nextTree=document.querySelector('.plan-tree');
    if(nextTree)nextTree.scrollLeft=treeScrollLeft;
    const next=anchorId?document.getElementById(anchorId):null;
    // Anchor to the row, since adding/removing branches can change its offset.
    const top=Number.isFinite(anchorTop)&&next?.getBoundingClientRect
      ? (window.scrollY||0)+next.getBoundingClientRect().top-anchorTop
      : pageScrollY;
    scrollTo({top,behavior:'instant'});
    if(focused)next?.querySelector?.('input[type="checkbox"]')?.focus({preventScroll:true});
  };
  restore();
  requestAnimationFrame(()=>{restore();requestAnimationFrame(restore);});
}


// Each occurrence belongs to one saved route: a single acquired parent cannot
// silently satisfy every occurrence of the same monster.
function syncSavedMaterialProgress(){
  const saved=savedPlans.find(item=>item.target===planState.target);
  if(!saved)return;
  const previous=clonePlanState(saved);
  saved.routes=clonePlanState(planState.routes||{});
  saved.minRankEnabled=Boolean(planState.minRankEnabled);
  saved.minRank=planState.minRank||'D';
  saved.checked=clonePlanState(planState.checked||{});
  saved.materialRanks=clonePlanState(planState.materialRanks||{});
  if(!saveSavedPlans())Object.assign(saved,previous);
}
function savedMaterialChecklistHtml(){
  const original=planState;
  let html='';
  try{savedPlans.forEach((saved,index)=>{
    planState={...saved,minRankEnabled:original.minRankEnabled,minRank:original.minRank};
    const root=buildPlanNode(saved.target);
    function row(node,depth=0){
      const checked=Boolean(saved.checked?.[node.key]);
      const auto=Boolean(node.monster&&shouldStopAtMinRank(node.monster));
      const select=node.generic&&node.name.endsWith('系')?materialRankReadOnlyHtml(node,saved):'';
      const condition=node.recipe?recipeRankCondition(node.recipe):'';
      const required=condition.match(/(?:どちらか|いずれか)が([XSABCDEFG])ランク(以上|以下)?$/);
      const ranks=node.children.map(child=>saved.materialRanks?.[child.key]||child.defaultMaterialRank||child.monster?.rank||'');
      const satisfied=required&&ranks.some(value=>value&&(required[2]==='以上'?PLAN_RANK_ORDER[value]>=PLAN_RANK_ORDER[required[1]]:required[2]==='以下'?PLAN_RANK_ORDER[value]<=PLAN_RANK_ORDER[required[1]]:value===required[1]));
      const assessment=required?(satisfied?' ✓ 選択ランクで条件達成':ranks.every(Boolean)?' ⚠ 選択ランクでは条件を満たしません':' ／ 親のランク条件を確認してください'):'';
      return `<div id="${esc(materialProgressRowId(index,node.key))}" class="material-progress-row" style="margin-left:${Math.min(depth,5)*12}px"><label><input type="checkbox" ${checked||auto?'checked':''} ${auto?'disabled':''} onchange='toggleSavedMaterial(${index},${JSON.stringify(node.key)},${JSON.stringify(node.name)},this.checked)'> ${esc(node.name)}${node.monster?.rank?'（'+esc(node.monster.rank)+'）':''} ${planFamilyBadgeHtml(node)} ${checked?'✓ 入手・作成済み':''}</label> ${node.monster?materialDetailButton(node.name):''} ${select}${condition&&!checked&&!auto?`<div class="small">${node.recipe?.plusAfterMin?'子の＋値条件':'親の条件'}：${esc(condition)}${esc(assessment)}</div>`:''}</div>`+(!checked&&!auto?node.children.map(child=>row(child,depth+1)).join(''):'');
    }
    html+=`<details class="material-progress-route" open><summary>${esc(saved.target)}</summary>${row(root)}</details>`;
  });}finally{planState=original;}
  return `<section class="card"><h2>入手・作成チェック</h2><p class="small">保存ルートごとに1体ずつチェックします。チェックすると、その枝の素材を残り合計から除外します。その下の系統も非表示になります。解除すると戻ります。親のランク条件は参考表示です。以前に保存したランク指定がある場合は表示のみ残します。</p>${html}</section>`;
}
function updateSavedMaterial(index,key,change){
  const saved=savedPlans[index];
  if(!saved||!key.startsWith(saved.target+'::'))return;
  const previous=clonePlanState(saved);
  change(saved);
  if(!saveSavedPlans()){savedPlans[index]=previous;return;}
  if(planState.target===saved.target&&JSON.stringify(planState.routes||{})===JSON.stringify(saved.routes||{})){
    planState.checked=clonePlanState(saved.checked||{});
    planState.materialRanks=clonePlanState(saved.materialRanks||{});
    savePlanState();
  }
  renderPlanKeepingPosition(renderSavedMaterialTotals,materialProgressRowId(index,key));
}
window.toggleSavedMaterial=function(index,key,name,checked){
  updateSavedMaterial(index,key,saved=>{saved.checked||={};saved.checked[key]=Boolean(checked);});
  if(checked&&findMonster(name))setMonsterAcquired(name,true);
};
window.setSavedMaterialRank=function(index,key,rank){
  if(rank!==''&&!Object.hasOwn(PLAN_RANK_ORDER,rank))return;
  updateSavedMaterial(index,key,saved=>{saved.materialRanks||={};saved.materialRanks[key]=rank;});
};

function materialRankReadOnlyHtml(node,state=planState){
  const rank=state.materialRanks?.[node.key];
  return rank&&Object.hasOwn(PLAN_RANK_ORDER,rank)?'<span class="mini-badge">保存済み指定：'+esc(rank)+'ランク</span>':'';
}

function planSearchCandidates(query){
  const term=norm(query);
  if(!term)return [];
  return DB.monsters.filter(m=>norm(m.name).includes(term)||norm(monsterSearchReading(m)).includes(term))
    .sort((a,b)=>searchScore(a.name,term)-searchScore(b.name,term)||a.name.localeCompare(b.name,'ja'));
}
function renderPlanSuggestions(){
  const panel=document.getElementById('planSuggestions');
  const query=planTarget.value.trim();
  const matches=planSearchCandidates(query);
  panel.hidden=!query;
  panel.innerHTML=matches.length?`<div class="small">候補 ${matches.length}体${matches.length>30?'（先頭30体を表示。続けて入力すると絞れます）':''}</div>`+matches.slice(0,30).map(m=>`<button type="button" data-plan-candidate="${esc(m.name)}">${esc(m.name)} <span>${esc(m.rank||'')} ${esc(m.family||'')}</span></button>`).join(''):'<div class="small">該当するモンスターがいません</div>';
}

function planFamilyBadgeHtml(node){
  const family=node.monster?.family;
  return family?`<span class="mini-badge plan-family-badge">${esc(family)}</span>`:'';
}
