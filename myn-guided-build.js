/* MyN Guided Build Finder — fluxo curto para escolher uma build sem navegar por várias telas. */
(function(){
'use strict';
const $=id=>document.getElementById(id), A=v=>Array.isArray(v)?v:[], N=v=>Number.isFinite(Number(v))?Number(v):0;
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let ready=false, selectedClass='', selectedGoal='level', selectedLevel=1, query='';
function styles(){
 if($('mynGuidedStyles'))return;
 const s=document.createElement('style');s.id='mynGuidedStyles';s.textContent=`
 #mynGuided .mg-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
 #mynGuided .mg-step{border:1px solid var(--line);background:#101c2d;border-radius:12px;padding:10px;min-width:0}
 #mynGuided .mg-step b{display:block;color:var(--gold);font-size:12px}
 #mynGuided .mg-step span{font-size:12px;color:var(--muted)}
 #mynGuided .mg-results{display:grid;gap:10px;margin-top:12px}
 #mynGuided .mg-build{border:1px solid var(--line);background:#101c2d;border-radius:14px;padding:13px}
 #mynGuided .mg-build.best{border-color:#b58b3e;box-shadow:inset 3px 0 #e8c16e}
 #mynGuided .mg-build h3{margin:0}
 #mynGuided .mg-meta{font-size:12px;color:var(--muted);margin:5px 0}
 #mynGuided .mg-tags{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
 #mynGuided .mg-tag{font-size:11px;border:1px solid var(--line);border-radius:99px;padding:3px 8px;color:var(--muted)}
 #mynGuided .mg-why{font-size:13px;margin:8px 0;color:#d9e5f5}
 #mynGuided .mg-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
 #mynGuided button:focus-visible,#mynGuided select:focus-visible,#mynGuided input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
 @media(max-width:600px){#mynGuided .mg-steps{grid-template-columns:1fr}#mynGuided .mg-step{display:flex;gap:9px;align-items:center}}
 `;document.head.appendChild(s);
}
function addUI(){
 if($('mynGuided'))return;
 const nav=$('nav');if(!nav)return;
 const btn=document.createElement('button');btn.type='button';btn.dataset.page='mynGuided';btn.textContent='Encontrar build';nav.appendChild(btn);
 const section=document.createElement('section');section.id='mynGuided';section.className='page';
 section.innerHTML=`
 <div class="card">
  <span class="pill gold">ASSISTENTE MYN</span>
  <h2 style="margin-top:8px">Encontre uma build sem se perder</h2>
  <p class="muted">Responda três coisas. O laboratório filtra somente builds cadastradas para a classe escolhida e mostra a etapa mais adequada ao seu nível.</p>
  <div class="mg-steps"><div class="mg-step"><b>1 · CLASSE</b><span>Não mistura builds de outras classes.</span></div><div class="mg-step"><b>2 · OBJETIVO</b><span>Ajuda a organizar as opções.</span></div><div class="mg-step"><b>3 · NÍVEL</b><span>Procura a etapa correspondente.</span></div></div>
  <div class="fields">
   <div class="field"><label for="mgClass">Sua classe</label><select id="mgClass"><option value="">Selecione uma classe</option></select></div>
   <div class="field"><label for="mgGoal">O que você quer fazer?</label><select id="mgGoal"><option value="level">Evoluir / upar</option><option value="farm">Farmar itens ou Zeny</option><option value="mvp">Enfrentar MVP / chefe</option><option value="party">Jogar em grupo</option><option value="survival">Sobreviver mais</option><option value="explore">Só quero conhecer as builds</option></select></div>
   <div class="field"><label for="mgLevel">Nível base atual</label><input id="mgLevel" type="number" min="1" max="999" value="1" inputmode="numeric"></div>
  </div>
  <div class="field" style="margin-top:10px"><label for="mgSearch">Filtrar pelo nome (opcional)</label><input id="mgSearch" type="search" placeholder="Ex.: lança, crítico, suporte…"></div>
  <div class="actions"><button id="mgFind" type="button">Encontrar builds</button><button id="mgUseCharacter" type="button" class="secondary">Usar personagem salvo</button></div>
  <div id="mgStatus" class="tiny" style="margin-top:9px" aria-live="polite">Escolha a classe para começar. Nenhuma configuração será salva sem sua ação.</div>
 </div>
 <div class="card"><div class="row between"><h2>Resultados</h2><span id="mgCount" class="pill">Aguardando seleção</span></div><div id="mgResults" class="mg-results"><div class="empty">As opções compatíveis aparecerão aqui.</div></div></div>`;
 const footer=document.querySelector('footer');if(footer)footer.parentNode.insertBefore(section,footer);else document.querySelector('.wrap')?.appendChild(section);
 btn.addEventListener('click',()=>window.go?.('mynGuided'));
 $('mgFind').addEventListener('click',find);
 $('mgClass').addEventListener('change',e=>{selectedClass=e.target.value;find();});
 $('mgGoal').addEventListener('change',e=>{selectedGoal=e.target.value;find();});
 $('mgLevel').addEventListener('input',e=>{selectedLevel=Math.max(1,Math.min(999,N(e.target.value)||1));});
 $('mgSearch').addEventListener('input',e=>{query=e.target.value;find();});
 $('mgUseCharacter').addEventListener('click',useCharacter);
 styles();populateClasses();
}
function populateClasses(){
 const sel=$('mgClass');if(!sel||!window.DB?.classes)return;
 const finals=A(DB.classes).filter(c=>N(c.grau)===2).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
 sel.innerHTML='<option value="">Selecione uma classe</option>'+finals.map(c=>'<option value="'+E(c.id)+'">'+E(c.nome)+'</option>').join('');
 const p=character();if(p?.class&&finals.some(c=>c.id===p.class)){sel.value=p.class;selectedClass=p.class;$('mgLevel').value=N(p.level)||1;selectedLevel=N(p.level)||1;}
}
function character(){try{const p=JSON.parse(localStorage.getItem('rocl_char')||'null');if(p)return p;}catch(_){};try{const a=JSON.parse(localStorage.getItem('myn_characters_v1')||'[]'),n=localStorage.getItem('myn_active_nick');return A(a).find(x=>norm(x.name)===norm(n))||a[0]||null;}catch(_){return null;}}
function useCharacter(){const p=character();if(!p){$('mgStatus').textContent='Nenhum personagem salvo foi encontrado. Preencha os três campos manualmente.';return;}selectedClass=p.class||'';selectedLevel=Math.max(1,N(p.level)||1);$('mgClass').value=selectedClass;$('mgLevel').value=selectedLevel;$('mgStatus').textContent='Dados carregados de '+(p.name||'seu personagem')+'. Confira classe e nível antes de escolher.';find();}
function phaseAt(build,level){
 const ps=A(DB.montagens).filter(p=>p.build===build.id).sort((a,b)=>N(a.niveis?.[0])-N(b.niveis?.[0]));
 if(!ps.length)return {phase:null,exact:false};
 const exact=ps.find(p=>level>=N(p.niveis?.[0])&&level<=N(p.niveis?.[1]));
 if(exact)return {phase:exact,exact:true};
 return {phase:ps.slice().sort((a,b)=>Math.min(Math.abs(level-N(a.niveis?.[0])),Math.abs(level-N(a.niveis?.[1])))-Math.min(Math.abs(level-N(b.niveis?.[0])),Math.abs(level-N(b.niveis?.[1]))))[0],exact:false};
}
function goalMatch(b){
 const hay=norm([b.nome,b.resumo,b.descricao,A(b.papel).join(' '),A(b.tags).join(' ')].join(' '));
 const terms={level:['nivel','level','exp','evolucao','up'],farm:['farm','zeny','drop','coleta'],mvp:['mvp','chefe','boss'],party:['suporte','party','grupo','buff'],survival:['tank','defesa','sobrevivencia','resistencia'],explore:[]}[selectedGoal]||[];
 return terms.length?terms.some(t=>hay.includes(t)):true;
}
function explain(b,phase,exact){
 const reasons=['Classe correspondente'];
 reasons.push(exact?'Há etapa cadastrada que cobre seu nível':'Mostra a etapa cadastrada mais próxima do seu nível');
 if(goalMatch(b)&&selectedGoal!=='explore')reasons.push('Nome/descrição contém indicação relacionada ao objetivo');
 return reasons;
}
function find(){
 if(!window.DB?.builds||!$('mgResults'))return;
 selectedClass=$('mgClass').value||selectedClass;selectedGoal=$('mgGoal').value||selectedGoal;selectedLevel=Math.max(1,Math.min(999,N($('mgLevel').value)||1));query=$('mgSearch').value||'';
 if(!selectedClass){$('mgStatus').textContent='Selecione sua classe para ver resultados corretos.';$('mgCount').textContent='0 builds';$('mgResults').innerHTML='<div class="empty">Escolha uma classe acima.</div>';return;}
 const all=A(DB.builds).filter(b=>b.classe===selectedClass).map(b=>{const r=phaseAt(b,selectedLevel);return {b,phase:r.phase,exact:r.exact,goal:goalMatch(b)};});
 const filtered=all.filter(x=>(!query||norm(x.b.nome+' '+x.b.resumo+' '+x.b.descricao).includes(norm(query)))&&(selectedGoal==='explore'||x.goal));
 filtered.sort((a,b)=>Number(b.exact)-Number(a.exact)||Number(b.goal)-Number(a.goal)||String(a.b.nome).localeCompare(String(b.b.nome),'pt-BR'));
 const cls=A(DB.classes).find(c=>c.id===selectedClass);
 $('mgStatus').textContent=filtered.length?'Exibindo somente '+cls?.nome+'; etapa comparada com nível '+selectedLevel+'.':'Não há builds que correspondam aos filtros atuais. Remova a busca ou escolha “Só quero conhecer as builds”.';
 $('mgCount').textContent=filtered.length+' de '+all.length+' builds';
 $('mgResults').innerHTML=filtered.map((x,i)=>{
  const p=x.phase,gear=A(p?.equipamento),skills=A(p?.skills),attrs=p?.atributos||{};
  const tags=Object.entries(attrs).filter(([,v])=>N(v)>0).map(([k,v])=>'<span class="mg-tag">'+E(k.toUpperCase())+' '+E(v)+'</span>').join('');
  const skillText=skills.slice(0,5).map(s=>{const sk=A(DB.skills).find(y=>y.id===s.name);return (sk?.nome||s.name)+' Nv. '+s.level;});
  const itemText=gear.slice(0,6).map(g=>{const it=A(DB.itens).find(y=>String(y.id)===String(g.id));return (g.slot||'Item')+': '+(it?.nome||g.nome||'ID '+g.id);});
  return '<article class="mg-build '+(i===0?'best':'')+'"><div class="row between"><h3>'+(i===0&&x.exact?'★ ':'')+E(x.b.nome)+'</h3><span class="pill">'+(x.exact?'Nível compatível':'Etapa aproximada')+'</span></div><div class="mg-meta">'+E(cls?.nome||selectedClass)+' · '+E(p?.faseNome||p?.fase||'Etapa não cadastrada')+' · níveis '+E(A(p?.niveis).join('–')||'não informados')+'</div><div class="mg-tags">'+tags+'</div>'+(x.b.resumo?'<p class="mg-why">'+E(x.b.resumo)+'</p>':'')+'<div class="mg-why"><b>Por que aparece:</b> '+E(explain(x.b,p,x.exact).join(' · '))+'</div>'+(skillText.length?'<div class="mg-meta"><b>Habilidades:</b> '+E(skillText.join(' · '))+'</div>':'<div class="mg-meta">Habilidades não detalhadas nesta etapa.</div>')+(itemText.length?'<div class="mg-meta"><b>Equipamentos:</b> '+E(itemText.join(' · '))+'</div>':'<div class="mg-meta">Equipamentos não detalhados nesta etapa.</div>')+'<div class="mg-actions"><button type="button" data-open="'+E(x.b.id)+'">Ver detalhes e mudanças</button><button type="button" class="secondary" data-calc="'+E(x.b.id)+'">Simular esta build</button></div></article>';
 }).join('')||'<div class="empty">Nenhuma build cadastrada para esta combinação. O laboratório não vai sugerir build de outra classe nem inventar uma.</div>';
 $('mgResults').querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{if(window.showBuild)window.showBuild(b.dataset.open);else window.go?.('builds');}));
 $('mgResults').querySelectorAll('[data-calc]').forEach(b=>b.addEventListener('click',()=>{const x=A(DB.builds).find(v=>v.id===b.dataset.calc);window.go?.('calculator');if(x&&$('calcClass')){$('calcClass').value=x.classe;$('calcClass').dispatchEvent(new Event('change'));setTimeout(()=>{if($('calcBuild')){$('calcBuild').value=x.id;window.loadBuildCalc?.();}},0);}}));
}
function init(){
 if(ready||!window.DB?.classes?.length||!window.DB?.builds)return;
 ready=true;addUI();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
const status=$('dbstatus');if(status&&window.MutationObserver)new MutationObserver(init).observe(status,{childList:true,characterData:true,subtree:true});
window.addEventListener('load',init);
})();
