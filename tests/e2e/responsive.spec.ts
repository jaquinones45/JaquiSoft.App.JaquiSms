import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

const widths = [360, 390, 768, 1024, 1440, 1920];

for (const width of widths) {
  test(`la portada no desborda horizontalmente a ${width}px`, async ({ page }) => {
    await mockManifest(page, 'unavailable');
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - window.innerWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test('el tema oscuro se aplica y persiste tras recargar', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/');

  await page.getByRole('button', { name: 'Cambiar tema' }).click();
  await page.getByRole('menuitemradio', { name: 'Oscuro' }).click();

  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});
