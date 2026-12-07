import { expect, test } from '@playwright/test';
import { mockManifest, release } from './fixtures';

test.describe('descarga de APK', () => {
  test('con versión publicada muestra el APK real y su checksum', async ({ page }) => {
    await mockManifest(page, 'available');
    await page.goto('/download');

    const download = page.locator(`a[href="${release.downloadUrl}"]`).first();
    await expect(download).toBeVisible();
    await expect(download).toHaveAttribute('download', '');
    await expect(page.getByText('1.0.0').first()).toBeVisible();
    await expect(page.getByText(release.sha256).first()).toBeVisible();
  });

  test('sin publicación muestra el mensaje exacto y deshabilita la descarga', async ({ page }) => {
    await mockManifest(page, 'unavailable');
    await page.goto('/download');

    await expect(
      page.getByText('La aplicación todavía no está disponible para descarga.').first(),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /descargar apk/i }).first()).toBeDisabled();
    await expect(page.getByText('Publicación pendiente')).toBeVisible();
  });

  test('con manifiesto inválido bloquea la descarga por seguridad', async ({ page }) => {
    await mockManifest(page, 'invalid');
    await page.goto('/download');

    await expect(page.getByText(/no es válido\. La descarga está deshabilitada/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /reintentar/i }).first()).toBeVisible();
    await expect(page.locator('a[href$=".apk"]')).toHaveCount(0);
  });

  test('con error del servidor permite reintentar', async ({ page }) => {
    await mockManifest(page, 'server-error');
    await page.goto('/download');

    await expect(page.getByText(/no se pudo consultar el manifiesto/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /reintentar/i }).first()).toBeVisible();
  });

  test('sin red informa el problema de conexión', async ({ page }) => {
    await mockManifest(page, 'network-error');
    await page.goto('/download');

    await expect(page.getByText(/^sin conexión/i).first()).toBeVisible();
  });
});
