/* MyN visual build catalog — source-backed builds, item sources and skill synergy. */
(function(){
'use strict';
const safe=v=>Array.isArray(v)?v:[],num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function item(id){return DB.itens.find(x=>String(x.id)===String(id))}
function skill(id){return DB.skills.find(x=>x.id===id)}
function sourceText(x){
 const drops=safe(x?.fontes?.drops).map(d=>d.nome+(safe(d.mapas).length?' · '+safe(d.mapas).map(m=>m.rotulo).join(', '):''));
 const shops=safe(x?.fontes?.lojas).map(s=>(s.loja||'Loja')+(s.preco?' · '+num(s.preco).toLocaleString('pt-BR')+' z':''));
 const missions=safe(x?.fontes?.missoes).map(m=>'Missão: '+m.titulo);
 return [...drops,...shops,...missions].join(' / ');
}
function phaseCard(p){
 const range=safe(p.niveis).join('–'),cl=DB.classes.find(c=>c.id===p.job);
 const attrs=p.atributos||{},bonus=p.bonusAtributos||{};
 const skills=safe(p.skills).map(s=>{const sk=skill(s.name);return (sk?.nome||s.name)+' Nv. '+num(s.level);});
 const gear=safe(p.equipamento).map(g=>{
  const it=item(g.id),cards=safe(g.cartasIds).map(id=>{const c=item(id);return c?(c.nome+' (ID '+id+')'):('ID '+id);});
  const minLevel=Math.max(num(g.nivelMin),num(it?.nivelMin)),maxValues=[num(g.nivelMax),num(it?.nivelMax)].filter(v=>v>0),maxLevel=maxValues.length?Math.min(...maxValues):0;
  const stats=it?'ATQ '+num(it.atk)+' · DEF '+num(it.def)+' · Peso '+num(it.peso)+' · encaixes '+num(it.encaixes)+' · nível '+(minLevel||'sem mínimo')+(maxLevel?'–'+maxLevel:''):'';
  const src=sourceText(it);
  return '<div class="result"><b>'+esc(g.slot||'Equipamento')+': '+esc(it?.nome||g.nome||('ID '+g.id))+'</b><div class="tiny">ID '+esc(g.id)+' · '+esc(it?.tipo||'')+' · '+esc(stats)+(it?.duasMaos?' · duas mãos':'')+'</div>'+(cards.length?'<div class="tiny">Cartas: '+esc(cards.join(', '))+'</div>':'')+(g.runas?'<div class="tiny">Runas: '+esc(g.runas)+'</div>':'')+(g.porque?'<div class="tiny">Nota: '+esc(g.porque)+'</div>':'')+(src?'<div class="tiny">Origem catalogada: '+esc(src)+'</div>':'')+'</div>';
 }).join('');
 const attrHtml=Object.entries(attrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('');
 const bonusHtml=Object.entries(bonus).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+' +'+esc(v)+'</span>').join('');
 return '<div class="result"><div class="row between"><b>'+esc(p.faseNome||p.fase||'Etapa')+' · níveis '+esc(range)+'</b><span class="pill">'+esc(cl?.nome||p.job||'Classe não informada')+'</span></div><div class="tiny">Nível base '+esc(p.nivelBase??'—')+' · nível de classe '+esc(p.nivelClasse??'—')+'</div><h4>Atributos base registrados</h4><div class="row" style="flex-wrap:wrap">'+attrHtml+'</div>'+(bonusHtml?'<h4>Bônus exibidos na ficha (origem não discriminada)</h4><div class="row" style="flex-wrap:wrap">'+bonusHtml+'</div>':'')+'<h4>Habilidades-alvo</h4><div class="tiny">'+esc(skills.join(' · ')||'Sem habilidades nesta montagem')+'</div><div class="tiny">Níveis de habilidade são metas da etapa; confirme nível de classe, pré-requisitos e saldo disponível no planejador antes de aplicar.</div><h4>Equipamentos e cartas</h4>'+(gear||'<div class="tiny">Sem equipamentos cadastrados.</div>')+'</div>';
}
function lordeSpearComparison(){
 const spears=DB.itens.filter(x=>x.tipo==='Arma'&&/^Lança/i.test(String(x.subtipo||''))&&safe(x.classesChave).includes('Lord_Knight')).sort((a,b)=>num(b.peso)-num(a.peso)||num(b.atk)-num(a.atk)||String(a.nome).localeCompare(String(b.nome),'pt-BR'));
 const rows=spears.map(x=>'<tr><td>'+esc(x.nome)+' <span class="tiny">#'+x.id+'</span></td><td>'+num(x.atk)+'</td><td>'+num(x.peso)+'</td><td>'+(x.duasMaos?'2 mãos':'1 mão')+'</td><td>'+num(x.encaixes)+'</td><td>'+num(x.nivelMin)+'</td><td>'+esc(safe(x.classes).join(', '))+'</td></tr>').join('');
 return '<h4>Comparativo de lanças do catálogo local</h4><p class="tiny">Valores e restrições apresentados diretamente dos registros locais. A indicação de uma ou duas mãos mostra se o equipamento permite manter um escudo; confira também o nível mínimo antes de escolher.</p><div class="tablewrap"><table><thead><tr><th>Lança / ID</th><th>ATQ</th><th>Peso</th><th>Mãos</th><th>Encaixes</th><th>Nv. mín.</th><th>Classes catalogadas</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
/* Build details modal: keeps the build list in place and scrolls details inside the dialog. */
let modalRoot=null,modalContent=null;
if(typeof document!=='undefined'&&document.body){
 const modalStyle=document.createElement('style');
 modalStyle.textContent=`
 #mynBuildModal{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(2,8,18,.78);backdrop-filter:blur(5px)}
 #mynBuildModal.open{display:flex}
 #mynBuildPanel{width:min(940px,100%);max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;background:#101c2d;border:1px solid #526783;border-radius:18px;box-shadow:0 24px 80px #000b}
 #mynBuildHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid #2b3b53;background:#17263b}
 #mynBuildHead strong{font-size:15px;color:#e8c16e}
 #mynBuildClose{padding:7px 12px;min-width:42px;font-size:20px;line-height:1}
 #mynBuildModalContent{overflow:auto;overscroll-behavior:contain;padding:14px;-webkit-overflow-scrolling:touch}
 #mynBuildModalContent h3{font-size:18px}
 #mynBuildModalContent h4{margin:14px 0 6px;color:#e8c16e}
 #mynBuildModalContent .result{margin-top:9px}
 body.myn-modal-open{overflow:hidden}
 @media(max-width:600px){#mynBuildModal{padding:0;align-items:flex-end}#mynBuildPanel{width:100%;max-height:94dvh;border-radius:18px 18px 0 0;border-bottom:0}#mynBuildHead{padding:12px 14px}#mynBuildModalContent{padding:12px}#mynBuildModalContent .tablewrap{max-width:100%}#mynBuildModalContent table{min-width:650px}}
 `;
 document.head.appendChild(modalStyle);
 modalRoot=document.createElement('div');modalRoot.id='mynBuildModal';
 modalRoot.innerHTML='<section id="mynBuildPanel" role="dialog" aria-modal="true" aria-label="Detalhes da build"><header id="mynBuildHead"><strong>DETALHES DA BUILD</strong><button id="mynBuildClose" type="button" class="secondary" aria-label="Fechar">×</button></header><div id="mynBuildModalContent"></div></section>';
 document.body.appendChild(modalRoot);modalContent=document.getElementById('mynBuildModalContent');
 function closeBuildModal(){modalRoot.classList.remove('open');document.body.classList.remove('myn-modal-open')}
 document.getElementById('mynBuildClose').addEventListener('click',closeBuildModal);
 modalRoot.addEventListener('click',e=>{if(e.target===modalRoot)closeBuildModal()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modalRoot.classList.contains('open'))closeBuildModal()});
}
function renderMtkGuide(g){
 if(!g)return '';
 const rows=(g.mvp||[]).map(x=>'<tr><td><b>'+esc(x.nome)+'</b></td><td>'+esc(x.brisa)+'</td><td>'+esc(x.semMvp)+'</td><td>'+esc(x.comMvp)+'</td><td>'+num(x.runasPrecisao)+'</td></tr>').join('');
 const elements=(g.brisaElemental||[]).map(x=>'<tr><td><b>'+esc(x.alvo)+'</b></td><td>'+esc(x.melhor)+'</td><td>'+esc(x.semMvp)+'</td><td>'+esc(x.comMvp)+'</td></tr>').join('');
 const foods=(g.comidas||[]).map(x=>x.atributo+' +'+x.bonus+' (ID '+x.id+')').join(' · ');
 const consumables=(g.consumiveis||[]).map(x=>'<li><b>'+esc(x.nome)+'</b>'+(x.id?' · ID '+esc(x.id):'')+(x.preco?' · '+num(x.preco).toLocaleString('pt-BR')+' z':'')+': '+esc(x.efeito)+'</li>').join('');
 const routine=(g.rotina||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
 const caveats=(g.ressalvas||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
 const c=g.cartasGerais||{},d=g.calculadora||{};
 return '<section class="result"><h3>Guia de execução — Mestre Taekwon</h3><div class="tiny">Fonte: '+esc(g.fonte||'')+'</div><h4>Atributos e comidas</h4><div class="row" style="flex-wrap:wrap">'+Object.entries(g.atributos||{}).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('')+'</div><p class="tiny">Comidas: '+esc(foods)+'</p><h4>Rotina e consumíveis</h4><ul>'+routine+consumables+'</ul><h4>Configuração de cartas</h4><p><b>Sem cartas de MVP:</b> '+esc(c.semMvp||'')+'</p><p><b>Com cartas de MVP:</b> '+esc(c.comMvp||'')+'</p><p class="tiny">'+esc(c.observacao||'')+'</p><h4>Brisa Leve por elemento do alvo</h4><div class="tablewrap"><table><thead><tr><th>Elemento</th><th>Brisa indicada</th><th>Sem cartas MVP</th><th>Com cartas MVP</th></tr></thead><tbody>'+elements+'</tbody></table></div><h4>Guia dos 37 MVPs</h4><p class="tiny">A coluna Precisão informa quantas runas lendárias de Precisão (+15 cada) o documento indica trocar no Chapéu de Magni e no Quatro-Olhos para alcançar 100% de acerto.</p><div class="tablewrap"><table><thead><tr><th>MVP</th><th>Brisa Leve</th><th>Livro sem cartas MVP</th><th>Livro com cartas MVP</th><th>Runas de Precisão</th></tr></thead><tbody>'+rows+'</tbody></table></div><h4>Resultados registrados na calculadora da Wiki</h4><div class="row" style="flex-wrap:wrap"><span class="pill">Base equilibrada: '+num(d.base?.dps).toLocaleString('pt-BR')+' DPS</span><span class="pill">Brisa Água: '+num(d.brisaAgua?.dps).toLocaleString('pt-BR')+' DPS</span><span class="pill">3 Tartarugas: '+num(d.tartarugasSemBrisa?.dps).toLocaleString('pt-BR')+' DPS</span></div><h4>Cuidados e limites</h4><ul>'+caveats+'</ul></section>';
}
window.showBuild=function(id){
 const b=DB.builds.find(x=>x.id===id);if(!b)return;
 const phases=DB.montagens.filter(p=>p.build===id).sort((a,b)=>num(a.niveis?.[0])-num(b.niveis?.[0]));
 const phaseHtml=phases.map(phaseCard).join('');
 const papel=safe(b.papel).map(x=>'<span class="pill">'+esc(x)+'</span>').join('');
 const pros=safe(b.pros).map(x=>'<li>'+esc(x)+'</li>').join('');
 const cons=safe(b.contras).map(x=>'<li>'+esc(x)+'</li>').join('');
 const tips=safe(b.dicas).map(x=>'<li>'+esc(x)+'</li>').join('');
 const finalAttrs=b.atributos?.final||{};
 const lordeExtra=b.classe==='Lord_Knight'?lordeSpearComparison():'';
 const mtkExtra=b.id==='Star_Gladiator/livro-farm'?renderMtkGuide(b.guia):'';
 (modalContent||$('buildDetail')).innerHTML='<div class="row between"><h3>'+esc(b.nome)+'</h3><span class="pill">'+esc(b.dificuldade||'Dificuldade não informada')+'</span></div><p>'+esc(b.resumo||'')+'</p><div class="row" style="flex-wrap:wrap">'+papel+'</div><div class="tiny">Classe: '+esc(DB.classes.find(c=>c.id===b.classe)?.nome||b.classe)+' · Custo indicado: '+esc(b.custo||'não informado')+' · '+phases.length+' etapa(s) catalogada(s)</div>'+(Object.keys(finalAttrs).length?'<h4>Atributos finais catalogados</h4><div class="row" style="flex-wrap:wrap">'+Object.entries(finalAttrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('')+'</div>':'')+(pros?'<h4>Pontos fortes</h4><ul>'+pros+'</ul>':'')+(cons?'<h4>Limitações descritas</h4><ul>'+cons+'</ul>':'')+(tips?'<h4>Análise e recomendações</h4><ul>'+tips+'</ul>':'')+lordeExtra+mtkExtra+'<h4>Progressão completa</h4>'+(phaseHtml||'<div class="notice">Não há montagens por fase vinculadas a esta build.</div>')+'<div class="notice">Dados exibidos diretamente do catálogo MyN. Recomendações e comparações são limitadas às informações cadastradas; valores teóricos não substituem teste de combate.</div>';
 if(modalRoot){modalRoot.classList.add('open');document.body.classList.add('myn-modal-open');modalContent.scrollTop=0;document.getElementById('mynBuildClose').focus();}
};
window.renderClassPresets=function(){
 const by={};DB.builds.forEach(b=>(by[b.classe]??=[]).push(b));
 $('classPresets').innerHTML=DB.classes.filter(c=>Number(c.grau)===2).map(c=>{
  const builds=by[c.id]||[];
  const cards=builds.map(b=>{
   const phases=DB.montagens.filter(p=>p.build===b.id).sort((a,b)=>num(a.niveis?.[0])-num(b.niveis?.[0]));
   const end=phases.find(p=>p.fase==='fim')||phases[phases.length-1];
   const gear=safe(end?.equipamento).map(g=>{const it=item(g.id);return (g.slot||'')+': '+(it?.nome||g.nome||g.id)}).join(' · ');
   return '<div class="result"><div class="row between"><b>'+esc(b.nome)+'</b><span class="pill">'+phases.length+' etapa(s)</span></div><div class="tiny">'+esc(b.resumo||'')+'</div><div class="tiny">Foco: '+esc(safe(b.papel).join(', ')||'não informado')+'</div><div class="tiny">Montagem: '+esc(gear||'não cadastrada')+'</div><button type="button" onclick="showBuild(\''+esc(b.id)+'\')">Ver build e todas as etapas</button></div>';
  }).join('');
  const note=builds.length===0?'Nenhuma build desta classe foi cadastrada na fonte atual.':builds.length<3?'A fonte possui '+builds.length+' build(s) para esta classe. Não foram inventadas opções para completar três.':'Todas as '+builds.length+' builds catalogadas desta classe estão listadas.';
  return '<div class="listitem"><div class="row between"><b>'+esc(c.nome)+'</b><span class="pill">'+builds.length+' build(s)</span></div>'+cards+'<div class="notice" style="margin-top:8px">'+esc(note)+'</div></div>';
 }).join('');
};
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>{if(DB.builds?.length)window.renderClassPresets()}).observe(status,{childList:true,characterData:true,subtree:true});
if(DB.builds?.length)window.renderClassPresets();
})();