/* MyN Skill Planner — utiliza somente classes.json, skills.json e montagens do catálogo local. */
(function(){
'use strict';
const $=id=>document.getElementById(id),safe=v=>Array.isArray(v)?v:[],num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let currentClass='',levels={},tree=[],rendering=false,initialized=false;
const key=cl=>'myn_skill_levels_'+cl;
function read(){try{return JSON.parse(localStorage.getItem(key(currentClass))||'{}')}catch(_){return {}}}
function write(){if(currentClass)localStorage.setItem(key(currentClass),JSON.stringify(levels))}
function budgetKey(cl){return 'myn_skill_points_'+cl}
function charClass(){return $('p_class')?.value||$('calcClass')?.value||''}
function skillById(id){return DB.skills.find(s=>s.id===id)}
function classTree(cl,seen=new Set()){
 if(!cl||seen.has(cl.id))return [];seen.add(cl.id);
 let all=[];safe(cl.de).forEach(parentId=>{const parent=DB.classes.find(x=>x.id===parentId);if(parent&&parent.familia===cl.familia)all=all.concat(classTree(parent,seen));});
 all=all.concat(safe(cl.arvore));const map=new Map();all.forEach(node=>map.set(node.skill,node));return Array.from(map.values());
}
function prereqs(node){
 const sk=skillById(node.skill), cls=safe(sk?.classes).find(c=>c.classe===currentClass);
 return safe(node.preReq).length?node.preReq:safe(cls?.preReq);
}
function requiredText(node){
 const req=prereqs(node);
 if(!req.length)return 'Sem pré-requisitos';
 return req.map(r=>(skillById(r.skill)?.nome||r.skill)+' Nv. '+r.nivel).join(' · ');
}
function validToAdd(node){
 return prereqs(node).every(r=>num(levels[r.skill])>=num(r.nivel));
}
function pointsUsed(){
 let total=0;tree.forEach(n=>{if(!n.deMissao)total+=num(levels[n.skill])});return total;
}
function updateLevel(id,delta){
 const node=tree.find(x=>x.skill===id);if(!node)return;
 const current=num(levels[id]),max=num(node.nivelMax)||1,next=Math.max(0,Math.min(max,current+delta));
 if(next===current)return;
 if(delta>0){
  if(!validToAdd(node)){alert('Pré-requisito não atendido: '+requiredText(node));return;}
  if(!node.deMissao&&pointsUsed()+1>num($('mynSkillPoints').value)){alert('Pontos insuficientes. Aumente o saldo disponível ou reduza outra habilidade.');return;}
 }else{
  const blockers=tree.filter(other=>other.skill!==id&&num(levels[other.skill])>0&&prereqs(other).some(r=>r.skill===id&&num(r.nivel)>next));
  if(blockers.length){alert('Não é possível reduzir: outras habilidades dependem deste nível ('+blockers.map(x=>x.nome).join(', ')+').');return;}
 }
 levels[id]=next;write();render();
}
function render(){
 if(!DB.classes?.length||!DB.skills?.length||!$('mynSkillList'))return;
 const cl=DB.classes.find(c=>c.id===currentClass);
 if(!cl){$('mynSkillSummary').textContent='Selecione uma classe válida na ficha do personagem.';$('mynSkillList').innerHTML='';return;}
 tree=classTree(cl).filter(n=>n.aceitaPeloMotor!==false);
 const query=($('mynSkillSearch').value||'').trim().toLocaleLowerCase('pt-BR');
 const used=pointsUsed(),available=num($('mynSkillPoints').value),spent=tree.filter(n=>!n.deMissao).reduce((s,n)=>s+num(levels[n.skill]),0);
 $('mynSkillSummary').innerHTML='<b>'+esc(cl.nome)+'</b> · '+tree.length+' habilidades na árvore · '+spent+' ponto(s) distribuído(s) · '+(available>=spent?(available-spent)+' ponto(s) restante(s).':'Orçamento excedido em '+(spent-available)+' ponto(s).');
 const rows=tree.filter(node=>{
  const sk=skillById(node.skill),name=node.nome||sk?.nome||node.skill;
  return !query||(name+' '+node.skill+' '+safe(sk?.descricao).join(' ')).toLocaleLowerCase('pt-BR').includes(query);
 }).map(node=>{
  const sk=skillById(node.skill),name=node.nome||sk?.nome||node.skill,lv=num(levels[node.skill]),max=num(node.nivelMax)||num(sk?.nivelMax)||1,req=prereqs(node),ready=validToAdd(node);
  const disabled=lv>=max||(!node.deMissao&&spent>=available)||!ready;
  const mission=node.deMissao?' <span class="pill gold">Missão</span>':'';
  const prereq=req.length?requiredText(node):'Sem pré-requisitos';
  const desc=safe(sk?.descricao).slice(0,5).join(' ');
  return '<div class="listitem"><div class="row between"><div><b>'+esc(name)+'</b>'+mission+'<div class="tiny">'+esc(node.skill)+' · '+esc(sk?.tipo||'Tipo não informado')+' · Máximo '+max+'</div></div><div class="row" style="gap:6px;align-items:center"><button type="button" class="secondary" data-skill="'+esc(node.skill)+'" data-delta="-1" '+(lv<=0?'disabled':'')+'>−</button><b style="min-width:34px;text-align:center">'+lv+'/'+max+'</b><button type="button" data-skill="'+esc(node.skill)+'" data-delta="1" '+(disabled?'disabled':'')+'>'+(node.deMissao?'✓':'+')+'</button></div></div><div class="tiny">'+esc(prereq)+'</div><div class="tiny">'+esc(desc)+'</div>'+(lv>0&&!ready?'<div class="tiny" style="color:var(--gold)">Atenção: confira pré-requisitos desta distribuição.</div>':'')+'</div>';
 }).join('');
 $('mynSkillList').innerHTML=rows||'<div class="empty">Nenhuma habilidade encontrada para esta busca.</div>';
 $('mynSkillList').querySelectorAll('button[data-skill]').forEach(btn=>btn.addEventListener('click',()=>updateLevel(btn.dataset.skill,num(btn.dataset.delta))));
}
function changeClass(){
 const next=charClass();if(!next||next===currentClass)return;
 write();currentClass=next;levels=read();$('mynSkillPoints').value=localStorage.getItem(budgetKey(currentClass))||'0';render();
}
function loadBuild(){
 const id=$('calcBuild')?.value;if(!id){alert('Selecione uma build no otimizador primeiro.');return;}
 const phase=DB.montagens.filter(p=>p.build===id).sort((a,b)=>num(a.niveis?.[1])-num(b.niveis?.[1])).pop();
 if(!phase){alert('Não há montagem desta build na base.');return;}
 const next={};safe(phase.skills).forEach(s=>{next[s.name]=num(s.level)});
 if(phase.job&&DB.classes.some(c=>c.id===phase.job)){currentClass=phase.job;if($('p_class'))$('p_class').value=phase.job;if($('calcClass')){$('calcClass').value=phase.job;$('calcClass').dispatchEvent(new Event('change'));}}
 levels=next;write();$('mynSkillPoints').value=String(classTree(DB.classes.find(c=>c.id===currentClass)).reduce((sum,node)=>sum+(!node.deMissao?num(next[node.skill]):0),0));localStorage.setItem(budgetKey(currentClass),$('mynSkillPoints').value);render();
 $('mynSkillSummary').innerHTML+=' <span class="pill">Distribuição carregada da montagem '+esc(phase.faseNome||phase.fase)+'</span>';
}
function init(){
 if(initialized||!DB.classes?.length||!DB.skills?.length)return;initialized=true;
 currentClass=charClass();levels=read();$('mynSkillPoints').value=localStorage.getItem(budgetKey(currentClass))||'0';render();
 $('p_class')?.addEventListener('change',()=>{write();currentClass=charClass();levels=read();$('mynSkillPoints').value=localStorage.getItem(budgetKey(currentClass))||'0';render()});
 $('calcClass')?.addEventListener('change',()=>{if(!$('p_class').value)$('p_class').value=$('calcClass').value;write();currentClass=charClass();levels=read();render()});
 $('mynSkillSearch')?.addEventListener('input',render);
 $('mynSkillPoints')?.addEventListener('input',()=>{localStorage.setItem(budgetKey(currentClass),$('mynSkillPoints').value);render()});
 $('mynSkillReset')?.addEventListener('click',()=>{if(!confirm('Zerar a distribuição de habilidades desta classe?'))return;levels={};write();render()});
 $('mynSkillApplyBuild')?.addEventListener('click',loadBuild);
}
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>{if(DB.classes?.length)init()}).observe(status,{childList:true,characterData:true,subtree:true});
if(DB.classes?.length)init();
})();