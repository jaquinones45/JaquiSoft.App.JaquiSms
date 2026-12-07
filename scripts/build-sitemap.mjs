import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const routes = JSON.parse(await readFile(join(root, 'src/app/router/routes.json'), 'utf8'));
const siteUrl = (process.env.SITE_URL || 'https://jaquisms.jaquisoft.com').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

function localizedPath(path, locale) {
  if (locale === 'es') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

const entries = [];

for (const route of routes) {
  const es = `${siteUrl}${localizedPath(route.path, 'es')}`;
  const en = `${siteUrl}${localizedPath(route.path, 'en')}`;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="es" href="${es}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${en}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${es}" />`,
  ].join('\n');

  for (const url of [es, en]) {
    entries.push(
      [
        '  <url>',
        `    <loc>${url}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${route.changeFreq}</changefreq>`,
        `    <priority>${route.priority.toFixed(1)}</priority>`,
        alternates,
        '  </url>',
      ].join('\n'),
    );
  }
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries,
  '</urlset>',
  '',
].join('\n');

await mkdir(join(root, 'public'), { recursive: true });
await writeFile(join(root, 'public', 'sitemap.xml'), xml, 'utf8');
console.log(`sitemap.xml written with ${entries.length} URLs`);
