'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const data=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const host={innerHTML:'',querySelector(){return null;}};
const context={DB:{classes:data.classes.classes,skills:data.skills.skills,itens:data.itens.itens,monstros:data.monstros.monstros,mapas:data.mapas.mapas,builds:data.builds.builds,montagens:data.montagens.montagens},document:{readyState:'loading',getElementById(id){return id==='wikiDetail'?host:null;},addEventListener(){}},window:null,console};
context.window=context;
vm.runInNewContext(fs.readFileSync('myn-wiki-experience.js','utf8'),context,{filename:'myn-wiki-experience.js'});
const show=context.showWiki;
if(typeof show!=='function')throw Error('Renderizador de detalhes da Wiki ausente.');
const cases=[['classes',1,'Árvore de habilidades'],['skills',0,'Descrição'],['itens',0,'Nível mínimo'],['monstros',0,'Drops catalogados'],['mapas',0,'Monstros do mapa'],['builds',0,'Progressão cadastrada']];
for(const [type,index,expected] of cases){show(type,index);if(!host.innerHTML.includes(expected))throw Error('Detalhe de '+type+' não contém a seção '+expected);if(/<pre\b/i.test(host.innerHTML))throw Error('Detalhe de '+type+' exibiu JSON bruto.');}
console.log('Detalhes organizados por categoria, sem JSON bruto.');
