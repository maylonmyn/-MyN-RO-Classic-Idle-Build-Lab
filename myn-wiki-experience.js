(function(){
'use strict';
const $=id=>document.getElementById(id);
function setCategory(type){
 const select=$('wikiType'),query=$('wikiQuery');
 if(!select||!query)return;
 select.value=type;query.value='';
 if(typeof window.go==='function')window.go(type==='builds'?'builds':'wiki');
 if(type==='builds'){if(typeof window.renderBuilds==='function')window.renderBuilds();return;}
 if(typeof window.searchWiki==='function')window.searchWiki();
}
function render(){
 const db=window.DB;if(!db||!db.classes||!db.classes.length)return;
 const counts={classes:db.classes.length,skills:(db.skills||[]).length,items:(db.itens||[]).length,mobs:(db.monstros||[]).length,maps:(db.mapas||[]).length,builds:(db.builds||[]).length};
 const pairs=[['wikiClassCount',counts.classes],['wikiSkillCount',counts.skills],['wikiItemCount',counts.items],['wikiClassesTile',counts.classes+' registros'],['wikiSkillsTile',counts.skills+' registros'],['wikiItemsTile',counts.items+' registros'],['wikiMobsTile',counts.mobs+' registros'],['wikiMapsTile',counts.maps+' registros'],['wikiBuildsTile',counts.builds+' registros']];
 pairs.forEach(([id,value])=>{const el=$(id);if(el)el.textContent=Number.isFinite(value)?value.toLocaleString('pt-BR'):value;});
 const gallery=$('wikiClassGallery');if(gallery){
  const classes=db.classes.filter(c=>c.grau>0).sort((a,b)=>(a.grau-b.grau)||String(a.nome).localeCompare(String(b.nome),'pt-BR')).slice(0,12);
  gallery.innerHTML=classes.map(c=>{
   const portrait=typeof c.retrato==='string'&&c.retrato.startsWith('/ragidle/classes/')?'https://roclassicidle.com.br'+c.retrato:'';
   const safeName=String(c.nome||c.id).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
   return '<button class="wiki-class-card" type="button" data-class-name="'+String(c.nome||c.id).replace(/"/g,'&quot;')+'">'+(portrait?'<img loading="lazy" alt="" src="'+portrait+'" onerror="this.style.display=\'none\'">':'')+'<b>'+safeName+'</b><small>'+(c.grau===1?'1ª classe':c.grau===2?'2ª classe':'Transclasse')+'</small></button>';
  }).join('');
  gallery.querySelectorAll('[data-class-name]').forEach(btn=>btn.addEventListener('click',()=>{const q=$('wikiQuery');if($('wikiType'))$('wikiType').value='classes';if(q)q.value=btn.dataset.className;if(typeof window.go==='function')window.go('wiki');if(typeof window.searchWiki==='function')window.searchWiki();}));
 }
}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=v=>Array.isArray(v)?v:[];
const nameOf=(type,x)=>x?.nome||x?.rotulo||x?.nomeEn||x?.id||'Registro';
const image=(path,alt,cls='wiki-detail-image')=>{
 if(typeof path!=='string'||!path.startsWith('/ragidle/'))return '';
 return '<img class="'+cls+'" loading="lazy" src="https://roclassicidle.com.br'+path+'" alt="'+esc(alt)+'" onerror="this.style.display=\'none\'">';
};
const chips=(values)=>list(values).map(x=>'<span class="wiki-chip">'+esc(typeof x==='string'?x:(x.nome||x.rotulo||x.classe||x.id||''))+'</span>').join('');
const section=(title,body)=>body?'<section class="wiki-detail-section"><h3>'+esc(title)+'</h3>'+body+'</section>':'';
const lines=(values)=>list(values).map(x=>'<li>'+esc(x)+'</li>').join('');
function renderWikiDetail(type,index){
 const arr=window.DB?.[type]||[],x=arr[Number(index)],host=$('wikiDetail');if(!x||!host)return;
 const title=esc(nameOf(type,x)),id=esc(x.id??'—');let body='';
 if(type==='classes'){
  const from=list(x.de).map(id=>DB.classes.find(c=>c.id===id)?.nome||id),to=list(x.para).map(id=>DB.classes.find(c=>c.id===id)?.nome||id);
  const tree=list(x.arvore).map(k=>'<li><b>'+esc(k.nome||k.skill)+'</b><span> Nv. máx. '+esc(k.nivelMax??'—')+'</span>'+(list(k.preReq).length?'<small>Pré-requisitos: '+esc(k.preReq.map(p=>(p.skill||p.nome)+' Nv. '+p.nivel).join(', '))+'</small>':'')+'</li>').join('');
  body=image(x.retrato,x.nome,'wiki-detail-portrait')+'<div class="wiki-detail-meta">'+esc(x.grau===0?'Classe inicial':x.grau===1?'1ª classe':x.grau===2?'2ª classe':'Classe especial')+' · '+esc(x.familia||x.id)+' · nível de classe máximo '+esc(x.nivelClasseMax??'—')+'</div>'+section('Evolução',from.length||to.length?'<p>Vem de: '+esc(from.join(', ')||'—')+'</p><p>Evolui para: '+esc(to.join(', ')||'—')+'</p>':'')+section('Armas permitidas',chips(x.armas))+section('Árvore de habilidades','<ul class="wiki-tree">'+tree+'</ul>');
 }else if(type==='skills'){
  const desc=list(x.descricao).length?'<ul>'+lines(x.descricao)+'</ul>':'<p>Descrição não cadastrada.</p>';
  const cls=list(x.classes).map(c=>c.nome||c.classe);
  body=image(x.icone,x.nome,'wiki-detail-icon')+'<div class="wiki-detail-meta">'+esc(x.tipo||'Tipo não informado')+' · alvo '+esc(x.alvo||'—')+' · nível máximo '+esc(x.nivelMax??'—')+' · elemento '+esc(x.elemento||'—')+'</div>'+section('Descrição',desc)+section('Classes',chips(cls))+section('Monstros que usam',chips(list(x.monstrosQueUsam).map(m=>m.nome||m)));
 }else if(type==='itens'){
  const stats=[['Tipo',x.tipo],['Subtipo',x.subtipo],['ATQ',x.atk],['DEF',x.def],['MATQ',x.matk],['Nível mínimo',x.nivelMin],['Encaixes',x.encaixes],['Peso',x.peso],['Refinável',x.refinavel?'Sim':x.refinavel===false?'Não':null]].filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('');
  const bonus=x.bonus&&typeof x.bonus==='object'?Object.entries(x.bonus).map(([k,v])=>'<li><b>'+esc(k)+':</b> '+esc(typeof v==='object'?JSON.stringify(v):v)+'</li>').join(''):'';
  const sources=[...list(x.fontes?.drops).map(d=>'Drop: '+d.nome),...list(x.fontes?.lojas).map(d=>'Loja: '+(d.loja||d.nome||'não informada')),...list(x.fontes?.missoes).map(d=>'Missão: '+d.titulo)];
  body='<div class="wiki-stat-grid">'+stats+'</div>'+section('Descrição',x.descricao?'<p>'+esc(x.descricao)+'</p>':'')+section('Classes permitidas',chips(x.classes))+section('Bônus e efeitos',(bonus?'<ul>'+bonus+'</ul>':'')+(x.efeito?'<p>'+esc(x.efeito)+'</p>':''))+section('Origem catalogada',sources.length?'<ul>'+lines(sources)+'</ul>':'<p>Origem não cadastrada.</p>');
 }else if(type==='monstros'){
  const stats=[['Nível',x.nivel],['HP',x.hp],['ATQ',list(x.atk).join('–')],['DEF',x.def],['MDEF',x.mdef],['Raça',x.raca],['Elemento',(x.elemento||'—')+' Nv. '+(x.elementoNivel??'—')],['Tamanho',x.tamanho],['EXP base',x.exp?.base],['EXP classe',x.exp?.classe]].filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('');
  const drops=list(x.drops).slice(0,18).map(d=>'<li>'+esc(d.nome||d.item)+' <small>· chance '+esc(d.chance??'—')+'</small></li>').join('');
  const maps=list(x.mapas).map(m=>m.rotulo||m.mapa);
  body=image(x.sprite,x.nome,'wiki-detail-portrait')+'<div class="wiki-stat-grid">'+stats+'</div>'+section('Fraqueza',x.fraqueza?'<p>'+esc(x.fraqueza.elemento)+' · '+esc(x.fraqueza.mult)+'%</p>':'')+section('Mapas onde aparece',chips(maps))+section('Drops catalogados',drops?'<ul>'+drops+'</ul>':'<p>Sem drops cadastrados.</p>');
 }else if(type==='mapas'){
  const stats=[['Região',x.regiao],['Tipo',x.tipo],['Faixa de nível',list(x.faixa).join('–')],['Nível médio',x.nivelMedio],['Nível que abre',x.nivelQueAbre],['Elemento recomendado',x.elementoRecomendado]].filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('');
  const mobs=list(x.monstros).map(m=>'<li>'+esc(m.nome||m.mob)+' <small>· Nv. '+esc(m.nivel??'—')+' · qtd. '+esc(m.quantidade??'—')+'</small></li>').join('');
  body=image(x.minimapa,x.rotulo,'wiki-detail-map')+'<div class="wiki-stat-grid">'+stats+'</div>'+section('Monstros do mapa',mobs?'<ul>'+mobs+'</ul>':'<p>Monstros não cadastrados.</p>')+section('Elementos e raças',chips(list(x.elementos).map(e=>e.elemento).concat(list(x.racas).map(e=>e.raca))))+(x.mvp?section('MVP',esc(x.mvp.nome||x.mvp)):'');
 }else if(type==='builds'){
  const cls=DB.classes.find(c=>c.id===x.classe),phases=list(DB.montagens).filter(p=>p.build===x.id).sort((a,b)=>(a.niveis?.[0]||0)-(b.niveis?.[0]||0));
  const phaseHtml=phases.map(p=>'<article class="wiki-phase"><b>'+esc(p.faseNome||p.fase)+' · Nv. '+esc(list(p.niveis).join('–'))+'</b><p>'+esc(p.objetivo||'')+'</p><small>Classe da etapa: '+esc(p.job||'—')+' · Equipamentos: '+list(p.equipamento).length+' · Habilidades: '+list(p.skills).length+'</small></article>').join('');
  body='<div class="wiki-detail-meta">'+esc(cls?.nome||x.classe)+' · '+esc(x.dificuldade||'Dificuldade não informada')+' · '+esc(x.custo||'Custo não informado')+'</div>'+section('Resumo',x.resumo?'<p>'+esc(x.resumo)+'</p>':'')+section('Função',chips(x.papel))+section('Pontos fortes',list(x.pros).length?'<ul>'+lines(x.pros)+'</ul>':'')+section('Limitações',list(x.contras).length?'<ul>'+lines(x.contras)+'</ul>':'')+section('Progressão cadastrada',phaseHtml||'<p>Etapas não cadastradas.</p>')+'<button type="button" class="primary-cta" data-open-build="'+esc(x.id)+'">Abrir ficha completa da build →</button>';
 }
 host.innerHTML='<div class="wiki-detail-heading">'+(type==='classes'?image(x.retrato,x.nome,'wiki-detail-portrait-title'):'')+'<div><span class="eyebrow">'+esc(type)+'</span><h3>'+title+'</h3><small>ID '+id+'</small></div></div>'+body;
 const open=host.querySelector('[data-open-build]');if(open)open.addEventListener('click',()=>window.showBuild?.(open.dataset.openBuild));
}

window.showWiki=renderWikiDetail;
window.MyNWikiExperience={render,setCategory};
document.addEventListener('click',e=>{const b=e.target.closest('[data-wiki-category]');if(b)setCategory(b.dataset.wikiCategory);});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
