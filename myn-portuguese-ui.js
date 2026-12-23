/* Camada de idioma: traduz rótulos da interface, preservando nomes próprios e dados do jogo. */
(function(){
'use strict';
const words=[
 [/RO Classic Idle · Build Lab/g,'RO Classic Idle · Laboratório de Configurações'],
 [/Build Lab/g,'Laboratório de Configurações'],[/\bBuilds\b/g,'Configurações'],[/\bbuilds\b/g,'configurações'],[/\bBuild\b/g,'Configuração'],[/\bbuild\b/g,'configuração'],
 [/\bFarm\b/g,'Coleta'],[/\bfarm\b/g,'coleta'],[/\bParty\b/g,'Grupo'],[/\bparty\b/g,'grupo'],
 [/\bSearch\b/g,'Buscar'],[/\bReset\b/g,'Redefinir'],[/\bBackup\b/g,'Cópia de segurança'],[/\bUpdates\b/g,'Atualizações'],[/\bUpdate\b/g,'Atualização'],[/\bDownload\b/g,'Baixar'],[/\bUpload\b/g,'Enviar'],[/\bApply\b/g,'Aplicar'],[/\bSelect\b/g,'Selecionar'],[/\bCharacter\b/g,'Personagem'],[/\bClass\b/g,'Classe'],[/\bEquipment\b/g,'Equipamentos'],[/\bSkills\b/g,'Habilidades'],[/\bLevel\b/g,'Nível'],[/\bBonus\b/g,'Bônus'],[/\bCalculator\b/g,'Calculadora'],[/\bIdle\b/g,'Progressão']
];
function translate(s){let out=s;for(const [re,to] of words)out=out.replace(re,to);return out;}
function visit(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){if(!n.nodeValue.trim())continue;const v=translate(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}
 root.querySelectorAll?.('input[placeholder],textarea[placeholder],button[title],[aria-label]').forEach(el=>{for(const a of ['placeholder','title','aria-label'])if(el.hasAttribute(a)){const v=translate(el.getAttribute(a));if(v!==el.getAttribute(a))el.setAttribute(a,v);}});
}
function start(){visit(document.body);new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')m.target.nodeValue=translate(m.target.nodeValue);else m.addedNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE)n.nodeValue=translate(n.nodeValue);else if(n.nodeType===Node.ELEMENT_NODE)visit(n);});})).observe(document.body,{subtree:true,childList:true,characterData:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
