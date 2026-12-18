function updatePlanSubtabs(){
  if(!planCurrentTab || !planSavedTab) return;

  planCurrentTab.classList.toggle(
    'active',
    planView==='current'
  );

  planSavedTab.classList.toggle(
    'active',
    planView==='saved'
  );

  planMaterialsTab.classList.toggle(
    'active',
    planView==='materials'
  );

  updatePlanSavedTabLabel();
}

function updateTabs(){
  document.getElementById('skillSearchControls').hidden=mode!=='skill';
  document.getElementById('optimizerOptions').hidden=mode!=='recommend'||document.getElementById('recommendMode').value!=='auto';
  monsterTab.classList.toggle(
    'active',
    mode==='monster'
  );

  skillTab.classList.toggle(
    'active',
    mode==='skill'
  );

  planTab.classList.toggle(
    'active',
    mode==='plan'
  );

  recommendTab.classList.toggle(
    'active',
    mode==='recommend'
  );

  const isPlan=
    mode==='plan';

  const isRecommend=
    mode==='recommend';

  normalSearch.hidden=
    isPlan
    ||isRecommend;

  updatePlanPanelVisibility();

  updateRecommendPanelVisibility();
  updateAcquiredCount();

  if(mode==='monster'){
    q.placeholder=
      '\u30e2\u30f3\u30b9\u30bf\u30fc\u540d\u30fb\u30b9\u30ad\u30eb\u30fb\u7279\u6027\u30fb\u751f\u606f\u5730\u30fb\u5375\u3092\u5165\u529b';

    sortRow.style.display=
      'flex';
  }

  if(mode==='skill'){
    q.placeholder='例：ベホマズン、全体 回復、かいふく、モンスター名';

    sortRow.style.display=
      'none';
    monsterFilters.hidden=true;
    filterToggle.textContent='▶ 絞り込み';
    filterToggle.setAttribute('aria-expanded','false');
    monsterFilters.hidden=true;
    filterToggle.textContent='▶ 絞り込み';
    filterToggle.setAttribute('aria-expanded','false');
  }

  if(isPlan){
    planTarget.value=
      planState.target
      ||'';

    planMinRankEnabled.checked=
      Boolean(planState.minRankEnabled);

    planMinRank.value=
      planState.minRank
      ||'D';

    planMinRank.disabled=
      !planState.minRankEnabled;

    updatePlanSubtabs();
  }
}

monsterTab.addEventListener(
  'click',
  ()=>{
    if(mode==='plan'){
      planReturnScrollY=window.scrollY||0;
    }

    mode='monster';
    q.value=monsterSearchValue;
    updateTabs();
    render();
  }
);

skillTab.addEventListener(
  'click',
  ()=>{
    mode='skill';
    q.value=skillSearchValue;
    updateTabs();
    render();
  }
);

planTab.addEventListener(
  'click',
  ()=>{
    mode='plan';
    planView='current';
    updateTabs();
    render();

    requestAnimationFrame(()=>{
      scrollTo({
        top:planReturnScrollY||0,
        behavior:'auto'
      });
    });
  }
);

planCurrentTab.addEventListener(
  'click',
  ()=>{
    planView='current';
    updateTabs();
    updatePlanPanelVisibility();
    renderPlan();
  }
);

planSavedTab.addEventListener(
  'click',
  ()=>{
    planView='saved';
    updateTabs();
    updatePlanPanelVisibility();
    renderSavedPlans();
  }
);

planMaterialsTab.addEventListener(
  'click',
  ()=>{
    planView='materials';
    updateTabs();
    updatePlanPanelVisibility();
    renderSavedMaterialTotals();
  }
);

planPanelToggle.addEventListener(
  'click',
  ()=>{
    planPanelExpanded=!planPanelExpanded;
    savePlanPanelState();
    updatePlanPanelVisibility();
  }
);

recommendPanelToggle.addEventListener(
  'click',
  ()=>{
    recommendPanelExpanded=!recommendPanelExpanded;
    saveRecommendPanelState();
    updateRecommendPanelVisibility();
  updateAcquiredCount();
  }
);

recommendTab.addEventListener(
  'click',
  ()=>{
    mode='recommend';
    updateTabs();
    render();
  }
);

for(const id of ['recommendMode','optimizerRank','optimizerLevel','optimizerDanger','optimizerOwned'])document.getElementById(id).addEventListener('change',render);

recommendTarget.addEventListener(
  'change',
  render
);

recommendStrategy.addEventListener(
  'change',
  render
);

recommendFormation.addEventListener(
  'change',
  render
);

buildPlanButton.addEventListener(
  'click',
  createPlan
);

planMinRankEnabled.addEventListener(
  'change',
  ()=>{
    const willEnable=
      planMinRankEnabled.checked;

    if(
      planState.minRankEnabled
      &&!willEnable
    ){
      preserveAutoRankChecks();
    }

    planState.minRankEnabled=
      willEnable;

    planMinRank.disabled=
      !planState.minRankEnabled;

    syncSavedMaterialProgress();
    savePlanState();

    if(mode==='plan' && planView==='current'){
      renderPlan();
    }
  }
);

planMinRank.addEventListener(
  'change',
  ()=>{
    planState.minRank=
      planMinRank.value;

    syncSavedMaterialProgress();
    savePlanState();

    if(mode==='plan' && planView==='current'){
      renderPlan();
    }
  }
);

planTarget.addEventListener(
  'keydown',
  event=>{
    if(event.key==='Enter'){
      createPlan();
    }
  }
);

function render(){
  if(mode==='monster'){
    renderMonsters();
    return;
  }

  if(mode==='skill'){
    renderSkills();
    return;
  }

  if(mode==='recommend'){
    renderRecommendations();
    return;
  }

  if(planView==='saved'){
    renderSavedPlans();
    return;
  }

  if(planView==='materials'){
    renderSavedMaterialTotals();
    return;
  }

  renderPlan();
}

