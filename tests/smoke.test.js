import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CLASSES,CATALOG_META} from '../src/catalog.js';

test('catálogo oficial contém 46 classes',()=>{
  assert.equal(CLASSES.length,46);
  assert.equal(CATALOG_META.contentVersion,289);
  assert.ok(CLASSES.some(x=>x.nome==='Atirador de Elite'));
});
test('aplicativo pt-BR e telas principais',async()=>{
  const h=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(h,/lang="pt-BR"/);
  for(const s of ['function home','function create','function detail']) assert.ok(m.includes(s));
});
test('paleta aprovada',async()=>{
  const c=await readFile(new URL('../src/styles.css',import.meta.url),'utf8');
  for(const x of ['#211F28','#2B2934','#E5E1E8','#817A96','#AAA1BA']) assert.ok(c.includes(x));
});
test('não inventa cálculo de jogo',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/cálculos de pontos serão ativados com as regras oficiais/);
});

test('edição de níveis fica na primeira aba, acima dos atributos',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/id="level-base"/);
  assert.match(m,/id="level-job"/);
  assert.match(m,/id="save-levels"/);
  assert.doesNotMatch(m,/prompt\(/);
  assert.match(m,/if\(tab==='attrs'\)/);
});

test('cadastro oferece ID de conta opcional sem senha',async()=>{
  const m=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(m,/name="accountId"/);
  assert.match(m,/accountId:String\(f\.get\('accountId'\)\|\|' '\)\.trim\(\)|accountId:String\(f\.get\('accountId'\)\|\|'\'\)\.trim\(\)/);
});
