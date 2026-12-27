/* MyN — evolução de classe com histórico por personagem, usando somente classes.json. */
(function(){
'use strict';
const $=id=>document.getElementById(id),KEY='myn_class_lineage_v1';
const safe=v=>Array.isArray(v)?v:[],num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nick=()=>String($('p_name')?.value||'').trim().toLocaleLowerCase('pt-BR');
let installed=false,history=[];
function readAll(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return x&&typeof x==='object'?x:{}}catch(_){return {}}}
function save(){const n=nick();if(!n)return;const all=readAll();all[n]=history;localStorage.setItem(KEY,JSON.stringify(all));}
function current(){return $('p_class')?.value||'';}
function cls(id){return safe(window.DB?.classes).find(c=>c.id===id);}
function restore(p){history=safe(p?.classHistory).length?p.classHistory.slice():[];if(!history.length&&p?.class)history=[{classId:p.class,baseLevel:p.level||'',jobLevel:p.joblevel||'',recordedAt:''}];}
function options(){
 const c=cls(current()),next=safe(c?.para).map(id=>cls(id)).filter(Boolean);
 $('mynEvolutionTarget').innerHTML='<option value="">Selecione a próxima classe</option>'+next.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.nome)+(x.transclasse?' · Transclasse':'')+'</option>').join('');
 $('mynEvolutionTarget').disabled=!next.length;
 $('mynEvolutionHint').textContent=next.length?'Opções limitadas às evoluções cadastradas para '+c.nome+'.':'Não há próxima classe cadastrada para esta classe.';
}
function renderHistory(){
 const rows=history.map((h,i)=>{const c=cls(h.classId);return '<div class="listitem"><div class="row between"><b>'+(i+1)+'. '+esc(c?.nome||h.classId)+'</b><span class="pill">'+(h.recordedAt?'Registrada':'Etapa atual')+'</span></div><div class="tiny">Base '+esc(h.baseLevel||'—')+' · Job '+esc(h.jobLevel||'—')+'</div></div>'}).join('');
 $('mynEvolutionHistory').innerHTML=rows||'<div class="empty">A evolução deste personagem ainda não foi registrada.</div>';
}
function inject(){
 if(installed||!$('character')||!window.DB?.classes?.length)return;
 installed=true;
 const card=document.createElement('div');card.className='card';card.id='mynEvolutionCard';
 card.innerHTML='<h2>Evolução de classe</h2><p class="muted">Registre a próxima classe sem criar outro personagem. O histórico acompanha as etapas e alimenta a árvore de habilidades.</p><div class="fields"><div class="field"><label>Próxima classe permitida</label><select id="mynEvolutionTarget"></select></div><div class="field"><label>Novo nível base</label><input id="mynEvolutionBase" type="number" min="1" max="99" placeholder="Informe o nível"></div><div class="field"><label>Novo nível de classe</label><input id="mynEvolutionJob" type="number" min="1" max="70" placeholder="Informe o Job"></div></div><div id="mynEvolutionHint" class="tiny" style="margin-top:8px"></div><div class="actions"><button type="button" id="mynEvolutionApply">Registrar evolução</button><button type="button" class="secondary" id="mynEvolutionUndo">Desfazer última etapa</button></div><div id="mynEvolutionHistory" class="list" style="margin-top:10px"></div>';
 const anchor=$('mynSkillCard');if(anchor)anchor.before(card);else $('character').append(card);
 $('mynEvolutionApply').addEventListener('click',apply);
 $('mynEvolutionUndo').addEventListener('click',undo);
 $('p_class').addEventListener('change',()=>{
  const id=current(),last=history[history.length-1];let changed=false;
  if(id&&last&&last.classId!==id){
   const prior=cls(last.classId);
   if(prior&&safe(prior.para).includes(id))history.push({classId:id,baseLevel:$('p_level').value,jobLevel:$('p_joblevel').value,recordedAt:''});
   else history=[{classId:id,baseLevel:$('p_level').value,jobLevel:$('p_joblevel').value,recordedAt:''}];
   save();changed=true;
  }
  options();renderHistory();
  if(changed)$('p_class').dispatchEvent(new Event('change',{bubbles:true}));
 });
 $('p_name').addEventListener('change',()=>{const p=readCurrent();restore(p);options();renderHistory();});
 const originalRestore=window.restoreMyNCharacters;
 if(typeof originalRestore==='function'&&!originalRestore.__mynLineage){const wrappedRestore=function(){const result=originalRestore.apply(this,arguments);restore(readCurrent());options();renderHistory();$('p_class')?.dispatchEvent(new Event('change',{bubbles:true}));return result;};wrappedRestore.__mynLineage=true;window.restoreMyNCharacters=wrappedRestore;}
 const originalGet=window.getChar;
 if(typeof originalGet==='function'&&!originalGet.__mynLineage){const wrapped=function(){const p=originalGet.apply(this,arguments);if(p&&typeof p==='object')p.classHistory=history.slice();return p;};wrapped.__mynLineage=true;window.getChar=wrapped;}
 restore(readCurrent());options();renderHistory();$('p_class')?.dispatchEvent(new Event('change',{bubbles:true}));
}
function readCurrent(){try{const all=JSON.parse(localStorage.getItem('myn_characters_v1')||'[]'),n=$('p_name')?.value||localStorage.getItem('myn_active_nick')||'';return all.find(p=>String(p.name||'').toLocaleLowerCase('pt-BR')===String(n).toLocaleLowerCase('pt-BR'))||JSON.parse(localStorage.getItem('rocl_char')||'null')}catch(_){return null}}
function apply(){
 const from=cls(current()),to=cls($('mynEvolutionTarget').value),base=$('mynEvolutionBase').value,job=$('mynEvolutionJob').value,max=num(to?.nivelClasseMax)||70;
 if(!from||!to||!safe(from.para).includes(to.id)){alert('Escolha uma evolução permitida pela árvore local de classes.');return;}
 if(!/^\d+$/.test(base)||num(base)<1||num(base)>99){alert('Informe o novo nível base entre 1 e 99.');return;}
 if(!/^\d+$/.test(job)||num(job)<1||num(job)>max){alert('Informe o novo Job entre 1 e '+max+' para '+to.nome+'.');return;}
 if(!String($('p_name').value||'').trim()){alert('Salve ou informe o Nick antes de registrar a evolução.');return;}
 if(!history.length)history=[{classId:from.id,baseLevel:$('p_level').value,jobLevel:$('p_joblevel').value,recordedAt:new Date().toISOString()}];
 else if(history[history.length-1].classId!==from.id)history.push({classId:from.id,baseLevel:$('p_level').value,jobLevel:$('p_joblevel').value,recordedAt:new Date().toISOString()});
 history[history.length-1]={...history[history.length-1],classId:from.id,baseLevel:$('p_level').value,jobLevel:$('p_joblevel').value,recordedAt:new Date().toISOString()};
 history.push({classId:to.id,baseLevel:num(base),jobLevel:num(job),recordedAt:''});
 $('p_class').value=to.id;$('p_class').dispatchEvent(new Event('change',{bubbles:true}));
 $('p_level').value=base;$('p_level').dispatchEvent(new Event('input',{bubbles:true}));
 $('p_joblevel').value=job;$('p_joblevel').dispatchEvent(new Event('input',{bubbles:true}));
 const search=$('mynClassSearch');if(search)search.value=to.nome;
 save();window.saveChar?.();options();renderHistory();
 $('charMsg').textContent='Evolução registrada no mesmo personagem: '+from.nome+' → '+to.nome+'. Confira e salve a ficha.';
}
function undo(){
 if(history.length<2){alert('Ainda não há uma evolução para desfazer.');return;}
 if(!confirm('Voltar para a classe anterior? O histórico mais recente será removido.'))return;
 history.pop();const last=history[history.length-1],c=cls(last.classId);if(!c)return;
 $('p_class').value=c.id;$('p_class').dispatchEvent(new Event('change',{bubbles:true}));
 $('p_level').value=last.baseLevel||'';$('p_joblevel').value=last.jobLevel||'';
 $('p_level').dispatchEvent(new Event('input',{bubbles:true}));$('p_joblevel').dispatchEvent(new Event('input',{bubbles:true}));
 if($('mynClassSearch'))$('mynClassSearch').value=c.nome;
 save();window.saveChar?.();options();renderHistory();
}
function init(){if(!window.DB?.classes?.length)return;inject();}
const status=$('dbstatus');if(status&&window.MutationObserver)new MutationObserver(init).observe(status,{childList:true,characterData:true,subtree:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.MynClassLineage={getClassIds:()=>history.map(x=>x.classId),getHistory:()=>history.slice(),refresh:()=>{restore(readCurrent());options();renderHistory();}};
})();
