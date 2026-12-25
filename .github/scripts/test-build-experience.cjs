'use strict';
const fs=require('node:fs'),vm=require('node:vm'),data=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const DB={itens:data.itens.itens,classes:data.classes.classes,builds:data.builds.builds,montagens:data.montagens.montagens};
const eden=JSON.parse(fs.readFileSync('myn-eden-rewards.json','utf8'));
const c={DB,window:{},console,localStorage:{getItem(){return null;}},fetch:async()=>({ok:true,json:async()=>eden})};c.window=c;
vm.runInNewContext(fs.readFileSync('myn-build-experience.js','utf8'),c);
const a=c.MyNBuildExperience;if(!a)throw Error('API ausente');
async function main(){await a.loadEden();
if(DB.classes.filter(x=>Number(x.grau)===2).length!==28)throw Error('Classes finais divergentes');
if(DB.builds.length!==34||DB.montagens.length!==100)throw Error('Contagem de builds divergente');
for(const b of DB.builds){if(!a.phasesForBuild(b.id).length||!a.finalPhase(b.id))throw Error('Build sem etapa: '+b.id);}
const l=a.finalPhase('Lord_Knight/espiral-mvp');if(!l||l.equipamento.length!==7)throw Error('Lorde inválido');
const d=a.diffGear([{slot:'arma',id:1},{slot:'escudo',id:2}],[{slot:'arma',id:1},{slot:'capa',id:3}]);if(d.added.length!==1||d.removed.length!==1||d.kept.length!==1)throw Error('Diff incorreto');
for(const n of [12,19,20,25,26,32,33,39,40,49,50,59,60,69,70,99])if(!a.edenForLevel(n).length)throw Error('Faixa Éden ausente '+n);
if(a.edenForLevel(11).length)throw Error('Éden abaixo do nível 12');
if(a.edenForLevel(100).length)throw Error('Éden não deve aceitar nível base acima de 99.');
if(a.imageUrl(15009)!=='')throw Error('Não deve apontar para sprite local inexistente.');
console.log('Experiência validada: 28 classes finais, 34 builds, 100 etapas, diff e faixas Éden carregadas do arquivo local.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
