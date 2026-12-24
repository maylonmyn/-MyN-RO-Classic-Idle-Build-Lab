'use strict';
const fs=require('node:fs');
const path=require('node:path');
const sw=fs.readFileSync('sw.js','utf8');
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
const match=sw.match(/const ASSETS=\[(.*?)\];/s);
if(!match) throw Error('Lista ASSETS não encontrada');
const assets=[...match[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]+src=[\"']([^\"']+)/g)].map(x=>x[1]).filter(src=>src.startsWith('./'));
const missing=assets.filter(src=>!fs.existsSync(path.resolve(src)));
for(const src of scripts) if(!fs.existsSync(path.resolve(src))) missing.push(src);
const uncached=scripts.filter(src=>!assets.includes(src));
for(const icon of (manifest.icons||[])) if(!fs.existsSync(path.resolve(icon.src))) missing.push(icon.src);
if(missing.length||uncached.length){if(missing.length)console.error('Arquivos ausentes:',[...new Set(missing)]);if(uncached.length)console.error('Scripts locais fora do cache offline:',uncached);process.exit(1);}
console.log('Recursos locais íntegros: '+assets.length+' no cache e '+(manifest.icons||[]).length+' ícone(s) e '+scripts.length+' scripts locais cacheados.');