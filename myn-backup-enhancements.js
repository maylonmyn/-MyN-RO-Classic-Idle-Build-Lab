/* MyN backup: preserve character, skill trees, attributes and Eden plans across devices. */
(function(){
'use strict';
function exportAll(){
 const plans={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('myn_skill_'))plans[k]=localStorage.getItem(k);}
 const data={signature:'MyN',app:'MyN · RO Classic Idle Build Lab',appVersion:'2.0.0',character:localStorage.getItem('rocl_char'),characters:localStorage.getItem('myn_characters_v1'),activeNick:localStorage.getItem('myn_active_nick'),skillPlans:plans,attributePoints:localStorage.getItem('myn_attribute_points')||'0',edenPlan:localStorage.getItem('myn_eden_plan_v1')||'{}',version:(typeof DB!=='undefined'?DB.manifest?.conteudoVersion:undefined),exportedAt:new Date().toISOString()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='MyN-ROClassicIdle-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
window.exportBackup=exportAll;
const input=document.getElementById('backupInput');
if(input)input.onchange=async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{
  const d=JSON.parse(await f.text());
  if(d.signature&&d.signature!=='MyN')throw Error('Arquivo não pertence ao MyN.');
  let character=null,characters=null,eden=null;
  if(d.character){character=typeof d.character==='string'?JSON.parse(d.character):d.character;if(!character||typeof character!=='object'||Array.isArray(character))throw Error('Ficha do personagem inválida.');}
  if(d.characters!==undefined&&d.characters!==null){characters=typeof d.characters==='string'?JSON.parse(d.characters):d.characters;if(!Array.isArray(characters))throw Error('Lista de personagens inválida.');}
  if(d.edenPlan!==undefined){eden=typeof d.edenPlan==='string'?JSON.parse(d.edenPlan):d.edenPlan;if(!eden||typeof eden!=='object'||Array.isArray(eden))throw Error('Plano do Éden inválido.');}
  if(character)localStorage.setItem('rocl_char',JSON.stringify(character));
  if(characters)localStorage.setItem('myn_characters_v1',JSON.stringify(characters));
  if(d.activeNick!==undefined)localStorage.setItem('myn_active_nick',String(d.activeNick));
  if(d.skillPlans&&typeof d.skillPlans==='object')Object.entries(d.skillPlans).forEach(([k,v])=>{if(k.startsWith('myn_skill_'))localStorage.setItem(k,String(v))});
  if(d.attributePoints!==undefined)localStorage.setItem('myn_attribute_points',String(d.attributePoints));
  if(eden)localStorage.setItem('myn_eden_plan_v1',JSON.stringify(eden));
  document.getElementById('backupMsg').textContent='Backup importado: personagens, habilidades, atributos e plano do Éden recuperados quando disponíveis.';
  window.restoreMyNCharacters?.();window.renderChar?.();document.getElementById('p_class')?.dispatchEvent(new Event('change'));
  const attr=document.getElementById('mynAttrPoints');if(attr)attr.value=localStorage.getItem('myn_attribute_points')||'0';
 }catch(err){document.getElementById('backupMsg').textContent='Não foi possível importar: '+(err.message||'arquivo inválido');}
 input.value='';
};
window.deleteLocal=function(){
 if(!confirm('Apagar personagens, habilidades, atributos e plano do Éden armazenados neste dispositivo?'))return;
 const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k==='rocl_char'||k==='myn_characters_v1'||k==='myn_active_nick'||k==='myn_attribute_points'||k==='myn_eden_plan_v1'||k?.startsWith('myn_skill_'))keys.push(k);}
 keys.forEach(k=>localStorage.removeItem(k));window.restoreMyNCharacters?.();window.renderChar?.();
 const attr=document.getElementById('mynAttrPoints');if(attr)attr.value='0';
 document.getElementById('backupMsg').textContent='Personagens, habilidades, atributos e plano do Éden apagados.';
 document.getElementById('mynSkillList')&&(document.getElementById('mynSkillList').innerHTML='');
 document.getElementById('mbeEden')&&(document.getElementById('mbeEden').innerHTML='');
};
})();