'use strict';
const fs=require('node:fs');
const path=require('node:path');
const sw=fs.readFileSync('sw.js','utf8');
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
const match=sw.match(/const ASSETS=\[(.*?)\];/s);
if(!match) throw Error('Lista ASSETS não encontrada');
const assets=[...match[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
const assetPath=src=>src.split(/[?#]/,1)[0];
const assetPaths=new Set(assets.map(assetPath));
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]+src=[\"']([^\"']+)/g)].map(x=>x[1]).filter(src=>src.startsWith('./'));
const missing=assets.filter(src=>!fs.existsSync(path.resolve(assetPath(src))));
if(!assetPaths.has('./myn-eden-rewards.json'))missing.push('./myn-eden-rewards.json (fora do cache offline)');
const eden=JSON.parse(fs.readFileSync('myn-eden-rewards.json','utf8'));
if(!Array.isArray(eden.ranges)||!eden.validation||!String(eden.validation).toLowerCase().includes('não confirmada'))missing.push('myn-eden-rewards.json (estrutura/aviso de validação inválido)');

for(const src of scripts) if(!fs.existsSync(path.resolve(assetPath(src)))) missing.push(src);
const uncached=scripts.filter(src=>!assetPaths.has(assetPath(src)));
const sourceFiles=['index.html',...fs.readdirSync(process.cwd()).filter(name=>/^myn-.*\.js$/.test(name)),'sw.js'];
const dynamicAssetRefs=[];
for(const source of sourceFiles){
 const body=fs.readFileSync(source,'utf8');
 for(const match of body.matchAll(/['"]((?:\.\/)?assets\/[^'"]+)['"]/g)){
  const relative=match[1].startsWith('./')?match[1]:'./'+match[1];
  if(!fs.existsSync(path.resolve(relative)))dynamicAssetRefs.push(source+': '+relative);
 }
}

for(const icon of (manifest.icons||[])) if(!fs.existsSync(path.resolve(icon.src))) missing.push(icon.src);
if(missing.length||uncached.length||dynamicAssetRefs.length){if(missing.length)console.error('Arquivos ausentes:',[...new Set(missing)]);if(uncached.length)console.error('Scripts locais fora do cache offline:',uncached);if(dynamicAssetRefs.length)console.error('Referências a arquivos locais inexistentes:',dynamicAssetRefs);process.exit(1);}

const startupLoader=html.slice(html.indexOf('async function loadData()'),html.indexOf('function renderChar()'));
const requiredStartupFiles=['manifesto.json','classes.json','itens.json','skills.json','monstros.json','mapas.json','builds.json','montagens.json','tabelas.json'];
const missingStartup=requiredStartupFiles.filter(file=>!assetPaths.has('./'+file)||!startupLoader.includes("'"+file+"'"));
if(startupLoader.includes("fetch('./catalogo_lab.json'")||missingStartup.length){console.error('Carregador inicial ainda depende do catálogo monolítico ou faltam arquivos individuais:',missingStartup);process.exit(1);}

console.log('Recursos locais íntegros: '+assets.length+' no cache e '+(manifest.icons||[]).length+' ícone(s) e '+scripts.length+' scripts locais cacheados.');