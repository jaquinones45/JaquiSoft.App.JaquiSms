import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { Hero } from '@/components/marketing/hero';
import { useLatestRelease } from '@/hooks/useRelease';
import { renderWithProviders } from '@/test/render';
import { createRelease } from '@/test/fixtures';

vi.mock('@/hooks/useRelease', () => ({ useLatestRelease: vi.fn() }));

const latest = vi.mocked(useLatestRelease);

beforeEach(() => {
  latest.mockReturnValue({
    data: { kind: 'available', release: createRelease() },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  } as never);
});

describe('Hero', () => {
  it('muestra el mensaje principal y los CTA de descarga y documentación', () => {
    renderWithProviders(<Hero />);

    expect(
      screen.getByRole('heading', { level: 1, name: /gateway sms/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /descargar para android/i })).toHaveAttribute(
      'href',
      '/download',
    );
    expect(screen.getByRole('link', { name: /ver documentación/i })).toHaveAttribute(
      'href',
      '/docs',
    );
  });

  it('publica los metadatos reales de la última versión disponible', () => {
    renderWithProviders(<Hero />);

    expect(screen.getByText('v1.0.0')).toBeInTheDocument();
    expect(screen.getByText('11,8 MB')).toBeInTheDocument();
    expect(screen.getByText('Android 8.0+')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver versión/i })).toHaveAttribute(
      'href',
      '/releases/1.0.0',
    );
  });

  it('no inventa una versión cuando no hay APK publicado', () => {
    latest.mockReturnValue({
      data: { kind: 'unavailable' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as never);

    renderWithProviders(<Hero />);

    expect(
      screen.getByText(/la aplicación todavía no está disponible para descarga/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^v\d+\.\d+\.\d+/)).not.toBeInTheDocument();
  });

  it('enlaza las rutas con prefijo /en cuando el locale es inglés', () => {
    renderWithProviders(<Hero />, { route: '/en' });

    expect(screen.getByRole('link', { name: /download for android/i })).toHaveAttribute(
      'href',
      '/en/download',
    );
    expect(screen.getByRole('link', { name: /view documentation/i })).toHaveAttribute(
      'href',
      '/en/docs',
    );
  });
});
