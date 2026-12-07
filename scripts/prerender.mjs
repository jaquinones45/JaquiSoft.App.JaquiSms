import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = join(root, 'dist');
const ssrEntry = join(root, 'dist-ssr', 'entry-server.js');

const template = await readFile(join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--seo-->')) {
  throw new Error(
    'dist/index.html no contiene el marcador <!--seo-->. Ejecuta `pnpm build:client` para regenerar la plantilla limpia antes de `pnpm prerender`.',
  );
}
const routes = JSON.parse(await readFile(join(root, 'src/app/router/routes.json'), 'utf8'));
const { render } = await import(pathToFileURL(ssrEntry).href);

const siteUrl = (process.env.SITE_URL || 'https://jaquisms.jaquisoft.com').replace(/\/+$/, '');
const locales = ['es', 'en'];

function localizedPath(path, locale) {
  if (locale === 'es') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

function buildPage(result) {
  return template
    .replace('<html lang="es">', `<html lang="${result.lang}">`)
    .replace('<!--seo-->', result.head)
    .replace('<div id="root"></div>', `<div id="root">${result.html}</div>`);
}

let count = 0;

for (const route of routes.filter((entry) => entry.prerender)) {
  for (const locale of locales) {
    const path = localizedPath(route.path, locale);
    const result = await render(path);
    const outDir = path === '/' ? dist : join(dist, ...path.split('/').filter(Boolean));
    await mkdir(outDir, { recursive: true });
    await writeFile(join(outDir, 'index.html'), buildPage(result), 'utf8');
    count += 1;
    console.log(`prerender ${path} -> ${join(outDir, 'index.html')}`);
  }
}

const notFound = await render('/404');
await writeFile(join(dist, '404.html'), buildPage(notFound), 'utf8');
console.log('prerender /404 -> 404.html');

const summary = {
  generatedAt: new Date().toISOString(),
  siteUrl,
  pages: count,
  note: 'Páginas generadas desde src/app/router/routes.json (ES y EN). /releases/:version se resuelve en cliente.',
};
await writeFile(join(dist, 'prerender-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
console.log(`prerender completed: ${count} pages + 404 (${dirname(join(dist, 'index.html'))})`);
