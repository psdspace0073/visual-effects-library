// Drives the built page in Chrome: npm run build && npm run test:browser. Set CHROME to use another browser binary.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import { byId, techniques } from '../src/data/index.js';

const url = new URL('../dist/index.html', import.meta.url).href;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=default', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const errors = [], pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(w, height, hash = '', reduce = false) {
  const p = await browser.newPage();
  p.on('pageerror', (e) => errors.push(`${w}px ${hash}: ${e.message}`));
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && errors.push(`${w}px: ${m.text()}`));
  await p.setViewport({ width: w, height, isMobile: w < 900, hasTouch: w < 900 });
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(url + hash);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
const split = (p, sel) => p.$eval(sel, (e) => parseFloat(e.style.getPropertyValue('--split')));

async function desktop() {
  const p = await open(1440, 900, '', true);
  assert.equal(await p.$$eval('#shelves .book', (e) => e.length), techniques.length);
  const card = '#geometry .book-slot:nth-child(2) .compare';
  await p.$eval(card, (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const b = await (await p.$(card)).boundingBox(), y = b.y + b.height / 2;
  await p.mouse.move(b.x + b.width / 2, y); await p.mouse.down(); await p.mouse.move(b.x + b.width * 0.9, y, { steps: 5 });
  assert.ok(Math.abs(await split(p, card) - 90) < 2, 'mouse drag moves the divider');
  await p.mouse.move(b.x - 200, y); await p.mouse.up();
  assert.equal(await split(p, card), 0, 'the divider stops at the edge');
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  assert.equal(await split(p, card), 2, 'arrow keys move the divider');
  assert.equal(await p.evaluate(() => location.hash), '', 'dragging does not open the book');
  await p.click('#geometry .turn:last-child'); await pause(300);
  assert.ok(await p.$eval('#geometry .row', (e) => e.scrollLeft) > 200, 'carousel buttons scroll the shelf');

  await p.type('input[name=q]', 'glass');
  assert.ok(await p.$$eval('#found .book', (e) => e.length) > 2, 'search finds books');
  await p.select('select[name=level]', '2');
  assert.deepEqual(await p.$$eval('#found .cover-foot span:first-child', (e) => [...new Set(e.map((x) => x.textContent))]), ['Intermediate']);
  await p.type('input[name=q]', 'qqq');
  assert.equal(await p.$eval('#none', (e) => e.hidden), false, 'empty state');
  await p.click('#clear');
  assert.equal(await p.$eval('#shelves', (e) => e.hidden), false);

  await p.focus('#water .open-book'); await p.keyboard.press('Enter');
  await p.waitForSelector('dialog[open] .is-live', { timeout: 15000 });
  await p.click('dialog .small-book'); await pause(500);
  assert.ok(byId.has(await p.evaluate(() => location.hash.slice(1))));
  assert.equal(await p.$eval('#open-title', (e) => e.textContent), byId.get(await p.evaluate(() => location.hash.slice(1))).name, 'related books open');
  await p.goBack(); await pause(400);
  assert.equal(await p.$eval('#open-title', (e) => e.textContent), 'Water Caustics', 'back returns to the previous book');
  await p.keyboard.press('Escape'); await pause(400);
  assert.equal(await p.$('dialog[open]'), null);
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Water Caustics', 'focus returns to the shelf');
  assert.equal(await p.evaluate(() => location.hash), '');
  await p.close();
}

async function layouts() {
  for (const w of [360, 390, 700, 1024, 1440]) {
    const p = await open(w, 800, '', true);
    const bad = await p.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('page scrolls sideways');
      for (const l of document.querySelectorAll('.label')) if (l.scrollHeight > l.clientHeight + 1) out.push(`label overflows: ${l.querySelector('h3').textContent} by ${l.scrollHeight - l.clientHeight}px`);
      for (const l of document.querySelectorAll('.cover-head, .cover-foot')) if (l.scrollWidth > l.clientWidth + 1) out.push(`cut off: ${l.textContent}`);
      return out;
    });
    await p.evaluate(() => { location.hash = 'smoothed-particle-hydrodynamics'; }); await pause(500);
    if (await p.$eval('dialog', (d) => d.scrollWidth > d.clientWidth)) bad.push('open book scrolls sideways');
    errors.push(...bad.map((b) => `${w}px: ${b}`));
    await p.close();
  }
}

async function touch() {
  const p = await open(390, 844), sel = '.window .compare';
  await pause(4200);
  const b = await (await p.$(sel)).boundingBox();
  await p.touchscreen.touchStart(b.x + b.width / 2, b.y + 60); await p.touchscreen.touchMove(b.x + b.width * 0.25, b.y + 62); await p.touchscreen.touchEnd();
  assert.ok(Math.abs(await split(p, sel) - 25) < 3, 'touch drag moves the divider');
  await p.close();
}

async function live(ids) { // every book opens and draws its own demo
  const p = await open(1200, 860);
  for (const id of ids) {
    const t0 = Date.now();
    await p.bringToFront();
    await p.evaluate((i) => { location.hash = i; }, id);
    const ok = await p.waitForFunction((n) => document.querySelector('#open-title')?.textContent === n && document.querySelector('dialog .is-live'), { timeout: 20000 }, byId.get(id).name).catch(() => 0);
    if (!ok) { errors.push(`${id}: live demo did not start`); continue; }
    const ready = Date.now() - t0, fps = await p.evaluate(() => new Promise((r) => { let n = 0; const s = performance.now(), f = () => (++n, performance.now() - s < 400 ? requestAnimationFrame(f) : r(Math.round(n / 0.4))); requestAnimationFrame(f); }));
    if (ready > 2500 || fps < 24) console.log(`slow: ${id} ready in ${ready} ms, ${fps} fps`);
  }
  await p.close();
}

const only = process.argv[2];
if (only !== 'live') await Promise.all([desktop(), layouts(), touch()]);
if (only !== 'ui') await live(process.argv[3]?.split(',') ?? techniques.map((t) => t.id));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
console.log('Browser checks passed.');
