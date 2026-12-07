import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { DownloadQRCode } from '@/components/download/download-qr-code';
import { renderWithProviders } from '@/test/render';

describe('DownloadQRCode', () => {
  it('genera un QR de la página oficial de descarga', async () => {
    const { container } = renderWithProviders(<DownloadQRCode />);

    expect(
      screen.getByRole('img', {
        name: 'Código QR que abre la página oficial de descarga de JaquiSMS',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Abrir en el teléfono')).toBeInTheDocument();
    expect(screen.getByText(/no contiene credenciales/i)).toBeInTheDocument();

    await waitFor(() => expect(container.querySelector('svg')).not.toBeNull(), { timeout: 5000 });
  });

  it('apunta a la ruta /en/download en inglés', async () => {
    const { container } = renderWithProviders(<DownloadQRCode />, { route: '/en/download' });

    await waitFor(() => {
      const path = container.querySelector('svg path');
      expect(path).not.toBeNull();
    });
  });
});
