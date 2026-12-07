import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DownloadButton } from '@/components/download/download-button';
import { useLatestRelease } from '@/hooks/useRelease';
import { ReleaseServiceError } from '@/services/releaseService';
import { renderWithProviders } from '@/test/render';
import { createRelease } from '@/test/fixtures';

vi.mock('@/hooks/useRelease', () => ({ useLatestRelease: vi.fn() }));

const latest = vi.mocked(useLatestRelease);
const refetch = vi.fn();

function mockLatest(result: Record<string, unknown>) {
  latest.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch,
    ...result,
  } as never);
}

beforeEach(() => {
  refetch.mockReset();
});

describe('DownloadButton', () => {
  it('muestra el estado de carga', () => {
    mockLatest({ isLoading: true });
    renderWithProviders(<DownloadButton />);
    expect(screen.getByRole('button', { name: /consultando/i })).toBeDisabled();
  });

  it('enlaza al APK publicado con atributo download', () => {
    const release = createRelease();
    mockLatest({ data: { kind: 'available', release } });
    renderWithProviders(<DownloadButton />);

    const link = screen.getByRole('link', { name: /descargar apk/i });
    expect(link).toHaveAttribute('href', release.downloadUrl);
    expect(link).toHaveAttribute('download');
    expect(screen.getByText(/v1\.0\.0/)).toBeInTheDocument();
  });

  it('deshabilita la descarga con el mensaje exacto cuando no hay versión', () => {
    mockLatest({ data: { kind: 'unavailable' } });
    renderWithProviders(<DownloadButton />);

    expect(screen.getByRole('button', { name: /descargar apk/i })).toBeDisabled();
    expect(
      screen.getByText(/la aplicación todavía no está disponible para descarga\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/cuando se publique una versión firmada/i),
    ).toBeInTheDocument();
  });

  it('no permite descargar una versión retirada', () => {
    mockLatest({ data: { kind: 'available', release: createRelease({ status: 'withdrawn' }) } });
    renderWithProviders(<DownloadButton />);

    expect(screen.getByRole('button', { name: /descargar apk/i })).toBeDisabled();
    expect(screen.getByText(/fue retirada y no se puede descargar/i)).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('informa un manifiesto inválido y ofrece reintentar', async () => {
    const user = userEvent.setup();
    mockLatest({
      isError: true,
      error: new ReleaseServiceError('invalid-manifest', 'invalid'),
    });
    renderWithProviders(<DownloadButton />);

    expect(screen.getByText(/manifiesto de versiones no es válido/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'latest.json' })).toHaveAttribute(
      'href',
      'https://downloads.jaquisoft.com/jaquisms/latest.json',
    );

    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('muestra el mensaje de sin conexión cuando el navegador está offline', () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    mockLatest({ isError: true, error: new ReleaseServiceError('network', 'offline') });
    renderWithProviders(<DownloadButton />);

    expect(screen.getByText(/sin conexión/i)).toBeInTheDocument();
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });
});
