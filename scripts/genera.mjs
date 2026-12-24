// node scripts/genera.mjs [https://tuosito.netlify.app]
// Se links.txt esiste, aggiorna solo l'indirizzo: il sorteggio resta lo stesso.
// Per rifare il sorteggio (i vecchi link smettono di funzionare): --nuovo
import { randomBytes, randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { seal } from '../public/core.js';
import { NAMES } from './nomi.mjs';

const args = process.argv.slice(2);
const base = (args.find((a) => a.startsWith('http')) ?? 'http://localhost:4173').replace(/\/+$/, '');
const linksFile = new URL('../links.txt', import.meta.url);
const dataFile = new URL('../public/data.js', import.meta.url);

const link = (name, token) => `${name.padEnd(10)} ${base}/#${token}`;

if (existsSync(linksFile) && !args.includes('--nuovo')) {
  const rows = readFileSync(linksFile, 'utf8').trim().split(/\r?\n/);
  const updated = rows.map((row) => {
    const [name, url] = row.split(/\s+/);
    return link(name, url.split('#')[1]);
  });
  writeFileSync(linksFile, updated.join('\n') + '\n');
  console.log('Sorteggio invariato, indirizzo dei link aggiornato in links.txt');
} else {
  let receivers;
  do {
    receivers = [...NAMES];
    for (let i = receivers.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
    }
  } while (receivers.some((r, i) => r === NAMES[i]));

  const draws = {};
  const rows = [];
  for (const [i, name] of NAMES.entries()) {
    const token = randomBytes(9).toString('base64url');
    const { id, box } = await seal(token, name, receivers[i]);
    draws[id] = box;
    rows.push(link(name, token));
  }
  const sorted = Object.fromEntries(Object.entries(draws).sort());
  writeFileSync(dataFile, `export const DRAWS = ${JSON.stringify(sorted, null, 2)};\n`);
  writeFileSync(linksFile, rows.join('\n') + '\n');
  console.log(`Sorteggio creato per ${NAMES.length} persone. Link in links.txt`);
}
