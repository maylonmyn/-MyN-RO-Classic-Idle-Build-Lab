'use strict';
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(process.cwd(), 'catalogo_lab.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const issues = [];
const normalizedSources = [['manifesto','manifesto.json'],['itens','itens.json'],['monstros','monstros.json'],['mapas','mapas.json'],['skills','skills.json'],['classes','classes.json'],['tabelas','tabelas.json'],['builds','builds.json'],['montagens','montagens.json'],['indice','indice.json'],['patch-notes','patch-notes.json']];
for (const [key, sourceFile] of normalizedSources) {
  const normalized = JSON.parse(fs.readFileSync(path.join(process.cwd(), sourceFile), 'utf8'));
  if (JSON.stringify(data[key]) !== JSON.stringify(normalized)) issues.push('Catálogo consolidado desatualizado em relação a ' + sourceFile);
}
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
  monstros: arr(data.monstros?.monstros).length, mapas: arr(data.mapas?.mapas).length,
  builds: builds.length, montagens: montages.length
})) {
  if (expected[key] !== actual) issues.push('Contagem divergente em ' + key + ': manifesto=' + expected[key] + ', real=' + actual);
}
for (const item of items) {
  const minLevel = Number(item.nivelMin) || 0, maxLevel = Number(item.nivelMax) || 0;
  if (minLevel > 99 || maxLevel > 99 || (maxLevel > 0 && minLevel > maxLevel)) issues.push('Requisito de nível inválido no item: ' + item.id);
}
const classNames = new Set(classes.map(x => x.nome));
const classMap = new Map(classes.map(x => [x.id, x]));
for (const item of items) {
  for (const key of arr(item.classesChave)) if (!classMap.has(key)) issues.push('Classe de item ausente: ' + item.id + '/' + key);
  for (const name of arr(item.classes)) if (!classNames.has(name)) issues.push('Nome de classe de item ausente: ' + item.id + '/' + name);
}
for (const skill of skills) {
  for (const entry of arr(skill.classes)) if (!classMap.has(entry.classe)) issues.push('Classe de habilidade ausente: ' + skill.id + '/' + entry.classe);
}
for (const build of builds) {
  if (!arr(build.papel).length) issues.push('Build sem função catalogada: ' + build.id);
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
const mobIds = unique(arr(data.monstros?.monstros).map(x => String(x.id)), 'monstros');
const mapIds = unique(arr(data.mapas?.mapas).map(x => String(x.id)), 'mapas');
const mobsById = new Set(arr(data.monstros?.monstros).map(x => String(x.id)));
const mapsById = new Set(arr(data.mapas?.mapas).map(x => String(x.id)));
for (const skill of skills) {
  for (const cls of arr(skill.classes)) {
    for (const req of arr(cls.preReq)) {
      if (!skillIds.has(req.skill)) issues.push('Pré-requisito de habilidade ausente: ' + skill.id + '/' + req.skill);
    }
  }
}
for (const mob of arr(data.monstros?.monstros)) {
  for (const map of arr(mob.mapas)) {
    if (!mapsById.has(String(map.mapa))) issues.push('Mapa ausente na rota do monstro: ' + mob.id + '/' + map.mapa);
  }
  for (const drop of arr(mob.drops)) {
    if (!itemIds.has(String(drop.item))) issues.push('Drop de monstro ausente no catálogo: ' + mob.id + '/' + drop.item);
  }
}
for (const map of arr(data.mapas?.mapas)) {
  for (const mob of arr(map.monstros)) {
    if (!mobsById.has(String(mob.mob))) issues.push('Monstro ausente no mapa: ' + map.id + '/' + mob.mob);
  }
  for (const item of arr(map.itensDestaque)) {
    if (!itemIds.has(String(item))) issues.push('Item em destaque ausente no mapa: ' + map.id + '/' + item);
  }
}
for (const build of builds) {
  for (const phase of arr(build.fases)) {
    for (const route of arr(phase.rota)) {
      if (!mapsById.has(String(route.mapa))) issues.push('Mapa ausente na rota da build: ' + build.id + '/' + phase.id + '/' + route.mapa);
      for (const mob of arr(route.alvos)) {
        if (!mobsById.has(String(mob))) issues.push('Monstro ausente na rota da build: ' + build.id + '/' + phase.id + '/' + mob);
      }
    }
    for (const gear of [...arr(phase.equipamento), ...arr(phase.cartas)]) {
      if (!itemIds.has(String(gear.item))) issues.push('Equipamento/carta ausente na build: ' + build.id + '/' + phase.id + '/' + gear.item);
    }
  }
}
for (const m of montages) {
  if (!buildIds.has(m.build)) issues.push('Montagem órfã: ' + m.build + '/' + m.fase);
  if (m.job && !classIds.has(m.job)) issues.push('Classe de montagem ausente: ' + m.job);
  const phaseLevels = arr(m.niveis);
  if (phaseLevels.length !== 2 || !Number.isInteger(Number(phaseLevels[0])) || !Number.isInteger(Number(phaseLevels[1])) || Number(phaseLevels[0]) < 1 || Number(phaseLevels[1]) < Number(phaseLevels[0]) || Number(phaseLevels[1]) > 99) issues.push('Faixa de nível inválida na montagem: ' + m.build + '/' + m.fase);
  const phaseSkillLevels = new Map(arr(m.skills).map(sk => [sk.name, Number(sk.level)]));
  for (const sk of arr(m.skills)) {
    if (!skillIds.has(sk.name)) issues.push('Skill de montagem ausente: ' + m.build + '/' + m.fase + '/' + sk.name);
    else {
      const skill = skills.find(x => x.id === sk.name);
      if (!Number.isInteger(Number(sk.level)) || Number(sk.level) < 1 || Number(sk.level) > Number(skill.nivelMax || 1)) issues.push('Nível de habilidade fora do máximo catalogado: ' + m.build + '/' + m.fase + '/' + sk.name + '/' + sk.level);
      const classSkill = arr(skill.classes).find(entry => entry.classe === m.job);
      for (const req of arr(classSkill?.preReq)) {
        if ((phaseSkillLevels.get(req.skill) || 0) < Number(req.level || 1)) issues.push('Pré-requisito de habilidade não atendido na montagem: ' + m.build + '/' + m.fase + '/' + sk.name + ' requer ' + req.skill + ' Nv. ' + req.level);
      }
    }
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