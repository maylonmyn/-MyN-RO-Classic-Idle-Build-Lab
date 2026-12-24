/* MyN backup: preserve character, skill trees, attributes and Eden plans across devices. */
(function(){
'use strict';
function exportAll(){
 const plans={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('myn_skill_'))plans[k]=localStorage.getItem(k);}
 const data={signature:'MyN',app:'MyN · RO Classic Idle Build Lab',appVersion:'2.0.1',character:localStorage.getItem('rocl_char'),characters:localStorage.getItem('myn_characters_v1'),activeNick:localStorage.getItem('myn_active_nick'),skillPlans:plans,attributePoints:localStorage.getItem('myn_attribute_points')||'0',edenPlan:localStorage.getItem('myn_eden_plan_v1')||'{}',version:(typeof DB!=='undefined'?DB.manifest?.conteudoVersion:undefined),exportedAt:new Date().toISOString()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='MyN-ROClassicIdle-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
window.exportBackup=exportAll;
const input=document.getElementById('backupInput');
if(input)input.onchange=async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{
  const d=JSON.parse(await f.text());
  if(d.signature&&d.signature!=='MyN')throw Error('Arquivo não pertence ao MyN.');
  let character=null,characters=null,eden=null,skillPlans={};
  if(d.character){character=typeof d.character==='string'?JSON.parse(d.character):d.character;if(!character||typeof character!=='object'||Array.isArray(character)||!String(character.name||'').trim())throw Error('Ficha do personagem inválida.');}
  if(d.characters!==undefined&&d.characters!==null){characters=typeof d.characters==='string'?JSON.parse(d.characters):d.characters;if(!Array.isArray(characters)||characters.some(p=>!p||typeof p!=='object'||Array.isArray(p)||!String(p.name||'').trim()))throw Error('Lista de personagens inválida.');}
  if(d.edenPlan!==undefined){eden=typeof d.edenPlan==='string'?JSON.parse(d.edenPlan):d.edenPlan;if(!eden||typeof eden!=='object'||Array.isArray(eden))throw Error('Plano do Éden inválido.');}
  if(d.skillPlans!==undefined){if(!d.skillPlans||typeof d.skillPlans!=='object'||Array.isArray(d.skillPlans))throw Error('Planos de habilidades inválidos.');for(const [k,v] of Object.entries(d.skillPlans)){if(k.startsWith('myn_skill_levels_')){const parsed=typeof v==='string'?JSON.parse(v):v;if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Distribuição de habilidades inválida: '+k);skillPlans[k]=JSON.stringify(parsed);}else if(k.startsWith('myn_skill_points_')){const points=Number(v);if(!Number.isFinite(points)||points<0)throw Error('Saldo de pontos inválido: '+k);skillPlans[k]=String(points);}}}
  let attributePoints=null;if(d.attributePoints!==undefined){attributePoints=Number(d.attributePoints);if(!Number.isFinite(attributePoints)||attributePoints<0)throw Error('Saldo de atributos inválido.');}
  if(character)localStorage.setItem('rocl_char',JSON.stringify(character));
  if(characters)localStorage.setItem('myn_characters_v1',JSON.stringify(characters));
  if(d.activeNick!==undefined)localStorage.setItem('myn_active_nick',String(d.activeNick));
  Object.entries(skillPlans).forEach(([k,v])=>localStorage.setItem(k,v));
  if(attributePoints!==null)localStorage.setItem('myn_attribute_points',String(attributePoints));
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