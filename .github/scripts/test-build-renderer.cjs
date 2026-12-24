'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const data = JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const DB = { itens:data.itens.itens, skills:data.skills.skills, classes:data.classes.classes, builds:data.builds.builds, montagens:data.montagens.montagens };
const elements = new Map();
const $ = id => { if(!elements.has(id)) elements.set(id,{innerHTML:'',textContent:'',value:''}); return elements.get(id); };
class FakeMutationObserver { observe(){} }
const context = { DB, $, window:{}, MutationObserver:FakeMutationObserver, console };
context.window = context;
vm.runInNewContext(fs.readFileSync('myn-build-catalog.js','utf8'),context,{filename:'myn-build-catalog.js'});
if(typeof context.showBuild!=='function') throw Error('showBuild não foi registrado');
if(typeof context.renderClassPresets!=='function') throw Error('renderClassPresets não foi registrado');
context.renderClassPresets();
const presets=$('classPresets').innerHTML;
if(!presets || !presets.includes('Cavaleiro')) throw Error('Lista de classes não foi renderizada');
const finalClasses=DB.classes.filter(c=>Number(c.grau)===2);
if(finalClasses.length!==28) throw Error('Esperadas 28 classes finais, encontradas '+finalClasses.length);
if((presets.match(/class="listitem"/g)||[]).length!==28) throw Error('A tela deve listar somente as 28 classes finais.');
let phases=0;
for(const b of DB.builds){
 context.showBuild(b.id);
 const html=$('buildDetail').innerHTML;
 if(!html.includes('Progressão completa')) throw Error('Detalhe incompleto: '+b.id);
 if(/<pre\b/i.test(html)) throw Error('JSON bruto encontrado: '+b.id);
 const buildPhases=DB.montagens.filter(p=>p.build===b.id);
 if(buildPhases.length && !buildPhases.some(p=>html.includes(p.faseNome||p.fase))) throw Error('Etapas ausentes: '+b.id);
 phases+=buildPhases.length;
}
const lordeBuild=DB.builds.find(b=>b.id==='Lord_Knight/espiral-mvp');
if(!lordeBuild) throw Error('Build de Lorde MVP não foi incluída no catálogo.');
const lordePhase=DB.montagens.find(p=>p.build==='Lord_Knight/espiral-mvp'&&p.fase==='atual');
if(!lordePhase||lordePhase.equipamento.length!==7) throw Error('Montagem do Lorde incompleta.');
context.showBuild('Lord_Knight/espiral-mvp');
const lordeHtml=$('buildDetail').innerHTML;
if(!lordeHtml.includes('Comparativo de lanças do catálogo local')||!lordeHtml.includes('Classes catalogadas')||!lordeHtml.includes('Nv. mín.')) throw Error('Comparativo local de lanças do Lorde não foi renderizado.');
if(lordeHtml.includes('Peso × 14')||lordeHtml.includes('A parcela do peso nos cinco golpes')) throw Error('A tabela não deve exibir fórmulas de dano.');
console.log('Renderizador validado: '+DB.builds.length+' builds, '+phases+' montagens; sem blocos JSON brutos.');
