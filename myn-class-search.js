/* Filtro de classe integrado diretamente ao cadastro do personagem. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
function install(){
 const select=$('p_class'),input=$('mynClassSearch'),list=$('mynClassMatches'),wrap=$('mynClassField');
 if(!select||!input||!list||!wrap||input.dataset.mynBound==='1')return;
 input.dataset.mynBound='1';
 const all=()=>Array.from(select.options).filter(o=>o.value).map(o=>({id:o.value,label:o.textContent.replace(/\s*\([^)]*\)\s*$/,'').trim()}));
 function choose(item){select.value=item.id;input.value=item.label;list.classList.add('hidden');select.dispatchEvent(new Event('change',{bubbles:true}));}
 function draw(){
  const q=norm(input.value);
  if(!q){list.classList.add('hidden');list.innerHTML='';return;}
  const found=all().filter(x=>norm(x.label).startsWith(q)||norm(x.id).startsWith(q)||norm(x.label).includes(q)).slice(0,20);
  list.innerHTML=found.length?found.map(x=>'<button type="button" class="listitem" data-class="'+x.id.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" style="width:100%;text-align:left;color:var(--txt);background:#101c2d;border-color:var(--line);margin:2px 0">'+x.label+'</button>').join(''):'<div class="tiny" style="padding:8px">Nenhuma classe encontrada.</div>';
  list.classList.remove('hidden');
  list.querySelectorAll('[data-class]').forEach(b=>b.addEventListener('click',()=>{const item=all().find(x=>x.id===b.dataset.class);if(item)choose(item);}));
 }
 input.addEventListener('input',draw);
 input.addEventListener('focus',draw);
 input.addEventListener('keydown',e=>{if(e.key==='Escape')list.classList.add('hidden');if(e.key==='Enter'){const first=list.querySelector('[data-class]');if(first){e.preventDefault();first.click();}}});
 select.addEventListener('change',()=>sync());
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))list.classList.add('hidden');});
 const sync=()=>{const item=all().find(x=>x.id===select.value);if(item)input.value=item.label;const job=$('p_joblevel'),cls=window.DB?.classes?.find(c=>c.id===select.value),max=Number(cls?.nivelClasseMax)||70;if(job){job.max=String(max);const level=Number(job.value);if(job.value&&(!Number.isInteger(level)||level<1||level>max)){job.value='';job.dispatchEvent(new Event('input',{bubbles:true}));}}};
 new MutationObserver(sync).observe(select,{childList:true});
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
window.addEventListener('load',install);
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(install).observe(status,{childList:true,characterData:true,subtree:true});
})();