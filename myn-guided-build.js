/* MyN Guided Build Finder — duas opções por função, com progressão do nível atual ao alvo. */
(function(){
'use strict';
const $=id=>document.getElementById(id), A=v=>Array.isArray(v)?v:[], N=v=>Number.isFinite(Number(v))?Number(v):0;
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let ready=false,selectedClass='',selectedRole='damage',selectedCurrent=1,selectedTarget=99,query='';
const SUPPORT=/(suporte|buff|can[cç][aã]o|dan[cç]a|proteger aliados|cura em grupo|apoio em grupo)/i;
const DAMAGE=/(dano|ataque|cr[ií]tico|[áa]rea|m[aá]gico|f[ií]sico|flechas|alvo [uú]nico|rajada)/i;
function styles(){
 if($('mynGuidedStyles'))return;
 const s=document.createElement('style');s.id='mynGuidedStyles';s.textContent=`
 #mynGuided .mg-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}
 #mynGuided .mg-step{border:1px solid var(--line);background:#101c2d;border-radius:12px;padding:10px;min-width:0}
 #mynGuided .mg-step b{display:block;color:var(--gold);font-size:12px}
 #mynGuided .mg-step span{font-size:12px;color:var(--muted)}
 #mynGuided .mg-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
 #mynGuided .mg-build{border:1px solid var(--line);background:#101c2d;border-radius:14px;padding:13px;min-width:0}
 #mynGuided .mg-build.best{border-color:#b58b3e;box-shadow:inset 3px 0 #e8c16e}
 #mynGuided .mg-build h3{margin:0}
 #mynGuided .mg-meta{font-size:12px;color:var(--muted);margin:5px 0}
 #mynGuided .mg-tags{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
 #mynGuided .mg-tag{font-size:11px;border:1px solid var(--line);border-radius:99px;padding:3px 8px;color:var(--muted)}
 #mynGuided .mg-why{font-size:13px;margin:8px 0;color:#d9e5f5}
 #mynGuided .mg-phase{padding:9px;border:1px solid var(--line);border-radius:10px;margin-top:8px;background:#0c1726}
 #mynGuided .mg-phase b{display:block;font-size:12px;color:var(--gold)}
 #mynGuided .mg-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
 #mynGuided button:focus-visible,#mynGuided select:focus-visible,#mynGuided input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
 @media(max-width:680px){#mynGuided .mg-steps{grid-template-columns:repeat(2,minmax(0,1fr))}#mynGuided .mg-results{grid-template-columns:1fr}}
 `;document.head.appendChild(s);
}
function addUI(){
 if($('mynGuided'))return;
 const nav=$('nav');if(!nav)return;
 const btn=document.createElement('button');btn.type='button';btn.dataset.page='mynGuided';btn.textContent='Encontrar build';nav.appendChild(btn);
 const section=document.createElement('section');section.id='mynGuided';section.className='page';
 section.innerHTML=`
 <div class="card">
  <span class="pill gold">ASSISTENTE MYN · DUAS ROTAS</span>
  <h2 style="margin-top:8px">Monte sua build do agora até o nível final</h2>
  <p class="muted">Informe sua classe, nível atual, objetivo final e função. O laboratório compara as etapas cadastradas e apresenta até duas opções da mesma classe e função.</p>
  <div class="mg-steps"><div class="mg-step"><b>1 · CLASSE</b><span>Somente builds da sua classe.</span></div><div class="mg-step"><b>2 · NÍVEL ATUAL</b><span>O que você pode usar agora.</span></div><div class="mg-step"><b>3 · NÍVEL FINAL</b><span>Onde a build deve chegar.</span></div><div class="mg-step"><b>4 · FUNÇÃO</b><span>Full Suporte ou Full Dano.</span></div></div>
  <p class="muted" style="font-size:11px;margin:0">Se ainda estiver na primeira classe, escolha a evolução que pretende seguir. O nível do personagem será mantido como nível atual.</p>
  <div class="fields">
   <div class="field"><label for="mgClass">Classe final da build</label><select id="mgClass"><option value="">Selecione sua classe</option></select></div>
   <div class="field"><label for="mgLevel">Nível base atual</label><input id="mgLevel" type="number" min="1" max="99" value="1" inputmode="numeric"></div>
   <div class="field"><label for="mgTarget">Nível base final desejado</label><input id="mgTarget" type="number" min="1" max="99" value="99" inputmode="numeric"></div>
   <div class="field"><label for="mgRole">Como quer jogar?</label><select id="mgRole"><option value="damage">Full Dano</option><option value="support">Full Suporte</option></select></div>
  </div>
  <div class="field" style="margin-top:10px"><label for="mgSearch">Filtrar pelo nome (opcional)</label><input id="mgSearch" type="search" placeholder="Ex.: arco, cura, canção…"></div>
  <div class="actions"><button id="mgFind" type="button">Gerar minhas duas opções</button><button id="mgUseCharacter" type="button" class="secondary">Usar personagem salvo</button></div>
  <div id="mgStatus" class="tiny" style="margin-top:9px" aria-live="polite">Preencha os níveis e escolha sua função. Nenhuma ficha será alterada.</div>
 </div>
 <div class="card"><div class="row between"><h2>Suas opções</h2><span id="mgCount" class="pill">Aguardando seleção</span></div><div id="mgResults" class="mg-results"><div class="empty">As duas opções aparecerão aqui.</div></div></div>`;
 const footer=document.querySelector('footer');if(footer)footer.parentNode.insertBefore(section,footer);else document.querySelector('.wrap')?.appendChild(section);
 btn.addEventListener('click',()=>window.go?.('mynGuided'));
 $('mgFind').addEventListener('click',find);
 $('mgClass').addEventListener('change',e=>{selectedClass=e.target.value;find();});
 $('mgRole').addEventListener('change',e=>{selectedRole=e.target.value;find();});
 $('mgLevel').addEventListener('input',()=>{selectedCurrent=clamp($('mgLevel').value);});
 $('mgTarget').addEventListener('input',()=>{selectedTarget=clamp($('mgTarget').value);});
 $('mgSearch').addEventListener('input',e=>{query=e.target.value;find();});
 $('mgUseCharacter').addEventListener('click',useCharacter);
 styles();populateClasses();
}
function clamp(v){const n=N(v);return Number.isInteger(n)&&n>=1&&n<=99?n:1;}
function safeCharacterLevel(v){const n=N(v);return Number.isInteger(n)&&n>=1&&n<=99?n:1;}
function populateClasses(){
 const sel=$('mgClass');if(!sel||!window.DB?.classes)return;
 const finals=A(DB.classes).filter(c=>N(c.grau)===2).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
 sel.innerHTML='<option value="">Selecione uma classe</option>'+finals.map(c=>'<option value="'+E(c.id)+'">'+E(c.nome)+'</option>').join('');
 const p=character();if(p){$('mgLevel').value=safeCharacterLevel(p.level);selectedCurrent=safeCharacterLevel(p.level);const final=finals.find(c=>c.id===p.class);if(final){sel.value=final.id;selectedClass=final.id;}else{$('mgStatus').textContent='Nível de '+(p.name||'seu personagem')+' carregado. Escolha a classe final que pretende seguir.';}}
}
function character(){let a=[];try{a=JSON.parse(localStorage.getItem('myn_characters_v1')||'[]');if(!Array.isArray(a))a=[];}catch(_){}const n=localStorage.getItem('myn_active_nick')||'';const active=A(a).find(x=>norm(x.name)===norm(n));if(active)return active;try{const p=JSON.parse(localStorage.getItem('rocl_char')||'null');if(p)return p;}catch(_){}return a[0]||null;}
function useCharacter(){const p=character();if(!p){$('mgStatus').textContent='Nenhum personagem salvo. Preencha classe e níveis manualmente.';return;}const finals=A(DB.classes).filter(c=>N(c.grau)===2);const final=finals.find(c=>c.id===p.class);selectedClass=final?.id||'';selectedCurrent=safeCharacterLevel(p.level);$('mgClass').value=selectedClass;$('mgLevel').value=selectedCurrent;$('mgTarget').value=Math.max(selectedCurrent,99);selectedTarget=Number($('mgTarget').value);$('mgStatus').textContent='Nível carregado de '+(p.name||'seu personagem')+'. '+(final?'Defina o nível final e a função desejada.':'Escolha a classe final que pretende seguir; a classe atual não será presumida.');find();}
function phaseAt(build,level){
 const ps=A(DB.montagens).filter(p=>p.build===build.id).sort((a,b)=>N(a.niveis?.[0])-N(b.niveis?.[0]));
 if(!ps.length)return {phase:null,exact:false};
 const exact=ps.find(p=>level>=N(p.niveis?.[0])&&level<=N(p.niveis?.[1]));
 if(exact)return {phase:exact,exact:true};
 return {phase:ps.slice().sort((a,b)=>distanceToRange(level,a.niveis)-distanceToRange(level,b.niveis))[0],exact:false};
}
function distanceToRange(level,range){const lo=N(range?.[0]),hi=N(range?.[1]);return level<lo?lo-level:level>hi?level-hi:0;}
function roleMatch(b){
 const text=[b.nome,b.resumo,b.descricao,A(b.papel).join(' '),A(b.tags).join(' ')].join(' ');
 if(selectedRole==='support')return SUPPORT.test(text);
 return DAMAGE.test(text)&&!(/suporte em grupo/i.test(text)&&!/(dano|ataque|cr[ií]tico|[áa]rea|m[aá]gico|f[ií]sico|flechas|rajada)/i.test(text));
}
function roleLabel(){return selectedRole==='support'?'Full Suporte':'Full Dano';}
function rankBuild(b){
 const now=phaseAt(b,selectedCurrent),end=phaseAt(b,selectedTarget);
 const roles=A(b.papel).join(' ');
 const explicitSupport=SUPPORT.test(roles+' '+(b.resumo||''));
 const explicitDamage=DAMAGE.test(roles+' '+(b.resumo||''));
 let score=(now.exact?30:0)+(end.exact?30:0);
 if(selectedRole==='support')score+=explicitSupport?30:0;
 else score+=explicitDamage?20:0;
 const currentGearTotal=now.phase?A(now.phase.equipamento).length:0;
 const currentGearUsable=now.phase?A(now.phase.equipamento).filter(g=>gearEligibility(g,now.phase,selectedCurrent).usable).length:0;
 if(now.phase&&end.phase&&now.phase.id===end.phase.id)score+=5;
 score+=currentGearUsable*2;
 if(selectedTarget>=selectedCurrent)score+=5;
 return {b,now,end,score,explicitSupport,explicitDamage,currentGearUsable,currentGearTotal};
}
function gearEligibility(g,phase,level){
 const it=A(DB.itens).find(y=>String(y.id)===String(g.id));
 if(!it)return {usable:false,reason:'Item ausente do catálogo; requisito não confirmado.'};
 const required=Math.max(N(g.nivelMin),N(it.nivelMin));
 const maximums=[N(g.nivelMax),N(it.nivelMax)].filter(v=>v>0),maximum=maximums.length?Math.min(...maximums):0;
 const job=phase?.job||phase?.classe||selectedClass;
 const classes=A(it.classesChave);
 if(!classes.length||!classes.includes(job))return {usable:false,reason:'Classe '+(job||'atual')+' não confirmada para este item.'};
 if(N(level)<required)return {usable:false,reason:'Requer nível base '+required+'.'};
 if(maximum&&N(level)>maximum)return {usable:false,reason:'Disponível somente até o nível base '+maximum+'.'};
 return {usable:true,reason:''};
}
function phaseSummary(r,which){
 const x=which==='now'?r.now:r.end,p=x.phase,level=which==='now'?selectedCurrent:selectedTarget;
 if(!p)return '<div class="mg-phase"><b>'+(which==='now'?'AGORA':'NÍVEL FINAL')+'</b>Não há montagem cadastrada.</div>';
 const gear=A(p.equipamento),skills=A(p.skills),attrs=p.atributos||{};
 const tags=Object.entries(attrs).filter(([,v])=>N(v)>0).map(([k,v])=>'<span class="mg-tag">'+E(k.toUpperCase())+' '+E(v)+'</span>').join('');
 const skillText=skills.slice(0,4).map(s=>{const sk=A(DB.skills).find(y=>y.id===s.name);return (sk?.nome||s.name)+' Nv. '+s.level;});
 const classified=gear.map(g=>({g,state:gearEligibility(g,p,level)}));
 const usable=classified.filter(x=>x.state.usable).map(({g})=>{const it=A(DB.itens).find(y=>String(y.id)===String(g.id));return (g.slot||'Item')+': '+it.nome;});
 const locked=classified.filter(x=>!x.state.usable).map(({g,state})=>{const it=A(DB.itens).find(y=>String(y.id)===String(g.id));return (g.slot||'Item')+': '+(it?.nome||g.nome||'ID '+g.id)+' — '+state.reason;});
 const refLevel=p.nivelBase??A(p.niveis)[1]??'não informado';
 return '<div class="mg-phase"><b>'+(which==='now'?'AGORA · Nv. '+selectedCurrent:'OBJETIVO · Nv. '+selectedTarget)+'</b><div class="mg-meta">'+E(p.faseNome||p.fase||'Etapa')+' · faixa cadastrada '+E(A(p.niveis).join('–')||'não informada')+(x.exact?' · nível coberto':' · etapa mais próxima')+'</div>'+(tags?'<div class="mg-meta"><b>Atributos registrados na etapa (referência Nv. '+E(refLevel)+'):</b></div><div class="mg-tags">'+tags+'</div>':'')+(skillText.length?'<div class="mg-meta"><b>Habilidades planejadas para a etapa:</b> '+E(skillText.join(' · '))+'</div>':'<div class="mg-meta">Habilidades não detalhadas nesta etapa.</div>')+'<div class="mg-meta">Níveis de habilidade são metas da etapa; confirme nível de classe, pré-requisitos e saldo de pontos no planejador antes de aplicar.</div>'+(usable.length?'<div class="mg-meta"><b>Equipamentos utilizáveis neste nível:</b> '+E(usable.join(' · '))+'</div>':'<div class="mg-meta"><b>Nenhum equipamento confirmado como utilizável neste nível.</b></div>')+(locked.length?'<div class="mg-meta"><b>Futuros ou não confirmados (não considerar equipáveis agora):</b> '+E(locked.join(' · '))+'</div>':'')+'</div>';
}
function find(){
 if(!window.DB?.builds||!$('mgResults'))return;
 selectedClass=$('mgClass').value||selectedClass;selectedRole=$('mgRole').value||selectedRole;
 selectedCurrent=clamp($('mgLevel').value);selectedTarget=clamp($('mgTarget').value);query=$('mgSearch').value||'';
 if(selectedTarget<selectedCurrent){$('mgStatus').textContent='O nível final precisa ser igual ou maior que o nível atual.';$('mgCount').textContent='Dados inválidos';$('mgResults').innerHTML='<div class="notice">Corrija o nível final antes de gerar as opções.</div>';return;}
 if(!selectedClass){$('mgStatus').textContent='Selecione a classe para comparar as opções corretas.';$('mgCount').textContent='0 opções';$('mgResults').innerHTML='<div class="empty">Escolha sua classe acima.</div>';return;}
 const all=A(DB.builds).filter(b=>b.classe===selectedClass&&roleMatch(b)).map(rankBuild);
 const filtered=all.filter(x=>!query||norm(x.b.nome+' '+x.b.resumo+' '+x.b.descricao).includes(norm(query))).sort((a,b)=>b.score-a.score||String(a.b.nome).localeCompare(String(b.b.nome),'pt-BR')).slice(0,2);
 const cls=A(DB.classes).find(c=>c.id===selectedClass);
 $('mgStatus').textContent=filtered.length?'Opções de '+roleLabel()+' para '+cls?.nome+': compatibilidade com nível atual '+selectedCurrent+' e objetivo '+selectedTarget+'.':'A base atual não possui duas builds catalogadas para '+cls?.nome+' com perfil '+roleLabel()+'. Não vou misturar classes ou inventar uma build; confira as lacunas do catálogo.';
 $('mgCount').textContent=filtered.length+' opção(ões) encontradas';
 $('mgResults').innerHTML=filtered.map((x,i)=>{
  const b=x.b;
  return '<article class="mg-build '+(i===0?'best':'')+'"><div class="row between"><h3>'+(i===0?'★ Opção 1 · ':'Opção 2 · ')+E(b.nome)+'</h3><span class="pill">'+E(roleLabel())+'</span></div><div class="mg-meta">'+E(cls?.nome||selectedClass)+' · '+E(A(b.papel).join(' · ')||'Papel não especificado')+'</div>'+(b.resumo?'<p class="mg-why">'+E(b.resumo)+'</p>':'')+phaseSummary(x,'now')+phaseSummary(x,'end')+'<div class="mg-why"><b>Por que foi selecionada:</b> '+(x.now.exact?'tem etapa para o nível atual':'usa a etapa mais próxima do nível atual')+'; '+(x.end.exact?'tem etapa para o nível final':'usa a etapa mais próxima do nível final')+'; '+x.currentGearUsable+' de '+x.currentGearTotal+' equipamentos compatíveis com o nível atual.</div><div class="mg-actions"><button type="button" data-open="'+E(b.id)+'">Ver build e mudanças</button><button type="button" class="secondary" data-calc="'+E(b.id)+'">Simular build</button></div></article>';
 }).join('')||'<div class="empty">Nenhuma build desta função foi catalogada para esta classe. O catálogo não será completado com dados inventados.</div>';
 $('mgResults').querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{if(window.showBuild)window.showBuild(b.dataset.open);else window.go?.('builds');}));
 $('mgResults').querySelectorAll('[data-calc]').forEach(b=>b.addEventListener('click',()=>{const x=A(DB.builds).find(v=>v.id===b.dataset.calc);window.go?.('calculator');if(x&&$('calcClass')){$('calcClass').value=x.classe;$('calcClass').dispatchEvent(new Event('change'));setTimeout(()=>{if($('calcBuild')){$('calcBuild').value=x.id;window.loadBuildCalc?.();}},0);}}));
}
function init(){if(ready||!window.DB?.classes?.length||!window.DB?.builds)return;ready=true;addUI();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
const status=$('dbstatus');if(status&&window.MutationObserver)new MutationObserver(init).observe(status,{childList:true,characterData:true,subtree:true});
window.addEventListener('load',init);
window.MynGuidedBuild={refresh:find,phaseAt,roleMatch,gearEligibility,phaseSummary};
})();