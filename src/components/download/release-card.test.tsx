import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { ReleaseCard } from '@/components/download/release-card';
import { renderWithProviders } from '@/test/render';
import { createRelease } from '@/test/fixtures';

describe('ReleaseCard', () => {
  it('resume la versión con sus metadatos y acciones', () => {
    renderWithProviders(<ReleaseCard release={createRelease()} isLatest />);

    expect(screen.getByRole('heading', { name: 'v1.0.0' })).toBeInTheDocument();
    expect(screen.getByText('Última')).toBeInTheDocument();
    expect(screen.getByText('Estable')).toBeInTheDocument();
    expect(screen.getByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('11,8 MB')).toBeInTheDocument();
    expect(screen.getByText('arm64-v8a, armeabi-v7a')).toBeInTheDocument();

    const download = screen.getByRole('link', { name: /descargar/i });
    expect(download).toHaveAttribute(
      'href',
      'https://downloads.jaquisoft.com/jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk',
    );
    expect(screen.getByRole('link', { name: /ver detalle/i })).toHaveAttribute(
      'href',
      '/releases/1.0.0',
    );
  });

  it('oculta la descarga de una versión retirada', () => {
    renderWithProviders(
      <ReleaseCard release={createRelease({ status: 'withdrawn', version: '0.8.0' })} />,
    );

    expect(screen.getByText('Retirada')).toBeInTheDocument();
    expect(screen.getByText(/fue retirada y no se puede descargar/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /descargar/i })).not.toBeInTheDocument();
  });

  it('usa las rutas en inglés cuando corresponde', () => {
    renderWithProviders(<ReleaseCard release={createRelease()} />, { route: '/en/releases' });

    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute(
      'href',
      '/en/releases/1.0.0',
    );
  });
});
