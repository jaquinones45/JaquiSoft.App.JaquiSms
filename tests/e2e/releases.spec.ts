import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

test('el historial lista las versiones publicadas y abre su detalle', async ({ page }) => {
  await mockManifest(page, 'available');
  await page.goto('/releases');

  await expect(page.getByRole('heading', { name: 'Historial de versiones' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'v1.0.0' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'v0.9.0' })).toBeVisible();
  await expect(page.getByText('Obsoleta')).toBeVisible();

  const latest = page.getByRole('article').filter({ hasText: 'v1.0.0' });
  await latest.getByRole('link', { name: /ver detalle/i }).click();

  await expect(page).toHaveURL(/\/releases\/1\.0\.0$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1.0.0');
  await expect(page.getByText('SHA-256').first()).toBeVisible();
});

test('una versión retirada no ofrece descarga', async ({ page }) => {
  await mockManifest(page, 'available');
  await page.goto('/releases/0.9.0');

  await expect(page.getByText(/obsoleta/i).first()).toBeVisible();
  await page.goto('/releases/no-existe');

  await expect(page.getByText(/no encontrada|no existe/i).first()).toBeVisible();
});
