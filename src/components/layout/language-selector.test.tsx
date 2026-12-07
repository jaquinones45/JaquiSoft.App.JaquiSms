import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router-dom';
import { LanguageSelector } from '@/components/layout/language-selector';
import { i18n } from '@/lib/i18n';
import { renderWithProviders } from '@/test/render';

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{`${location.pathname}${location.search}`}</span>;
}

function renderSelector(route: string) {
  return renderWithProviders(
    <>
      <LanguageSelector />
      <LocationProbe />
    </>,
    { route },
  );
}

describe('LanguageSelector', () => {
  it('cambia al inglés conservando la ruta actual', async () => {
    const user = userEvent.setup();
    renderSelector('/docs/webhooks?tab=ejemplo');

    await user.click(screen.getByRole('button', { name: /cambiar idioma/i }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'English' }));

    await waitFor(() => expect(i18n.language).toBe('en'));
    expect(screen.getByTestId('location')).toHaveTextContent('/en/docs/webhooks?tab=ejemplo');
  });

  it('vuelve a español desde una ruta /en', async () => {
    const user = userEvent.setup();
    renderSelector('/en/releases');

    await user.click(screen.getByRole('button', { name: /change language/i }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Español' }));

    await waitFor(() => expect(i18n.language).toBe('es'));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/releases$/);
  });
});
