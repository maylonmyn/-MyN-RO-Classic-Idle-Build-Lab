/* MyN backup: preserve character, skill trees and attribute balance across devices. */
(function(){
'use strict';
function exportAll(){
 const plans={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('myn_skill_'))plans[k]=localStorage.getItem(k);}
 const data={signature:'MyN',app:'MyN · RO Classic Idle Build Lab',appVersion:'1.4.7',character:localStorage.getItem('rocl_char'),characters:localStorage.getItem('myn_characters_v1'),activeNick:localStorage.getItem('myn_active_nick'),skillPlans:plans,attributePoints:localStorage.getItem('myn_attribute_points')||'0',version:(typeof DB!=='undefined'?DB.manifest?.conteudoVersion:undefined),exportedAt:new Date().toISOString()};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='MyN-ROClassicIdle-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
window.exportBackup=exportAll;
const input=document.getElementById('backupInput');
if(input)input.onchange=async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{
  const d=JSON.parse(await f.text());
  if(d.signature&&d.signature!=='MyN')throw Error('Arquivo não pertence ao MyN.');
  if(d.character)localStorage.setItem('rocl_char',typeof d.character==='string'?d.character:JSON.stringify(d.character));
  if(d.characters){const chars=typeof d.characters==='string'?JSON.parse(d.characters):d.characters;if(!Array.isArray(chars))throw Error('Lista de personagens inválida.');localStorage.setItem('myn_characters_v1',JSON.stringify(chars));}
  if(d.activeNick)localStorage.setItem('myn_active_nick',String(d.activeNick));
  if(d.skillPlans&&typeof d.skillPlans==='object')Object.entries(d.skillPlans).forEach(([k,v])=>{if(k.startsWith('myn_skill_'))localStorage.setItem(k,String(v))});
  if(d.attributePoints!==undefined)localStorage.setItem('myn_attribute_points',String(d.attributePoints));
  document.getElementById('backupMsg').textContent='Backup importado: ficha, distribuições de habilidades e saldo de atributos recuperados quando disponíveis.';
  window.restoreMyNCharacters?.();window.renderChar?.();document.getElementById('p_class')?.dispatchEvent(new Event('change'));
  document.getElementById('mynAttrPoints')&&(document.getElementById('mynAttrPoints').value=localStorage.getItem('myn_attribute_points')||'0');
 }catch(err){document.getElementById('backupMsg').textContent='Não foi possível importar: '+(err.message||'arquivo inválido');}
 input.value='';
};
window.deleteLocal=function(){
 if(!confirm('Apagar a ficha, habilidades salvas e preferências locais deste app?'))return;
 const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k==='rocl_char'||k==='myn_characters_v1'||k==='myn_active_nick'||k==='myn_attribute_points'||k?.startsWith('myn_skill_'))keys.push(k);}
 keys.forEach(k=>localStorage.removeItem(k));window.restoreMyNCharacters?.();window.renderChar?.();
 document.getElementById('mynAttrPoints')&&(document.getElementById('mynAttrPoints').value='0');
 document.getElementById('backupMsg').textContent='Ficha e distribuições locais apagadas.';
 document.getElementById('mynSkillList')&&(document.getElementById('mynSkillList').innerHTML='');
};
})();