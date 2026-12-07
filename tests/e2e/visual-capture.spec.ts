import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

test.describe.configure({ mode: 'serial' });
test.setTimeout(180_000);

const widths = [360, 390, 768, 1024, 1440, 1920];
const outputDir = path.join(process.cwd(), 'docs', 'screenshots');

async function capture(
  page: import('@playwright/test').Page,
  route: string,
  name: string,
  width: number,
  theme: 'light' | 'dark',
) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(route);
  await page.evaluate((value) => localStorage.setItem('jaquisms-theme', value), theme);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.screenshot({
    path: path.join(outputDir, `${name}-${width}-${theme}.png`),
    fullPage: true,
  });
}

test('genera capturas reales de la portada en seis anchos y dos temas', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await mkdir(outputDir, { recursive: true });

  for (const theme of ['light', 'dark'] as const) {
    for (const width of widths) {
      await capture(page, '/', 'home', width, theme);
    }
  }
});

test('genera capturas de descarga y documentación en escritorio', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await mkdir(outputDir, { recursive: true });

  await capture(page, '/download', 'download', 1440, 'light');
  await capture(page, '/download', 'download', 1440, 'dark');
  await capture(page, '/docs/send-sms', 'docs', 1440, 'light');
});
