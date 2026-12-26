// Renders before/after plates with the same demo code the detail view runs live.
//   node tools/render-plates.mjs                 every plate
//   node tools/render-plates.mjs bloom caustics  just these
import puppeteer from 'puppeteer-core';
import { writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url));
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('No Chrome found. Set CHROME to its path.');
execFileSync(process.execPath, [at('tools/build.mjs')], { stdio: 'inherit' });

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 600000, args: ['--enable-gpu', '--use-angle=default', '--ignore-gpu-blocklist'] });
let failed = 0;
try {
  const open = async () => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error('page:', e.message));
    await page.addScriptTag({ path: at('dist/plate.js') });
    return page;
  };
  const first = await open();
  const ids = process.argv.length > 2 ? process.argv.slice(2) : await first.evaluate(() => window.plateIds);
  const work = async (page) => {
    for (let id; (id = ids.shift()); ) {
      const t0 = Date.now();
      try {
        const url = await page.evaluate((i) => window.renderPlate(i), id);
        const data = Buffer.from(url.split(',')[1], 'base64');
        for (const dir of ['public', 'dist']) writeFileSync(at(`${dir}/plates/${id}.webp`), data);
        console.log(`${id}  ${(data.length / 1024) | 0} KB  ${Date.now() - t0} ms`);
      } catch (e) { failed++; console.error(`FAILED ${id}\n${e.message.slice(0, 900)}`); }
    }
  };
  // three pages at once: quick, without starving the GPU
  await Promise.all([work(first), open().then(work), open().then(work)]);
} finally { await browser.close(); }
process.exitCode = failed ? 1 : 0;
