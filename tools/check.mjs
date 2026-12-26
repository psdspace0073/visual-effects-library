// Data checks: every seed term accounted for, every record complete, every link and plate present, search behaves.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { categories, techniques, byId, search } from '../src/data/index.js';
import { demos } from '../src/demos/index.js';
import excluded from '../src/data/seed-audit.js';

const root = new URL('../', import.meta.url);
const norm = (s) => s.toLowerCase().replace(/colour/g, 'color').replace(/&#x20;|\\/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const problems = [];
const need = (ok, msg) => ok || problems.push(msg);

// --- records
need(byId.size === techniques.length, 'duplicate technique ids');
need(categories.length === 16, 'expected 16 shelves');
for (const t of techniques) {
  for (const k of ['name', 'sub', 'line', 'change', 'what', 'impact', 'how', 'when', 'prompt']) need(typeof t[k] === 'string' && t[k].length > 2, `${t.id}: missing ${k}`);
  need([1, 2, 3].includes(t.level), `${t.id}: bad level`);
  need(t.tags?.length && t.apps?.length && Array.isArray(t.aliases), `${t.id}: needs tags, apps and aliases`);
  need(['real', 'concept'].includes(t.demo?.kind) && t.demo.note, `${t.id}: demo label`);
  need(t.related?.length >= 3 && new Set(t.related).size === t.related.length, `${t.id}: needs three distinct related books`);
  for (const r of t.related) need(byId.has(r) && r !== t.id, `${t.id}: related "${r}" does not exist`);
  need(t.related.some((r) => byId.get(r)?.category !== t.category), `${t.id}: nothing related on another shelf`);
  need(demos[t.id], `${t.id}: no demo`);
  need(existsSync(new URL(`public/plates/${t.id}.webp`, root)), `${t.id}: no plate, run npm run plates ${t.id}`);
  if (t.ref) need(/^https:\/\//.test(t.ref[1]), `${t.id}: bad reference`);
}
for (const id of Object.keys(demos)) need(byId.has(id), `demo ${id} has no book`);

// --- seed list
const known = new Set([...techniques.flatMap((t) => [t.name, ...t.aliases]), ...Object.keys(excluded)].map(norm));
const list = readFileSync(new URL('list.md', root), 'utf8').split('### ').join('\n### ').split(/^# \*\*4\./m)[0];
const seed = new Set();
for (const row of list.matchAll(/^\| *([^|]+?) *\|/gm)) { const s = row[1].replace(/\*/g, '').trim(); if (!/^(-+|Keyword|Discipline)$/.test(s)) seed.add(s); }
for (const [, a] of list.matchAll(/^- ([A-Z][^.:*\n]+)$/gm)) seed.add(a.trim());
need(seed.size > 200, `only ${seed.size} seed terms parsed from list.md`);
for (const s of seed) need(known.has(norm(s)) || known.has(norm(s.replace(/\(.*?\)/g, ''))) || known.has(norm(s.match(/\((.*?)\)/)?.[1] ?? '-')), `seed term not covered: ${s}`);

// --- search
assert.equal(search('sunflower')[0].id, 'phyllotaxis');
assert.equal(search('bokeh')[0].id, 'depth-of-field');
assert.equal(search('colour harm')[0].id, 'color-harmonization');
assert.equal(search('zzz').length, 0);
assert.equal(search('').length, techniques.length);
assert.ok(search('light', { category: 'lighting', level: 1 }).every((t) => t.category === 'lighting' && t.level === 1));

if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problems`); process.exit(1); }
console.log(`${techniques.length} books on ${categories.length} shelves, ${seed.size} seed terms covered, ${techniques.filter((t) => t.fresh).length} added by research, ${techniques.filter((t) => t.demo.kind === 'real').length} working algorithms.`);
