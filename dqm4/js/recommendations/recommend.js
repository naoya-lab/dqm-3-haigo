const COUNTER_FAMILIES={"slime":["スライム","スライムたたき"],"dragon":["ドラゴン","ドラゴン斬り"],"nature":["自然","しぜん斬り"],"beast":["魔獣","けもの斬り"],"material":["物質","だいせつだん"],"demon":["悪魔","あくま斬り"],"zombie":["ゾンビ","ゾンビ斬り"],"question":["???",""]};
function counterFamilyKey(value){return String(value||'').normalize('NFKC').replace(/\s/g,'').replace(/系$/,'').toLowerCase();}
function counterMoves(skill,family){
 const [label,move]=family;
 return (skill.abilities||[]).filter(a=>{
 const n=a.name||'',d=a.description||ABILITY_DETAILS[n]?.description||'';
 return (move&&n===move&&!!d&&/ダメージ|攻撃/.test(d))||(label!=='???'&&d.includes(label+'系')&&/ダメージ|攻撃/.test(d)&&/大き|特に有効|特効|倍|大ダメージ|威力.*上/.test(d)&&!/耐性|受ける/.test(d));
 }).map(a=>a.name);
}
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
function renderCuratedRecommendations(){
  const teams=RECOMMEND_DB.teams.filter(team=>recommendationMatches(team,recommendTarget.value,recommendStrategy.value,recommendFormation.value));
  statusEl.textContent=`おすすめ編成：${teams.length}件 / 登録${RECOMMEND_DB.teams.length}件`;
  results.innerHTML=`<div class="recommend-notice"><p>${esc(RECOMMEND_DB.notice||'出典に基づく編成例です。')}</p><p class="small">更新確認：${esc(RECOMMEND_DB.checkedAt||'未確認')}。モンスター名から図鑑、スキル名から習得内容を確認できます。出典でサイズ指定がない枠はSサイズの構成例として表示しています。</p></div>`+(teams.length?teams.map(recommendationCard).join(''):'<div class="empty">この条件の編成は未登録です。条件を「すべて」にすると登録済みの候補を確認できます。</div>');
}

