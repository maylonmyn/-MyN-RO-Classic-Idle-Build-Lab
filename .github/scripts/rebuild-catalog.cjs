'use strict';
const fs = require('node:fs');
const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const catalog = read('catalogo_lab.json');
const sources = [['manifesto','manifesto.json'],['itens','itens.json'],['monstros','monstros.json'],['mapas','mapas.json'],['skills','skills.json'],['classes','classes.json'],['tabelas','tabelas.json'],['builds','builds.json'],['montagens','montagens.json'],['indice','indice.json'],['patch-notes','patch-notes.json']];
for (const [key,file] of sources) {
  const value=read(file);
  if(!value||typeof value!=='object') throw new Error('Fonte inválida: '+file);
  catalog[key]=value;
}
const m=catalog.manifesto;
const checks=[['builds',catalog.builds.builds.length],['montagens',catalog.montagens.montagens.length],['patchNotes',catalog['patch-notes'].notas.length],['itens',catalog.itens.itens.length],['skills',catalog.skills.skills.length],['classes',catalog.classes.classes.length],['monstros',catalog.monstros.monstros.length],['mapas',catalog.mapas.mapas.length]];
for(const [key,actual] of checks) if(Number(m.contagens[key])!==actual) throw new Error('Contagem divergente em '+key+': manifesto='+m.contagens[key]+', real='+actual);
fs.writeFileSync('catalogo_lab.json',JSON.stringify(catalog));
console.log('Catálogo consolidado: conteúdo v'+m.conteudoVersion+', '+catalog.builds.builds.length+' builds, '+catalog.montagens.montagens.length+' montagens e '+catalog['patch-notes'].notas.length+' notas.');
