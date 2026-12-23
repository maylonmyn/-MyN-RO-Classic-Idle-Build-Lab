/* Campo de classe com busca por digitação e sugestões imediatas. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
function install(){
 const select=$('p_class');if(!select||$('mynClassSearch'))return;
 const wrap=document.createElement('div');wrap.className='field';wrap.style.position='relative';wrap.innerHTML='<label for="mynClassSearch">Classe — digite para filtrar</label><input id="mynClassSearch" type="search" autocomplete="off" placeholder="Comece a digitar o nome da classe…"><div id="mynClassMatches" class="list hidden" style="position:absolute;z-index:20;top:100%;left:0;right:0;max-height:240px;overflow:auto;background:#101c2d;border:1px solid var(--line);border-radius:10px;padding:6px"></div>';
 select.parentElement.insertBefore(wrap,select);select.style.display='none';select.setAttribute('aria-hidden','true');
 const input=$('mynClassSearch'),list=$('mynClassMatches');
 const all=()=>Array.from(select.options).filter(o=>o.value).map(o=>({id:o.value,label:o.textContent.replace(/\s*\([^)]*\)\s*$/,'').trim(),full:o.textContent}));
 function choose(item){select.value=item.id;input.value=item.label;list.classList.add('hidden');select.dispatchEvent(new Event('change',{bubbles:true}));}
 function draw(){
  const q=norm(input.value);if(!q){list.classList.add('hidden');list.innerHTML='';return;}
  const found=all().filter(x=>norm(x.label).startsWith(q)||norm(x.id).startsWith(q)||norm(x.label).includes(q)).slice(0,12);
  list.innerHTML=found.length?found.map(x=>'<button type="button" class="listitem" data-class="'+x.id.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" style="width:100%;text-align:left;color:var(--txt);background:#101c2d;border-color:var(--line);margin:2px 0">'+x.label+'</button>').join(''):'<div class="tiny" style="padding:8px">Nenhuma classe encontrada.</div>';
  list.classList.remove('hidden');
  list.querySelectorAll('[data-class]').forEach(b=>b.addEventListener('click',()=>{const x=all().find(y=>y.id===b.dataset.class);if(x)choose(x);}));
 }
 input.addEventListener('input',draw);
 input.addEventListener('focus',draw);
 input.addEventListener('keydown',e=>{if(e.key==='Escape')list.classList.add('hidden');if(e.key==='Enter'){const first=list.querySelector('[data-class]');if(first){e.preventDefault();first.click();}}});
 select.addEventListener('change',()=>{const x=all().find(y=>y.id===select.value);if(x)input.value=x.label;});
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))list.classList.add('hidden');});
 const sync=()=>{const x=all().find(y=>y.id===select.value);if(x)input.value=x.label;};
 new MutationObserver(()=>{if(select.value)sync();}).observe(select,{childList:true});
 sync();
}
window.addEventListener('load',()=>{install();setTimeout(install,300);});
const status=$('dbstatus');if(status&&window.MutationObserver)new MutationObserver(()=>install()).observe(status,{childList:true,characterData:true,subtree:true});
})();
