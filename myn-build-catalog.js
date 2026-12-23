/* MyN visual build catalog — expands every source-backed build and phase. */
(function(){
'use strict';
const safe=v=>Array.isArray(v)?v:[],num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function item(id){return DB.itens.find(x=>String(x.id)===String(id))}
function skill(id){return DB.skills.find(x=>x.id===id)}
function phaseCard(p){
 const range=safe(p.niveis).join('–'),cl=DB.classes.find(c=>c.id===p.job);
 const attrs=p.atributos||{},skills=safe(p.skills).map(s=>{
  const sk=skill(s.name);return (sk?.nome||s.name)+' Nv. '+num(s.level);
 });
 const gear=safe(p.equipamento).map(g=>{
  const it=item(g.id),cards=safe(g.cartasIds).map(id=>{const c=item(id);return c?.nome||('ID '+id)});
  return '<div class="result"><b>'+esc(g.slot||'Equipamento')+': '+esc(it?.nome||g.nome||('ID '+g.id))+'</b><div class="tiny">ID '+esc(g.id)+' · '+esc(it?.tipo||'')+' · ATQ '+num(it?.atk)+' · DEF '+num(it?.def)+' · MATQ '+num(it?.matk)+' · encaixes '+num(it?.encaixes)+(it?.duasMaos?' · duas mãos':'')+'</div>'+(cards.length?'<div class="tiny">Cartas: '+esc(cards.join(', '))+'</div>':'')+'</div>';
 }).join('');
 return '<div class="result"><div class="row between"><b>'+esc(p.faseNome||p.fase||'Etapa')+' · níveis '+esc(range)+'</b><span class="pill">'+esc(cl?.nome||p.job||'Classe não informada')+'</span></div><div class="tiny">Nível base '+esc(p.nivelBase??'—')+' · nível de classe '+esc(p.nivelClasse??'—')+'</div><h4>Distribuição de atributos</h4><div class="row" style="flex-wrap:wrap">'+Object.entries(attrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('')+'</div><h4>Habilidades</h4><div class="tiny">'+esc(skills.join(' · ')||'Sem habilidades nesta montagem')+'</div><h4>Equipamentos e cartas</h4>'+ (gear||'<div class="tiny">Sem equipamentos cadastrados.</div>')+'</div>';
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
 $('buildDetail').innerHTML='<div class="row between"><h3>'+esc(b.nome)+'</h3><span class="pill">'+esc(b.dificuldade||'Dificuldade não informada')+'</span></div><p>'+esc(b.resumo||'')+'</p><div class="row" style="flex-wrap:wrap">'+papel+'</div><div class="tiny">Classe: '+esc(DB.classes.find(c=>c.id===b.classe)?.nome||b.classe)+' · Custo indicado: '+esc(b.custo||'não informado')+' · '+phases.length+' etapa(s) catalogada(s)</div>'+(Object.keys(finalAttrs).length?'<h4>Atributos finais catalogados</h4><div class="row" style="flex-wrap:wrap">'+Object.entries(finalAttrs).map(([k,v])=>'<span class="pill">'+esc(k.toUpperCase())+': '+esc(v)+'</span>').join('')+'</div>':'')+(pros?'<h4>Pontos fortes</h4><ul>'+pros+'</ul>':'')+(cons?'<h4>Limitações descritas</h4><ul>'+cons+'</ul>':'')+(tips?'<h4>Dicas do catálogo</h4><ul>'+tips+'</ul>':'')+'<h4>Progressão completa</h4>'+(phaseHtml||'<div class="notice">Não há montagens por fase vinculadas a esta build.</div>')+'<div class="notice">Dados exibidos diretamente do catálogo do servidor. A presença de um item ou carta na montagem não garante que seja o melhor para todos os personagens; confira nível, classe, encaixes e contexto de farm.</div>';
};
window.renderClassPresets=function(){
 const by={};DB.builds.forEach(b=>(by[b.classe]??=[]).push(b));
 $('classPresets').innerHTML=DB.classes.filter(c=>Number(c.grau)===2).map(c=>{
  const builds=by[c.id]||[];
  const cards=builds.map(b=>{
   const phases=DB.montagens.filter(p=>p.build===b.id).sort((a,b)=>num(a.niveis?.[0])-num(b.niveis?.[0]));
   const end=phases.find(p=>p.fase==='fim')||phases[phases.length-1];
   const gear=safe(end?.equipamento).map(g=>{const it=item(g.id);return (g.slot||'')+': '+(it?.nome||g.nome||g.id)}).join(' · ');
   return '<div class="result"><div class="row between"><b>'+esc(b.nome)+'</b><span class="pill">'+phases.length+' etapa(s)</span></div><div class="tiny">'+esc(b.resumo||'')+'</div><div class="tiny">Foco: '+esc(safe(b.papel).join(', ')||'não informado')+'</div><div class="tiny">Montagem final: '+esc(gear||'não cadastrada')+'</div><button type="button" onclick="showBuild(\''+esc(b.id)+'\')">Ver build e todas as etapas</button></div>';
  }).join('');
  const note=builds.length===0?'Nenhuma build desta classe foi cadastrada na fonte atual.':builds.length<3?'A fonte possui '+builds.length+' build(s) para esta classe. Não foram inventadas opções para completar três.':'Todas as '+builds.length+' builds catalogadas desta classe estão listadas.';
  return '<div class="listitem"><div class="row between"><b>'+esc(c.nome)+'</b><span class="pill">'+builds.length+' build(s)</span></div>'+cards+'<div class="notice" style="margin-top:8px">'+esc(note)+'</div></div>';
 }).join('');
};
const oldShow=window.showBuild;
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>{if(DB.builds?.length)window.renderClassPresets()}).observe(status,{childList:true,characterData:true,subtree:true});
if(DB.builds?.length)window.renderClassPresets();
})();