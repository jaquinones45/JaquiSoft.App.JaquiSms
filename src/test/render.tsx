import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { LocaleProvider } from '@/app/providers/LocaleProvider';

export function renderWithProviders(
  ui: ReactElement,
  { route = '/' }: { route?: string } = {},
) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppProviders>
        <LocaleProvider>{ui}</LocaleProvider>
      </AppProviders>
    </MemoryRouter>,
  );
}
