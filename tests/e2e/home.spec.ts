import { expect, test } from '@playwright/test';
import { mockManifest } from './fixtures';

test('la portada en español muestra el producto y navega a la descarga', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/');

  await expect(page).toHaveTitle(/Gateway SMS con tu Android/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/gateway sms/i);
  await expect(page.getByRole('navigation', { name: 'JaquiSMS Gateway' })).toBeVisible();
  await expect(
    page.getByText('La aplicación todavía no está disponible para descarga.').first(),
  ).toBeVisible();

  await page.getByRole('link', { name: /descargar para android/i }).first().click();
  await expect(page).toHaveURL(/\/download$/);
});

test('la versión inglesa conserva el prefijo /en y traduce el contenido', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/en');

  await expect(page).toHaveTitle(/Turn your Android phone into an SMS gateway/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(
    page
      .getByRole('navigation', { name: 'JaquiSMS Gateway' })
      .getByRole('link', { name: 'Documentation', exact: true }),
  ).toHaveAttribute('href', '/en/docs');
  await expect(
    page.getByText('The application is not available for download yet.').first(),
  ).toBeVisible();
});

test('el selector de idioma cambia de ES a EN manteniendo la ruta', async ({ page }) => {
  await mockManifest(page, 'unavailable');
  await page.goto('/faq');

  await page.getByRole('button', { name: 'Cambiar idioma' }).click();
  await page.getByRole('menuitemradio', { name: 'English' }).click();

  await expect(page).toHaveURL(/\/en\/faq$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
