const RECOMMEND_STAGES={early:'序盤',mid:'中盤',late:'終盤',postgame:'クリア後',pvp:'対人戦'};
function recommendationSlots(team){return (team.members||[]).reduce((total,m)=>total+(m.size==='L'?2:1),0);}
function recommendationMatches(team,target,strategy,formation){
  if(target!=='all'&&target!==team.stage&&!(team.tags||[]).includes(target))return false;
  if(strategy!=='all'&&team.strategy!==strategy)return false;
  const large=team.members.filter(m=>m.size==='L').length;
  return formation==='all'||(formation==='SSSS'&&large===0)||(formation==='LSS'&&large===1)||(formation==='LL'&&large===2);
}
function recommendationCard(team){
  const slots=recommendationSlots(team);
  return `<section class="card recommendation-card"><h2>${esc(team.title)}</h2>
    <p class="meta"><span class="badge">${esc(RECOMMEND_STAGES[team.stage]||team.stage)}</span><span class="badge">使用枠 ${slots}/4</span><span class="badge">DLC：${esc(team.dlc)}</span></p>
    <p>${esc(team.reason)}</p>
    ${team.members.map(member=>`<div class="route"><div>${monsterButton(member.name)} <span class="badge">${esc(member.size)}サイズ</span> · ${esc(member.role)}</div><div class="recommend-member-skills">推奨スキル：${member.skills.length?member.skills.map(skillButton).join(' ／ '):'出典での指定は確認待ち'}</div>${member.reason?`<p class="small">${esc(member.reason)}</p>`:''}</div>`).join('')}
    ${slots<4?`<p class="small">空き枠：${4-slots}枠。役割や相手に合わせて追加できます。</p>`:''}
    <p class="small">${esc(team.notes||'')}</p><p class="small">サイズの根拠：${esc(team.sizeBasis)}</p>
    <p class="small">${esc(team.sourceName)} · 確認日 ${esc(team.checkedAt)} · ${sourceLink(team.sourceUrl)}</p></section>`;
}
function renderRecommendations(){
  const teams=RECOMMEND_DB.teams.filter(team=>recommendationMatches(team,recommendTarget.value,recommendStrategy.value,recommendFormation.value));
  statusEl.textContent=`おすすめ編成：${teams.length}件 / 登録${RECOMMEND_DB.teams.length}件`;
  results.innerHTML=`<div class="recommend-notice"><p>${esc(RECOMMEND_DB.notice||'出典に基づく編成例です。')}</p><p class="small">更新確認：${esc(RECOMMEND_DB.checkedAt||'未確認')}。モンスター名から図鑑、スキル名から習得内容を確認できます。出典でサイズ指定がない枠はSサイズの構成例として表示しています。</p></div>`+(teams.length?teams.map(recommendationCard).join(''):'<div class="empty">この条件の編成は未登録です。条件を「すべて」にすると登録済みの候補を確認できます。</div>');
}
