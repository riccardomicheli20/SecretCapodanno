// node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { open, seal } from '../public/core.js';
import { DRAWS } from '../public/data.js';
import { NAMES } from '../scripts/nomi.mjs';

const linksFile = new URL('../links.txt', import.meta.url);

test('17 nomi, tutti diversi', () => {
  assert.equal(NAMES.length, 17);
  assert.equal(new Set(NAMES).size, 17);
});

test('il sorteggio pubblicato: ognuno dà e riceve una volta sola, mai a sé stesso', { skip: !existsSync(linksFile) }, async () => {
  const rows = readFileSync(linksFile, 'utf8').trim().split(/\r?\n/).map((r) => r.split(/\s+/));
  assert.equal(rows.length, NAMES.length);
  assert.equal(Object.keys(DRAWS).length, NAMES.length);

  const tokens = rows.map(([, url]) => url.split('#')[1]);
  assert.equal(new Set(tokens).size, NAMES.length, 'due persone hanno lo stesso link');

  const results = [];
  for (const [i, token] of tokens.entries()) {
    const result = await open(token, DRAWS);
    assert.ok(result, `link di ${rows[i][0]} non valido`);
    assert.equal(result.giver, rows[i][0]);
    assert.notEqual(result.receiver, result.giver);
    assert.deepEqual(await open(token, DRAWS), result, 'il link deve dare sempre lo stesso nome');
    results.push(result);
  }
  const sorted = [...NAMES].sort();
  assert.deepEqual(results.map((r) => r.giver).sort(), sorted);
  assert.deepEqual(results.map((r) => r.receiver).sort(), sorted);
});

test('un token sbagliato non apre niente', async () => {
  assert.equal(await open('sbagliato', DRAWS), null);
});

test('data.js non contiene nomi in chiaro', () => {
  const data = readFileSync(new URL('../public/data.js', import.meta.url), 'utf8');
  for (const name of NAMES) assert.ok(!data.includes(name));
});

test('seal e open sono inversi', async () => {
  const { id, box } = await seal('abc', 'Tomminaso', 'Tomminaso');
  assert.deepEqual(await open('abc', { [id]: box }), { giver: 'Tomminaso', receiver: 'Tomminaso' });
});
