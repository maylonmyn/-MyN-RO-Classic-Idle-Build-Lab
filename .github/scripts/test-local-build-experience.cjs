'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const catalog=JSON.parse(fs.readFileSync('catalogo_lab.json','utf8'));
const DB={itens:catalog.itens.itens,classes:catalog.classes.classes,builds:catalog.builds.builds,montagens:catalog.montagens.montagens};
const ctx={DB,window:{},console,localStorage:{getItem(){return null;}}};ctx.window=ctx;
vm.runInNewContext(fs.readFileSync('myn-build-experience.js','utf8'),ctx);
const api=ctx.MyNBuildExperience;assert.ok(api,'API de experiência carregada');
assert.equal(api.imageUrl(15009),'./assets/items/15009.png','imagens não podem chamar CDN externa');
assert.equal(api.imageUrl(0),'','ID inválido não gera imagem');
for(const b of DB.builds){assert.ok(api.finalPhase(b.id),'build final ausente: '+b.id);}
const ids=new Set(DB.itens.map(x=>String(x.id)));
for(const range of [12,20,26,33,40,50,60,70]) {
 const entries=api.edenForLevel(range);assert.ok(entries.length,'faixa Éden ausente '+range);
}
const source=fs.readFileSync('myn-build-experience.js','utf8');
assert.ok(!/static\.divine-pride\.net|iRO Wiki/i.test(source),'módulo não deve depender de wiki/CDN externa');
assert.ok(source.includes('não confirma que sejam concedidos'),'Éden precisa declarar limitação da base local');
console.log('OK: builds finais, faixas Éden, imagens locais sem CDN e aviso de dados não confirmados.');
