import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('a aplicação declara português brasileiro e ponto de montagem', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /id="app"/);
});

test('a identidade visual aprovada está definida', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  for (const color of ['#77718A', '#A69DB5', '#D5CFD9', '#34323D', '#E9E6E2']) {
    assert.ok(css.includes(color), `cor ausente: ${color}`);
  }
});

test('a especificação proíbe inventar dados de jogo', async () => {
  const spec = await readFile(new URL('../docs/PRODUCT_SPEC.md', import.meta.url), 'utf8');
  assert.match(spec, /Não inventar/);
  assert.match(spec, /exclusivamente a Wiki oficial/);
});
