import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const localesDir = join(root, 'src', 'locales');
const locales = ['es', 'en'];

async function loadNamespace(locale, file) {
  const raw = await readFile(join(localesDir, locale, file), 'utf8');
  return JSON.parse(raw);
}

function flatten(value, prefix = '', output = new Set()) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => flatten(item, `${prefix}[${index}]`, output));
    return output;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, output);
    }
    return output;
  }
  output.add(prefix);
  return output;
}

const esFiles = (await readdir(join(localesDir, 'es'))).filter((file) => file.endsWith('.json'));
let failed = false;

for (const file of esFiles) {
  let enFile;
  try {
    enFile = await loadNamespace('en', file);
  } catch {
    console.error(`MISSING en/${file}`);
    failed = true;
    continue;
  }

  const esKeys = flatten(await loadNamespace('es', file));
  const enKeys = flatten(enFile);
  const missingInEn = [...esKeys].filter((key) => !enKeys.has(key));
  const missingInEs = [...enKeys].filter((key) => !esKeys.has(key));

  if (missingInEn.length || missingInEs.length) {
    failed = true;
    console.error(`\n${file}:`);
    for (const key of missingInEn) console.error(`  missing in en: ${key}`);
    for (const key of missingInEs) console.error(`  missing in es: ${key}`);
  } else {
    console.log(`ok ${file} (${esKeys.size} keys)`);
  }
}

if (failed) {
  console.error('\nLocale files are not in sync.');
  process.exit(1);
}

console.log(`\n${esFiles.length} namespaces in sync for ${locales.join(' / ')}.`);
