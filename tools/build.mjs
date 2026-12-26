// Bundles src/ into dist/ as one classic script, so dist/index.html also opens straight from disk.
import * as esbuild from 'esbuild';
import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
mkdirSync('dist', { recursive: true });
cpSync('public', 'dist', { recursive: true });

const options = {
  entryPoints: { app: 'src/main.js', plate: 'src/plate.js', styles: 'src/styles.css' },
  outdir: 'dist', bundle: true, format: 'iife', target: 'es2022', charset: 'utf8', external: ['*.woff2', '*.webp'], logLevel: 'info',
};
if (process.argv.includes('--serve')) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: 'dist', port: 5173 });
  console.log(`Library open at http://localhost:${port}  (files in public/ are copied at start-up)`);
} else await esbuild.build(options);