for(const id of ['skillSearchScope','skillSearchTag','skillUpdatedOnly'])document.getElementById(id).addEventListener('change',render);

q.addEventListener(
  'input',
  ()=>{
    if(mode==='monster'){
      monsterSearchValue=q.value;
    }
    else if(mode==='skill'){
      skillSearchValue=q.value;
    }
    render();
  }
);

sortSelect.addEventListener(
  'change',
  render
);

sortDirection.addEventListener(
  'change',
  render
);

filterToggle.addEventListener(
  'click',
  ()=>{
    const willOpen=monsterFilters.hidden;
    monsterFilters.hidden=!willOpen;
    filterToggle.textContent=
      (willOpen?'▼':'▶')+' 絞り込み';
    filterToggle.setAttribute(
      'aria-expanded',
      willOpen?'true':'false'
    );
  }
);

rankFilters.addEventListener(
  'change',
  render
);

familyFilters.addEventListener(
  'change',
  render
);

document.getElementById('acquiredFilter').addEventListener('change',render);

clearFilters.addEventListener(
  'click',
  ()=>{
    [
      ...rankFilters.querySelectorAll('input[type="checkbox"]'),
      ...familyFilters.querySelectorAll('input[type="checkbox"]')
    ].forEach(input=>{
      input.checked=false;
    });
    document.getElementById('acquiredFilter').value='all';
    render();
  }
);

function updateNet(){
  net.textContent=
    navigator.onLine
      ? '\u30aa\u30f3\u30e9\u30a4\u30f3'
      : '\u30aa\u30d5\u30e9\u30a4\u30f3';
}

addEventListener(
  'online',
  updateNet
);

addEventListener(
  'offline',
  updateNet
);

updateNet();
renderPostgameGuide();
loadPlanState();
loadSavedPlans();
loadAcquiredMonsters();
loadPlanPanelState();
loadRecommendPanelState();

Promise.all(['data.json','skills.json','recommendations.json','details.json','recipe_conditions.json'].map(async file=>{
  const response=await fetch('./'+file+'?v=37',{cache:'no-store'});
  if(!response.ok)throw new Error(file);
  return response.json();
})).then(([monsterData,skillData,recommendationData,detailData,conditionData])=>{
  if(monsterData.game!=='DQM4'||!Array.isArray(monsterData.monsters)||!Array.isArray(skillData.skills)||!Array.isArray(recommendationData.teams))throw new Error('Invalid DQM4 database');
  DB=monsterData;SKILL_DB=skillData;RECOMMEND_DB=recommendationData;
  if(detailData.game!=='DQM4'||!detailData.monsters||!detailData.traits||!detailData.abilities)throw new Error('Invalid DQM4 details');
  ABILITY_DETAILS=detailData.abilities;TRAIT_DETAILS=detailData.traits;
  for(const skill of SKILL_DB.skills)for(const ability of skill.abilities||[])if(ability.description){const target=ability.type==='trait'?TRAIT_DETAILS:ABILITY_DETAILS;target[ability.name]={...target[ability.name],...ability};}
  DB.monsters.forEach(monster=>{
    const verified=detailData.monsters[monster.name];
    monster.resistances=verified?.resistances;
    monster.resistanceSourceUrl=verified?.sourceUrl;
    monster.resistanceCheckedAt=verified?.resistanceCheckedAt||verified?.checkedAt;
    for(const size of ['S','L'])for(const trait of monster.traits?.[size]||[]){
      const match=verified?.traits?.[size]?.find(item=>item.name===trait.name);
      if(match?.level!=null)trait.level=match.level;
    }
  });
  if(conditionData.game!=='DQM4'||!Array.isArray(conditionData.recipes))throw new Error('Invalid recipe conditions');
  applyRecipeRankConditions(DB,conditionData);
  prepareStatThresholds();renderMonsterFilters();
  for(const [key,label] of STAT_FIELDS){
    const option=sortSelect.querySelector('option[value="'+key+'"]');
    if(option&&!DB.monsters.some(m=>Number(m.stats?.[key])>0)){option.disabled=true;option.textContent=label+'（数値未登録）';}
  }
  monsterOptions.innerHTML=DB.monsters.map(m=>`<option value="${esc(m.name)}"></option>`).join('');
  restorePlanView();updateTabs();render();
})
.catch(error=>{
  console.error(error);

  statusEl.textContent=
    '\u30c7\u30fc\u30bf\u8aad\u307f\u8fbc\u307f\u30a8\u30e9\u30fc';

  results.innerHTML=`
    <div class="empty">
      data.json・skills.json・recommendations.json・details.json・recipe_conditions.json \u3092\u78ba\u8a8d\u3057\u3066\u304f\u3060\u3055\u3044\u3002
    </div>
  `;
});

if('serviceWorker' in navigator){
  navigator.serviceWorker
    .register(
      './sw.js?v=50'
    )
    .catch(error=>
      console.warn(
        'Service Worker error',
        error
      )
    );
}

// Use the existing input event so each tab's remembered search is cleared too.
document.querySelectorAll('[data-clear-input]').forEach(button=>{
  button.addEventListener('click',()=>{
    const input=document.getElementById(button.dataset.clearInput);
    if(!input)return;
    input.value='';
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus({preventScroll:true});
  });
});

planTarget.addEventListener('input',renderPlanSuggestions);
document.getElementById('planSuggestions').addEventListener('click',event=>{
  const button=event.target.closest('[data-plan-candidate]');
  if(!button)return;
  planTarget.value=button.dataset.planCandidate;
  createPlan();
});
