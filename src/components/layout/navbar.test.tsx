import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navbar } from '@/components/layout/navbar';
import { renderWithProviders } from '@/test/render';

describe('Navbar', () => {
  it('expone la navegación principal y el CTA de descarga', () => {
    renderWithProviders(<Navbar />);

    const nav = screen.getByRole('navigation', { name: 'JaquiSMS Gateway' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Documentación' })).toHaveAttribute('href', '/docs');
    expect(screen.getByRole('link', { name: 'Integraciones' })).toHaveAttribute(
      'href',
      '/integrations',
    );
    expect(screen.getByRole('link', { name: /descargar apk/i })).toHaveAttribute(
      'href',
      '/download',
    );
    expect(screen.getByRole('button', { name: /cambiar idioma/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar tema' })).toBeInTheDocument();
  });

  it('mantiene el prefijo /en en todos los enlaces', () => {
    renderWithProviders(<Navbar />, { route: '/en' });

    expect(screen.getByRole('link', { name: 'Documentation' })).toHaveAttribute(
      'href',
      '/en/docs',
    );
    expect(screen.getByRole('link', { name: /download apk/i })).toHaveAttribute(
      'href',
      '/en/download',
    );
    expect(screen.getByRole('link', { name: 'Integrations' })).toHaveAttribute(
      'href',
      '/en/integrations',
    );
  });

  it('abre el menú móvil accesible', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navbar />);

    const trigger = screen.getByRole('button', { name: 'Abrir menú' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
