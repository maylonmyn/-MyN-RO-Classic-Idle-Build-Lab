'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const data=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const context={DB:{itens:data.itens.itens,classes:data.classes.classes,builds:data.builds.builds,montagens:data.montagens.montagens,skills:data.skills.skills},document:{readyState:'loading',getElementById(){return null;},addEventListener(){}},localStorage:{getItem(){return null;}},console,window:null};
context.window=context;context.addEventListener=()=>{};
vm.runInNewContext(fs.readFileSync('myn-guided-build.js','utf8'),context,{filename:'myn-guided-build.js'});
const gate=context.MynGuidedBuild?.gearEligibility;
if(typeof gate!=='function')throw Error('A regra de elegibilidade de equipamento não foi exposta.');
function expect(id,job,level,usable,label){const result=gate({id},{job},level);if(result.usable!==usable)throw Error(label+': esperado '+usable+', recebido '+result.usable+' ('+result.reason+')');}
expect(1122,'Swordman',13,false,'Sabre de Impacto antes do nível mínimo');
expect(1122,'Swordman',14,true,'Sabre de Impacto no nível mínimo');
expect(1463,'Knight',32,false,'Alabarda antes do nível mínimo');
expect(1463,'Knight',33,true,'Alabarda no nível mínimo');
expect(1422,'Lord_Knight',59,false,'Lança de Caça antes do nível mínimo');
expect(1422,'Lord_Knight',60,true,'Lança de Caça no nível mínimo');
expect(1463,'Mage',99,false,'Arma incompatível com a classe');
expect(999999,'Lord_Knight',99,false,'Item ausente do catálogo');
for(const phase of data.montagens.montagens){for(const item of (phase.equipamento||[])){const catalog=data.itens.itens.find(x=>String(x.id)===String(item.id));if(!catalog)throw Error('Equipamento ausente: '+item.id);const min=Math.max(Number(item.nivelMin)||0,Number(catalog.nivelMin)||0);const at=gate({id:item.id},phase,min);if(!at.usable)throw Error('Item deveria estar disponível no nível mínimo: '+item.id+' / '+phase.build);if(min>1&&gate({id:item.id},phase,min-1).usable)throw Error('Item liberado antes do nível mínimo: '+item.id+' / '+phase.build);}}
console.log('Regras de nível e classe conferidas em todas as montagens.');
