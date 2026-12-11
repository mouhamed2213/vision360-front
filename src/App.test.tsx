import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppProviders } from './app/providers';
import { AppRoutes } from './app/router';

function renderAt(path: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Navigation et écrans clés Vision 360', () => {
  it('affiche la page d’accueil avec la marque et les secteurs', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Quatre univers du quotidien',
    );
    expect(screen.getAllByText('Mode').length).toBeGreaterThan(0);
    expect(screen.getAllByText('High-tech').length).toBeGreaterThan(0);
  });

  it('affiche le catalogue et le tableau des commandes admin', async () => {
    const { unmount } = renderAt('/catalogue');
    expect(await screen.findByRole('heading', { name: 'Catalogue' })).toBeInTheDocument();
    unmount();

    renderAt('/admin/commandes');
    expect(await screen.findByRole('heading', { name: 'Commandes' })).toBeInTheDocument();
    expect(screen.getByText('V360-261211-000142')).toBeInTheDocument();
  });
});
