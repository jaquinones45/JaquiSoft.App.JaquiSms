import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const assets = join(dist, 'assets');

const files = await readdir(assets);
const pick = (prefix) => files.find((file) => file.startsWith(prefix) && file.endsWith('.woff2'));
const inter = pick('inter-latin-wght-normal-');
const display = pick('space-grotesk-latin-wght-normal-');
if (!inter || !display) {
  throw new Error('No se encontraron los archivos woff2 latin de Inter y Space Grotesk en dist/assets.');
}

const links = [
  `<link rel="preload" href="/assets/${inter}" as="font" type="font/woff2" crossorigin />`,
  `<link rel="preload" href="/assets/${display}" as="font" type="font/woff2" crossorigin />`,
].join('\n    ');

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) result.push(full);
  }
  return result;
}

const pages = await htmlFiles(dist);
let injected = 0;
for (const page of pages) {
  const html = await readFile(page, 'utf8');
  if (html.includes('rel="preload" href="/assets/inter-latin')) continue;
  await writeFile(page, html.replace('</head>', `    ${links}\n  </head>`), 'utf8');
  injected += 1;
}

console.log(`font preload injected into ${injected}/${pages.length} pages`);
