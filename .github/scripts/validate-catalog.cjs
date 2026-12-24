'use strict';
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(process.cwd(), 'catalogo_lab.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const issues = [];
const arr = value => Array.isArray(value) ? value : [];
const unique = (values, label) => {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) issues.push('ID duplicado em ' + label + ': ' + value);
    seen.add(value);
  }
  return seen;
};
const items = arr(data.itens?.itens);
const skills = arr(data.skills?.skills);
const classes = arr(data.classes?.classes);
const builds = arr(data.builds?.builds);
const montages = arr(data.montagens?.montagens);
const itemIds = unique(items.map(x => String(x.id)), 'itens');
const itemsById = new Map(items.map(x => [String(x.id), x]));
const skillIds = unique(skills.map(x => x.id), 'skills');
const classIds = unique(classes.map(x => x.id), 'classes');
const buildIds = unique(builds.map(x => x.id), 'builds');

const expected = data.manifesto?.contagens || {};
for (const [key, actual] of Object.entries({
  itens: items.length, skills: skills.length, classes: classes.length,
  builds: builds.length, montagens: montages.length
})) {
  if (expected[key] !== actual) issues.push('Contagem divergente em ' + key + ': manifesto=' + expected[key] + ', real=' + actual);
}
for (const c of classes) {
  for (const node of arr(c.arvore)) {
    if (!skillIds.has(node.skill)) issues.push('Skill ausente na árvore ' + c.id + ': ' + node.skill);
  }
}
for (const b of builds) {
  if (!classIds.has(b.classe)) issues.push('Classe ausente na build ' + b.id + ': ' + b.classe);
  if (!montages.some(m => m.build === b.id)) issues.push('Build sem montagem: ' + b.id);
}
for (const m of montages) {
  if (!buildIds.has(m.build)) issues.push('Montagem órfã: ' + m.build + '/' + m.fase);
  if (m.job && !classIds.has(m.job)) issues.push('Classe de montagem ausente: ' + m.job);
  for (const sk of arr(m.skills)) {
    if (!skillIds.has(sk.name)) issues.push('Skill de montagem ausente: ' + m.build + '/' + m.fase + '/' + sk.name);
  }
  for (const gear of arr(m.equipamento)) {
    if (!itemIds.has(String(gear.id))) issues.push('Item de montagem ausente: ' + m.build + '/' + m.fase + '/' + gear.id);
    const equippedItem = itemsById.get(String(gear.id));
    if (equippedItem && (!Array.isArray(equippedItem.classesChave) || !equippedItem.classesChave.length)) issues.push('Compatibilidade de classe não catalogada: ' + m.build + '/' + m.fase + '/' + gear.id);
    if (equippedItem && m.job && Array.isArray(equippedItem.classesChave) && !equippedItem.classesChave.includes(m.job)) issues.push('Equipamento incompatível com classe da etapa: ' + m.build + '/' + m.fase + '/' + gear.id + ' (' + m.job + ')');
    if (equippedItem && gear.nivelMin !== undefined && Number(gear.nivelMin) !== Number(equippedItem.nivelMin)) issues.push('Nível mínimo divergente no equipamento: ' + m.build + '/' + m.fase + '/' + gear.id);
    for (const cardId of arr(gear.cartasIds)) {
      if (!itemIds.has(String(cardId))) issues.push('Carta de montagem ausente: ' + m.build + '/' + m.fase + '/' + cardId);
    }
  }
}
if (issues.length) {
  console.error('Validação do catálogo falhou (' + issues.length + ' problema(s)):');
  issues.forEach(issue => console.error(' - ' + issue));
  process.exitCode = 1;
} else {
  console.log('Catálogo íntegro: ' + items.length + ' itens, ' + skills.length + ' skills, ' +
    classes.length + ' classes, ' + builds.length + ' builds e ' + montages.length + ' montagens.');
}