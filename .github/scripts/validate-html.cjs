'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
if(!html.includes('loadData().finally')||!html.includes("sw.js?v=2.1.3"))throw Error('Service Worker deve registrar somente depois da carga dos dados locais.');
if(!html.includes('src="./myn-updates.js?v=2.1.3"')||!html.includes("fetch('./'+file+'?v=2.1.3'"))throw Error('Assets locais precisam de URL versionada para evitar cache antigo.');
if(!sw.includes('myn-rocl-buildlab-v26')||sw.includes('catalogo_lab.json'))throw Error('Cache offline deve usar v26 e não pré-carregar o catálogo monolítico.');

const inline=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>! /\bsrc\s*=/.test(m[1]));
for(let i=0;i<inline.length;i++)new vm.Script(inline[i][2],{filename:'index.html:inline-'+i});
const markup=html.replace(/<script\b[\s\S]*?<\/script>/gi,'');
const handlers=[...markup.matchAll(/\bon[a-z]+\s*=\s*(["'])([\s\S]*?)\1/gi)];
for(let i=0;i<handlers.length;i++)new vm.Script('(function(event){'+handlers[i][2]+'})',{filename:'index.html:handler-'+i});
const ids=[...markup.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
const duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
if(duplicates.length)throw Error('IDs HTML duplicados: '+[...new Set(duplicates)].join(', '));
const requiredCore=[
 ['window.go=go',html.includes('window.go=go')],
 ['function populateSelects()',html.includes('function populateSelects()')],
 ['window.getChar=getChar',html.includes('window.getChar=getChar')],
 ['window.clearChar=clearChar',html.includes('window.clearChar=clearChar')]
];
const missingCore=requiredCore.filter(([,ok])=>!ok).map(([name])=>name);
if(missingCore.length)throw Error('Integração principal ausente: '+missingCore.join(', '));
const guided=fs.readFileSync('myn-guided-build.js','utf8');
if(guided.includes('nav.appendChild(btn)'))throw Error('Consultor não deve acrescentar um sexto botão à navegação móvel.');
const ocr=fs.readFileSync('myn-ocr-character-fix.js','utf8');
if(!ocr.includes('window.saveChar=saveMulti'))throw Error('Salvamento multi-personagem não foi registrado.');
const smoke=fs.readFileSync('.github/scripts/android-emulator-smoke.sh','utf8');
if(!smoke.includes('adb shell input tap')||!smoke.includes('activePage=character')||!smoke.includes('activePage=updates'))throw Error('Smoke Android precisa testar toques reais na navegação.');
console.log('HTML validado: '+inline.length+' script(s) inline, '+handlers.length+' handler(s) e '+ids.length+' IDs únicos.');
