/* MyN equipment picker: local catalogue autocomplete and class/level filters. */
(function(){
'use strict';
const $=id=>document.getElementById(id),safe=v=>Array.isArray(v)?v:[],num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
let timer=0,initialized=false;
function matchesSlot(x,slot){
 if(slot==='carta')return x.slotChave==='carta'||String(x.tipo||'').toLowerCase()==='carta';
 return x.slotChave===slot;
}
function refresh(){
 if(!DB.itens?.length||!$('gearQuery'))return;
 let list=$('mynItemSuggestions');if(!list){list=document.createElement('datalist');list.id='mynItemSuggestions';$('gearQuery').insertAdjacentElement('afterend',list);$('gearQuery').setAttribute('list','mynItemSuggestions');}
 const slot=$('gearSlot').value,cardSlot=$('gearCardSlot')?.value||'',cls=$('p_class')?.value||$('calcClass').value,level=[num($('gearLevel').value),num($('p_level').value)].find(v=>Number.isInteger(v)&&v>=1&&v<=99)||0,hands=$('gearHands')?.value||'all';
 const className=DB.classes.find(c=>c.id===cls)?.nome||'',levelKnown=level>0,classKnown=!!cls;
 $('gearQuery').placeholder=levelKnown?'Digite para buscar um item':'Informe o nível atual para filtrar itens';
 const items=DB.itens.filter(x=>{
  if(!matchesSlot(x,slot))return false;
  if(slot==='carta'&&cardSlot&&!safe(x.encaixaEmChaves).includes(cardSlot))return false;
  const allowed=safe(x.classes),keys=safe(x.classesChave),classOk=(!allowed.length&&!keys.length)||(classKnown&&(allowed.includes(cls)||allowed.includes(className)||keys.includes(cls)));
  const lvOk=levelKnown&&level>=num(x.nivelMin)&&(!num(x.nivelMax)||level<=num(x.nivelMax));
  const handOk=slot!=='arma'||hands==='all'||(hands==='two'?!!x.duasMaos:!x.duasMaos);
  return (classOk&&lvOk||$('gearCompat').value==='all')&&handOk;
 }).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
 list.innerHTML=items.map(x=>'<option value="'+String(x.nome).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"></option>').join('');
}
function bind(){
 if(initialized||!DB.itens?.length)return;initialized=true;
 ['gearSlot','gearCompat','gearHands','gearCardSlot','gearLevel','calcClass','p_class'].forEach(id=>$(id)?.addEventListener('change',()=>{refresh();if(window.rankGear)window.rankGear()}));
 $('gearSlot')?.addEventListener('change',()=>{if($('gearCardSlotWrap'))$('gearCardSlotWrap').style.display=$('gearSlot').value==='carta'?'block':'none';refresh();});
 $('gearQuery')?.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{refresh();if(window.rankGear)window.rankGear()},180)});
 $('p_level')?.addEventListener('input',()=>{refresh();if(window.rankGear)window.rankGear()});
 refresh();
}
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>{if(DB.itens?.length)bind()}).observe(status,{childList:true,characterData:true,subtree:true});
if(DB.itens?.length)bind();
})();