const OPT_ROLES={attack:'攻撃',heal:'回復',tank:'みがわり',control:'妨害・補助'};
const OPT_COMPONENTS={stats:'基礎能力',traits:'特性',actions:'行動回数',resistance:'耐性',theme:'テーマ適性',skills:'スキル'};
let optimizerLastKey='',optimizerLastResult=null,optimizerLastDB=null,optimizerLastSkills=null;
function optimizerConfig(){
  const target=recommendTarget.value,stageCap={early:'D',mid:'B',late:'S',postgame:'X',pvp:'X'}[target]||'X';
  const chosen=document.getElementById('optimizerRank').value;
  return {target,strategy:recommendStrategy.value,formation:recommendFormation.value,level:+document.getElementById('optimizerLevel').value,maxRank:DQM4Optimizer.ranks.indexOf(chosen)<DQM4Optimizer.ranks.indexOf(stageCap)?chosen:stageCap,ownedOnly:document.getElementById('optimizerOwned').checked,owned:[...acquiredMonsters].sort(),danger:document.getElementById('optimizerDanger').value};
}
function optimizerMemberHtml(member){
  const labels={hp:'HP',mp:'MP',attack:'攻撃',defence:'守備',agility:'素早さ',wisdom:'賢さ'};
  return `<div class="optimizer-member"><h3>${monsterButton(member.name)} <span class="badge">${esc(member.size)} · ${esc(OPT_ROLES[member.role])}</span> <span class="badge">個体評価 ${member.score.toFixed(1)}/100</span></h3>
    <p class="small">基礎上限値：${Object.entries(labels).map(([k,label])=>`${label} ${member.stats[k]}`).join(' ／ ')}</p>
    <p class="small">評価内訳：${Object.entries(member.breakdown).map(([key,value])=>`${OPT_COMPONENTS[key]} ${value.toFixed(1)}`).join(' ／ ')}（合計は100点で上限）</p>
    <p>有効特性：${member.traits.length?member.traits.map(t=>`<span class="badge" title="${esc(traitDetail(t.name)?.description||'説明未登録')}">${esc(t.name)} Lv${t.level}</span>`).join(' '):'確認できた習得済み特性なし'}</p>
    <p class="small">行動回数の比較値：${member.actions.toFixed(1)}回。確率付き行動は範囲の中間値で評価しています。</p>
    ${member.skills.map(skill=>`<div class="optimizer-skill">${skillButton(skill.name)} <span class="small">（登録表の最大 ${skill.points} SPまで習得する想定）</span><div class="small">確認できた特技・効果：${skill.moves.slice(0,5).map(esc).join('、')}${skill.moves.length>5?' ほか':''}</div></div>`).join('')}
    <details><summary>耐性と出典</summary><p class="small">${member.knownResistance?Object.entries(member.resistances).map(([name,value])=>`${esc(name)} ${value}`).join(' ／ '):'耐性データ未確認。耐性の評価点は加算していません。'}</p>${sourceLink(member.sourceUrl)}</details></div>`;
}
function renderOptimizer(){
  if(!DB.monsters.length||!SKILL_DB.skills.length){statusEl.textContent='自動編成データを読み込み中';results.innerHTML='<div class="empty">データの読み込み後に自動で計算します。</div>';return;}
  const config=optimizerConfig(),key=JSON.stringify(config);
  if(key!==optimizerLastKey||!optimizerLastResult||optimizerLastDB!==DB||optimizerLastSkills!==SKILL_DB){optimizerLastResult=DQM4Optimizer.solve({monsters:DB.monsters,skills:SKILL_DB.skills,abilities:ABILITY_DETAILS,traits:TRAIT_DETAILS,config});optimizerLastKey=key;optimizerLastDB=DB;optimizerLastSkills=SKILL_DB;}
  const result=optimizerLastResult;
  const family=COUNTER_FAMILIES[config.target.replace(/^family-/,'')];
  const profile=result.familyProfile;
  const familyNote=family?'<section class="card"><h2>対'+esc(family[0])+'系</h2>'+(profile?.count?'<p>確認済み耐性 '+profile.count+'件（S・L別）。平均耐性が低い属性を優先：'+esc(profile.labels.join('、'))+'。系統特効技も評価します。</p>':'<p>系統別耐性データ不足。確認済み系統特効技のみを評価します。</p>')+'<p class="small">系統内でも個体・サイズで耐性が異なります。平均は勝率ではありません。</p></section>':'';
  statusEl.textContent=`自動編成：候補${result.eligibleCount}体から${result.teams.length}案 · ${result.examined.toLocaleString()}組を評価`;
  const title='<div class="recommend-notice"><strong>条件に合う編成を数値と特性から計算</strong><p>登録データとアプリ独自の評価点で比較した上位候補です。探索した範囲での最良案であり、全組み合わせでの最適性や勝率は保証しません。</p><p class="small">基礎上限値・指定Lvまでの特性・サイズ別耐性・確認済みスキル表を使用。同じモンスターは1編成に1体、合計4枠。入手済み印はサイズやレベルの所持確認を意味しません。</p></div>';
  const methodology=`<details class="optimizer-method"><summary>評価方法と計算の範囲</summary><p>評価点は実ダメージや勝率ではありません。基礎能力は全登録モンスター内の順位を点数化し、攻撃は攻撃力・賢さ、回復は賢さ・MP、みがわりはHP・守備、妨害は素早さを重く見ます。習得Lv未確認の特性は加点しません。</p><p>個体評価：基礎能力最大50点＋役割特性最大30点＋行動回数最大20点＋耐性最大10点＋指定テーマ適性最大20点＋スキル最大10点（100点で上限）。コツ・ブレイク等は適性点として扱い、実戦の倍率計算はしません。</p><p>チーム評価：${config.strategy==='power'?'個体平均50%・攻撃30%・回復8%・補助7%・耐性5%':config.strategy==='control'?'個体平均45%・攻撃10%・回復10%・妨害30%・耐性5%':'個体平均45%・攻撃15%・回復20%・補助10%・耐性10%'}。個体平均は使用枠で重み付け。攻撃・回復・妨害の欠落は減点します。</p><p>各サイズ・役割の上位10候補とテーマ適性上位8候補を中心に探索し、各段階の上位100組とテーマ候補を残します。対象Lv ${config.level}、ランク上限 ${config.maxRank}。進行度の指定は序盤D・中盤B・終盤Sまでのランク制限へ変換します。実際の入手時期は保証しません。</p><p>表示する数値は基礎上限値です。実レベルの能力、Lサイズの上限補正・与ダメージ補正、性格、装備、配合ボーナス、相手の能力・耐性、発動確率や行動順の厳密計算は未対応。Lサイズは追加特性・耐性と2枠消費を評価します。スキルは最大SPまで習得・継承できる前提で、所持や育成コストは未計算です。</p><p>条件内候補 ${result.eligibleCount}体／除外 ${result.excludedCount}体（数値未確認・ランク制限・入手条件）。評価点の重みは本アプリの設計値です。</p>${sourceLink(DB.sourceUrl)}</details>`;
  results.innerHTML=familyNote+title+(result.teams.length?result.teams.map((team,index)=>{
    const missing=[];if(!team.coverage.healing)missing.push('回復担当がいません');if(!team.coverage.attack)missing.push('攻撃担当がいません');if(!team.coverage.protection)missing.push('みがわり担当なし');
    return `<section class="card optimizer-team"><h2>${index===0?'探索内のベスト候補':'比較候補 '+(index+1)} <span class="badge">チーム評価 ${team.score.toFixed(1)}/100</span></h2><p>${esc({SSSS:'Sサイズ4体',LSS:'Lサイズ1体＋Sサイズ2体',LL:'Lサイズ2体'}[team.formation])} · 4/4枠 · ランク${config.maxRank}以下</p><p class="small">チーム内訳：個体平均 ${team.parts.specialist.toFixed(1)}＋攻撃 ${team.parts.attack.toFixed(1)}＋回復 ${team.parts.healing.toFixed(1)}＋補助 ${team.parts.utility.toFixed(1)}＋耐性 ${team.parts.guard.toFixed(1)}－役割不足 ${team.penalty.toFixed(1)}</p>${missing.length?`<p class="optimizer-warning">${missing.map(esc).join(' ／ ')}</p>`:''}${team.members.map(optimizerMemberHtml).join('')}</section>`;
  }).join(''):'<div class="empty">指定条件で4枠を満たす編成が見つかりませんでした。入手済みの対象数、ランク上限、サイズ、テーマを確認してください。条件は自動で緩めません。</div>')+methodology;
}
function renderRecommendations(){
  const auto=document.getElementById('recommendMode').value==='auto';
  document.getElementById('optimizerOptions').hidden=!auto;
  if(recommendTarget.value.startsWith('family-')){
    document.getElementById('recommendMode').value='auto';
    document.getElementById('optimizerOptions').hidden=false;
    return renderOptimizer();
  }
  if(auto)renderOptimizer();else renderCuratedRecommendations();
};
