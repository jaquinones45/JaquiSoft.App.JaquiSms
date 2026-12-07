import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

test('la documentación muestra navegación lateral y el endpoint de envío', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/docs/send-sms');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(/enviar sms/i);
  await expect(page.getByText('POST /sms/send').first()).toBeVisible();
  await expect(page.getByText('X-API-Key').first()).toBeVisible();

  await page.getByRole('link', { name: /webhooks/i }).first().click();
  await expect(page).toHaveURL(/\/docs\/webhooks$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/webhook/i);
});

test('la documentación en inglés mantiene el contenido y el idioma', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/en/docs/authentication');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/authentication/i);
});

test('las integraciones oficiales y de ejemplo son accesibles', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/integrations');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('JaquiLead').first()).toBeVisible();
  await expect(page.getByText('Node.js').first()).toBeVisible();
});
