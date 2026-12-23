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
  const stats=it?'ATQ '+num(it.atk)+' · DEF '+num(it.def)+' · Peso '+num(it.peso)+' · encaixes '+num(it.encaixes)+' · nível '+num(it.nivelMin):'';
  const src=sourceText(it);
  return '<div class="result"><b>'+esc(g.slot||'Equipamento')+': '+esc(it?.nome||g.nome||('ID '+g.id))+'</b><div class="tiny">ID '+esc(g.id)+' · '+esc(it?.tipo||'')+' · '+esc(stats)+(it?.duasMaos?' · duas mãos':'')+'</div>'+(cards.length?'<div class="tiny">Cartas: '+esc(cards.join(', '))+'</div>':'')+(src?'<div class="tiny">Origem catalogada: '+esc(src)+'</div>':'')+'</div>';
 }).join('');
 const attrHtml=Object.entries(attrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('');
 const bonusHtml=Object.entries(bonus).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+' +'+esc(v)+'</span>').join('');
 return '<div class="result"><div class="row between"><b>'+esc(p.faseNome||p.fase||'Etapa')+' · níveis '+esc(range)+'</b><span class="pill">'+esc(cl?.nome||p.job||'Classe não informada')+'</span></div><div class="tiny">Nível base '+esc(p.nivelBase??'—')+' · nível de classe '+esc(p.nivelClasse??'—')+'</div><h4>Atributos base registrados</h4><div class="row" style="flex-wrap:wrap">'+attrHtml+'</div>'+(bonusHtml?'<h4>Bônus exibidos na ficha (origem não discriminada)</h4><div class="row" style="flex-wrap:wrap">'+bonusHtml+'</div>':'')+'<h4>Habilidades-alvo</h4><div class="tiny">'+esc(skills.join(' · ')||'Sem habilidades nesta montagem')+'</div><h4>Equipamentos e cartas</h4>'+(gear||'<div class="tiny">Sem equipamentos cadastrados.</div>')+'</div>';
}
function lordeSpearComparison(){
 const spears=DB.itens.filter(x=>x.tipo==='Arma'&&/^Lança/i.test(String(x.subtipo||''))&&safe(x.classes).includes('Lorde')).sort((a,b)=>num(b.peso)-num(a.peso)||num(b.atk)-num(a.atk)||String(a.nome).localeCompare(String(b.nome),'pt-BR'));
 const rows=spears.map(x=>{
  const one=!x.duasMaos,weightPart=num(x.peso)*14;
  let note='';
  if(x.id===1422)note='Opção da montagem solo: uma mão, preserva escudo. Ignorar DEF de Brutos é redundante na Espiral.';
  else if(x.id===1484)note='Maior peso catalogado; duas mãos, sem escudo, VelATQ −10%, nível 70.';
  else if(x.id===1417)note='Uma mão; FOR +1, DES +1, INT +2; nível 71.';
  else if(x.id===1474)note='Duas mãos; +10% contra Chefes e bônus contra Dragões; peso 200.';
  else if(x.id===1477)note='Duas mãos; +20% contra Sombrio, Demônio e Morto-Vivo; peso 200.';
  else if(x.id===1478)note='Duas mãos; ignora DEF, mas a Espiral já ignora DEF; +10% contra Humanoides.';
  else if(x.id===1471)note='Duas mãos; FOR +3 e propriedade Fogo; peso 350.';
  else if(x.id===1413)note='Uma mão; Precisão +30 e propriedade Vento; peso 50.';
  else if(x.id===1420)note='Uma mão; propriedade Sagrado; peso 100.';
  else if(x.id===1421)note='Uma mão; +20% contra Humanoides; peso 90.';
  const lock=num(x.nivelMin)>65?' · requer nível '+num(x.nivelMin):'';
  return '<tr><td>'+esc(x.nome)+' <span class="tiny">#'+x.id+'</span></td><td>'+num(x.atk)+'</td><td><b>'+num(x.peso)+'</b></td><td>'+(one?'1 mão':'2 mãos')+'</td><td>'+num(x.encaixes)+'</td><td>'+num(x.nivelMin)+'</td><td>'+weightPart.toLocaleString('pt-BR')+'</td><td>'+esc(note)+(lock?'<span class="tiny">'+esc(lock)+'</span>':'')+'</td></tr>';
 }).join('');
 return '<h4>Comparativo de todas as lanças do catálogo para Lorde</h4><p class="tiny">Perfurar em Espiral Nv. 5: a parcela do peso nos cinco golpes é 14 × peso da arma. A coluna é apenas a contribuição do peso antes da FOR, tamanho do alvo, refino e multiplicadores de cartas/elemento; não é dano final.</p><div class="tablewrap"><table><thead><tr><th>Lança / ID</th><th>ATQ</th><th>Peso</th><th>Mãos</th><th>Slots</th><th>Nv. mín.</th><th>Peso × 14</th><th>Observação</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="notice">Conclusão prática: Lança de Caça é o compromisso de MVP solo porque mantém o escudo com Alice. Pilares vence na contribuição de peso da Espiral, mas exige duas mãos e remove o escudo; é a alternativa de dano quando a sobrevivência puder ser coberta pelo grupo.</div>';
}
function lordeSkillNotes(){
 return '<h4>Sinergia e pré-requisitos — conferidos na base MyN</h4><ul><li><b>Perfurar em Espiral 5:</b> Perícia com Lança 10, Perfurar 5, Estocada 5 e Montaria 1. Causa cinco golpes; MVP não sofre a imobilização.</li><li><b>Lâmina de Aura 5:</b> exige Golpe Fulminante 5, Impacto Explosivo 5 e Perícia com Espada de Duas Mãos 5. Soma +100 por golpe em várias habilidades físicas, mas a descrição MyN exclui expressamente Perfurar em Espiral. Não é um buff de Espiral.</li><li><b>Dedicação 5:</b> exige Aumentar Recuperação de HP 5, Perícia com Lança 5 e Montaria 1. Dá +50 Precisão e ativa Vigor, mas reduz DEF em 25%. O bônus de ATQ não entra na base da Espiral, que usa peso e FOR e só soma o refino da arma.</li><li><b>Perícia com Lança 10:</b> requisito da Espiral; seu bônus de ATQ não soma no dano desta habilidade.</li><li><b>Aparar Golpe / Rapidez com Duas Mãos:</b> habilidades de Espada de Duas Mãos, incompatíveis com a rotação de lança.</li><li><b>Golpe Traumático:</b> falha contra Chefes. <b>Frenesi:</b> requer nível de classe 50 e impede usar habilidades e itens enquanto ativo; não usar como rotina de Idle.</li></ul>';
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
window.showBuild=function(id){
 const b=DB.builds.find(x=>x.id===id);if(!b)return;
 const phases=DB.montagens.filter(p=>p.build===id).sort((a,b)=>num(a.niveis?.[0])-num(b.niveis?.[0]));
 const phaseHtml=phases.map(phaseCard).join('');
 const papel=safe(b.papel).map(x=>'<span class="pill">'+esc(x)+'</span>').join('');
 const pros=safe(b.pros).map(x=>'<li>'+esc(x)+'</li>').join('');
 const cons=safe(b.contras).map(x=>'<li>'+esc(x)+'</li>').join('');
 const tips=safe(b.dicas).map(x=>'<li>'+esc(x)+'</li>').join('');
 const finalAttrs=b.atributos?.final||{};
 const lordeExtra=b.classe==='Lord_Knight'?lordeSpearComparison()+lordeSkillNotes():'';
 (modalContent||$('buildDetail')).innerHTML='<div class="row between"><h3>'+esc(b.nome)+'</h3><span class="pill">'+esc(b.dificuldade||'Dificuldade não informada')+'</span></div><p>'+esc(b.resumo||'')+'</p><div class="row" style="flex-wrap:wrap">'+papel+'</div><div class="tiny">Classe: '+esc(DB.classes.find(c=>c.id===b.classe)?.nome||b.classe)+' · Custo indicado: '+esc(b.custo||'não informado')+' · '+phases.length+' etapa(s) catalogada(s)</div>'+(Object.keys(finalAttrs).length?'<h4>Atributos finais catalogados</h4><div class="row" style="flex-wrap:wrap">'+Object.entries(finalAttrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('')+'</div>':'')+(pros?'<h4>Pontos fortes</h4><ul>'+pros+'</ul>':'')+(cons?'<h4>Limitações descritas</h4><ul>'+cons+'</ul>':'')+(tips?'<h4>Análise e recomendações</h4><ul>'+tips+'</ul>':'')+lordeExtra+'<h4>Progressão completa</h4>'+(phaseHtml||'<div class="notice">Não há montagens por fase vinculadas a esta build.</div>')+'<div class="notice">Dados exibidos diretamente do catálogo MyN. Recomendações e comparações são limitadas às informações cadastradas; valores teóricos não substituem teste de combate.</div>';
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