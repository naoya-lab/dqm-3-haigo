/* View state is separate from breeding/check data and is safe to discard. */
const PLAN_VIEW_KEY='dqm4-plan-view-v1';
let planViewTimer;
function savePlanView(){
  try{localStorage.setItem(PLAN_VIEW_KEY,JSON.stringify({target:planState.target,resume:mode==='plan',view:planView,history:(planTreePages.get(planState.target)||[]).slice(0,50),folded:[...planFoldedBranches].slice(0,500),y:Math.max(0,window.scrollY||0),x:document.querySelector('.plan-tree')?.scrollLeft||0}));}catch(error){console.warn('表示位置を保存できません',error);}
}
function restorePlanView(){
  try{
    const saved=JSON.parse(localStorage.getItem(PLAN_VIEW_KEY)||'null');
    if(!saved||saved.target!==planState.target||!findMonster(saved.target))return false;
    if(Array.isArray(saved.history)&&saved.history.length<=50&&saved.history.every(x=>x&&typeof x.key==='string'&&typeof x.name==='string'))planTreePages.set(saved.target,saved.history);
    if(Array.isArray(saved.folded))saved.folded.slice(0,500).filter(x=>typeof x==='string').forEach(x=>planFoldedBranches.add(x));
    if(!saved.resume)return false;
    mode='plan';planView=['current','saved','materials'].includes(saved.view)?saved.view:'current';
    planReturnScrollY=Number.isFinite(saved.y)?Math.max(0,saved.y):0;
    requestAnimationFrame(()=>{requestAnimationFrame(()=>{scrollTo({top:planReturnScrollY,behavior:'auto'});const tree=document.querySelector('.plan-tree');if(tree&&Number.isFinite(saved.x))tree.scrollLeft=Math.max(0,saved.x);});});
    return true;
  }catch(error){return false;}
}
function queuePlanViewSave(){clearTimeout(planViewTimer);planViewTimer=setTimeout(savePlanView,200);}
window.addEventListener('scroll',queuePlanViewSave,{passive:true});
window.addEventListener('pagehide',savePlanView);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')savePlanView();});
document.addEventListener('click',()=>requestAnimationFrame(queuePlanViewSave));
document.addEventListener('change',queuePlanViewSave);
let monsterDialogReturnFocus=null;
window.openMonsterDetails=function(name){
  const monster=findMonster(name);if(!monster)return;
  let dialog=document.getElementById('monsterDetailDialog');
  if(!dialog){
    dialog=document.createElement('dialog');dialog.id='monsterDetailDialog';dialog.className='monster-detail-dialog';dialog.setAttribute('aria-labelledby','monsterDetailTitle');
    dialog.innerHTML='<div class="monster-detail-toolbar"><h2 id="monsterDetailTitle"></h2><button type="button" class="detail-close" autofocus>閉じる ✕</button></div><div class="monster-detail-content"></div>';
    document.body.append(dialog);
    dialog.querySelector('.detail-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{document.body.classList.remove('detail-dialog-open');monsterDialogReturnFocus?.isConnected&&monsterDialogReturnFocus.focus({preventScroll:true});});
    dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
    dialog.addEventListener('click',event=>{if(event.target.closest('[onclick*="jumpSkill"]'))dialog.close();},true);
  }
  monsterDialogReturnFocus=document.activeElement;
  dialog.querySelector('h2').textContent=name+'の図鑑情報';
  const content=dialog.querySelector('.monster-detail-content');content.innerHTML=monsterCard(monster);
  content.querySelectorAll('[id]').forEach(el=>{el.id='detail-'+el.id;});
  const body=content.querySelector('.monster-card-body');if(body)body.hidden=false;
  content.querySelectorAll('.collapse-button,.plan-jump-button').forEach(el=>el.remove());
  const full=document.createElement('button');full.type='button';full.className='detail-full-link';full.textContent='図鑑画面で表示';full.addEventListener('click',()=>{dialog.close();jumpMonster(name);});content.prepend(full);
  document.body.classList.add('detail-dialog-open');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
};
function materialDetailButton(name){return findMonster(name)?`<button type="button" class="material-detail-button" onclick='openMonsterDetails(${JSON.stringify(name)})'>${esc(name)} <span aria-hidden="true">↗</span></button>`:`<strong>${esc(name)}</strong>`;}
