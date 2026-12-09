import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CodeBlock } from '@/components/marketing/code-block';
import { renderWithProviders } from '@/test/render';

const snippet = `curl -X POST https://www.jaquisms.api.jaquisoft.com/api/v1/sms/send \\
  -H "X-API-Key: jsms_test_demo" \\
  -d '{"to":"+573001112233"}'`;

describe('CodeBlock', () => {
  it('renderiza el código con su título y resalta cuando carga Prism', async () => {
    const { container } = renderWithProviders(
      <CodeBlock code={snippet} language="curl" title="Enviar SMS" showLineNumbers />,
    );

    expect(screen.getByText('Enviar SMS')).toBeInTheDocument();
    expect(container.textContent).toContain('X-API-Key');

    await waitFor(() =>
      expect(
        container.querySelector('.token-keyword, .token-string, .token-function'),
      ).not.toBeNull(),
    );
  });

  it('copia el código al portapapeles y confirma visualmente', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    renderWithProviders(<CodeBlock code={snippet} language="curl" />);

    await user.click(screen.getByRole('button', { name: 'Copiar' }));

    expect(writeText).toHaveBeenCalledWith(snippet);
    expect(await screen.findByRole('button', { name: 'Copiado' })).toBeInTheDocument();
  });

  it('permite ocultar el botón de copiar', () => {
    renderWithProviders(<CodeBlock code="GET /health" showCopy={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
