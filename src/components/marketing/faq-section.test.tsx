import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { FaqSection } from '@/components/marketing/faq-section';
import { renderWithProviders } from '@/test/render';
import esFaq from '@/locales/es/faq.json';

describe('FaqSection', () => {
  it('muestra solo las primeras seis preguntas frecuentes', () => {
    renderWithProviders(<FaqSection />);

    expect(screen.getByText(esFaq.items[0].q)).toBeInTheDocument();
    expect(screen.getByText(esFaq.items[5].q)).toBeInTheDocument();
    expect(screen.queryByText(esFaq.items[6].q)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(6);
  });

  it('enlaza a la página completa de FAQ según el locale', () => {
    renderWithProviders(<FaqSection />, { route: '/en' });

    expect(screen.getByRole('link', { name: /view all questions/i })).toHaveAttribute(
      'href',
      '/en/faq',
    );
  });
});
