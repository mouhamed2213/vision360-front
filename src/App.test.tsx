import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from './app/providers';
import { AppRoutes } from './app/router';
import { sectorsService } from './services/sectors.service';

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
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('affiche la page d’accueil avec les secteurs chargés depuis l’API', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([
      {
        id: 's1',
        name: 'Mode',
        slug: 'mode',
        description: 'Vêtements et chaussures',
        imageUrl: null,
        isActive: true,
        position: 1,
        categories: [],
      },
      {
        id: 's2',
        name: 'High-tech',
        slug: 'high-tech',
        description: 'Smartphones et informatique',
        imageUrl: null,
        isActive: true,
        position: 2,
        categories: [],
      },
    ]);

    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Quatre univers du quotidien',
    );
    expect((await screen.findAllByText('Mode')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('High-tech').length).toBeGreaterThan(0);
  });

  it('affiche le catalogue et les écrans admin (secteurs et commandes)', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(sectorsService, 'listAdminSectors').mockResolvedValue([
      {
        id: 's1',
        name: 'Maison',
        slug: 'maison',
        description: null,
        imageUrl: null,
        isActive: true,
        position: 1,
        categoriesCount: 3,
      },
    ]);

    const { unmount } = renderAt('/catalogue');
    expect(await screen.findByRole('heading', { name: 'Catalogue' })).toBeInTheDocument();
    unmount();

    const adminSectors = renderAt('/admin/secteurs');
    expect(await screen.findByRole('heading', { name: 'Secteurs' })).toBeInTheDocument();
    expect(await screen.findByText('Maison')).toBeInTheDocument();
    adminSectors.unmount();

    renderAt('/admin/commandes');
    expect(await screen.findByRole('heading', { name: 'Commandes' })).toBeInTheDocument();
    expect(screen.getByText('V360-261211-000142')).toBeInTheDocument();
  });
});
