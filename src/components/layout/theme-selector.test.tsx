import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeSelector } from '@/components/layout/theme-selector';
import { renderWithProviders } from '@/test/render';

describe('ThemeSelector', () => {
  it('cambia a tema oscuro y lo persiste', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ThemeSelector />);

    await user.click(screen.getByRole('button', { name: 'Cambiar tema' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Oscuro' }));

    await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
    expect(localStorage.getItem('jaquisms-theme')).toBe('dark');
  });

  it('vuelve al tema claro', async () => {
    const user = userEvent.setup();
    localStorage.setItem('jaquisms-theme', 'dark');
    renderWithProviders(<ThemeSelector />);

    await user.click(screen.getByRole('button', { name: 'Cambiar tema' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Claro' }));

    await waitFor(() => expect(document.documentElement).not.toHaveClass('dark'));
    expect(localStorage.getItem('jaquisms-theme')).toBe('light');
  });
});
