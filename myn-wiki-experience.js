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
 const db=window.DB;if(!db||!db.classes||!db.classes.length){setTimeout(render,250);return;}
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
window.MyNWikiExperience={render,setCategory};
document.addEventListener('click',e=>{const b=e.target.closest('[data-wiki-category]');if(b)setCategory(b.dataset.wikiCategory);});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
