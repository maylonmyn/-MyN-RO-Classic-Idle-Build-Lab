import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const build = JSON.parse(await readFile(new URL('../data/custom-builds/sumo-sacerdote-full-suporte-99.json', import.meta.url), 'utf8'));
const classes = JSON.parse(await readFile(new URL('../data/catalog/classes.json', import.meta.url), 'utf8')).classes;
const classById = new Map(classes.map(c => [c.id, c]));

test('build FS identifica Sumo Sacerdote e preserva os atributos finais', () => {
  assert.equal(build.className, 'High_Priest');
  assert.deepEqual(build.level, {base: 99, job: 99});
  assert.deepEqual(build.attributes, {FOR: 1, AGI: 30, VIT: 70, INT: 90, DES: 70, SOR: 1});
  assert.equal(build.attributeAlternative.DES, 60);
});

test('todas as habilidades da build existem nas árvores de classe e respeitam o nível máximo', () => {
  for (const group of build.skillGroups) {
    const cls = classById.get(group.classId);
    assert.ok(cls, 'classe catalogada: ' + group.classId);
    const tree = new Map((cls.arvore || []).map(node => [node.skill, node]));
    for (const skill of group.skills) {
      const node = tree.get(skill.id);
      assert.ok(node, group.class + ': habilidade catalogada ' + skill.id);
      assert.ok(skill.level >= 0 && skill.level <= node.nivelMax, skill.id + ' dentro do nível máximo');
    }
  }
});

test('alternativas da build não são descartadas', () => {
  const variants = new Map(build.variants.map(v => [v.id, v]));
  assert.ok(variants.has('kyrie-5-basilica-5'));
  assert.ok(variants.has('gloria-2'));
  assert.ok(variants.has('escudo-magico-5'));
});

test('aba Build sugerida exibe a build FS salva para Sumo Sacerdote', async () => {
  const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /sumoSacerdoteBuild/);
  assert.match(main, /function renderCustomBuild\(el,c\)/);
  assert.match(main, /c\.className==='High_Priest'/);
  assert.match(main, /custom-build-variant/);
  assert.match(main, /não altera a ficha do personagem/i);
});
