/* MyN attribute helper — displays totals without inventing the game's point-cost formula. */
(function(){
'use strict';
const $=id=>document.getElementById(id),num=v=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const fields=[['STR','str'],['AGI','agi'],['VIT','vit'],['INT','int'],['DEX','dex'],['LUK','luk']];let initialized=false;
function render(){
 if(!$('mynAttrSummary')||!$('str_base'))return;
 let base=0,bonus=0;fields.forEach(([label,key])=>{base+=num($(key+'_base').value);bonus+=num($(key+'_bonus').value)});
 $('mynAttrSummary').innerHTML='<b>Soma dos atributos base: '+base+'</b><div class="tiny">Bônus somados: '+bonus+' · Total exibido: '+(base+bonus)+'</div><div class="tiny">Saldo informado: '+num($('mynAttrPoints').value)+' ponto(s). O custo acumulado não é estimado porque a fórmula completa de custo não está documentada na base.</div>';
}
function loadBuild(){
 const id=$('calcBuild')?.value;if(!id){alert('Selecione uma build na Calculadora primeiro.');return;}
 const phases=DB.montagens.filter(p=>p.build===id).sort((a,b)=>num(a.niveis?.[0])-num(b.niveis?.[0]));
 if(!phases.length){alert('Esta build não tem montagem de atributos na base.');return;}
 const rawLevel=num($('p_level').value),level=Number.isInteger(rawLevel)&&rawLevel>=1&&rawLevel<=99?rawLevel:1,phase=phases.find(p=>level>=num(p.niveis?.[0])&&level<=num(p.niveis?.[1]))||phases.slice().sort((a,b)=>{const da=level<num(a.niveis?.[0])?num(a.niveis?.[0])-level:level>num(a.niveis?.[1])?level-num(a.niveis?.[1]):0;const db=level<num(b.niveis?.[0])?num(b.niveis?.[0])-level:level>num(b.niveis?.[1])?level-num(b.niveis?.[1]):0;return da-db;})[0];
 const a=phase.atributos||{},bonus=phase.bonusAtributos||{},map={str:a.str??a.for,agi:a.agi,vit:a.vit,int:a.int,dex:a.dex??a.des,luk:a.luk??a.sor},bonusMap={str:bonus.str??bonus.for,agi:bonus.agi,vit:bonus.vit,int:bonus.int,dex:bonus.dex??bonus.des,luk:bonus.luk??bonus.sor};
 Object.entries(map).forEach(([k,v])=>{if(v!==undefined&&$(k+'_base'))$(k+'_base').value=num(v)});
 Object.entries(bonusMap).forEach(([k,v])=>{if(v!==undefined&&$(k+'_bonus'))$(k+'_bonus').value=num(v)});
 if(phase.job&&DB.classes.some(c=>c.id===phase.job)){$('p_class').value=phase.job;$('p_class').dispatchEvent(new Event('change'));if($('calcClass')){$('calcClass').value=phase.job;$('calcClass').dispatchEvent(new Event('change'));}}
 $('charMsg').textContent='Atributos e bônus registrados da etapa '+(phase.faseNome||phase.fase)+' carregados. Confira a origem dos bônus e salve a ficha.';
 if(window.saveChar)window.saveChar();render();
}
const oldSave=window.saveChar,oldRender=window.renderChar;
if(oldSave)window.saveChar=function(){oldSave();render()};
if(oldRender)window.renderChar=function(){oldRender();render()};
function init(){
 if(initialized)return;initialized=true;
 $('mynAttrPoints').value=localStorage.getItem('myn_attribute_points')||'0';
 $('statsFields')?.addEventListener('input',render);
 $('mynAttrPoints')?.addEventListener('input',()=>{localStorage.setItem('myn_attribute_points',$('mynAttrPoints').value);render()});
 $('mynLoadBuildStats')?.addEventListener('click',loadBuild);
 render();
}
const status=$('dbstatus');
if(status&&window.MutationObserver)new MutationObserver(()=>{if(DB.classes?.length)init()}).observe(status,{childList:true,characterData:true,subtree:true});
if(DB.classes?.length)init();
})();