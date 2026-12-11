import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from './app/providers';
import { AppRoutes } from './app/router';
import { productsService, type PublicProduct } from './services/products.service';
import { sectorsService } from './services/sectors.service';

const sampleProduct: PublicProduct = {
  id: 'p1',
  slug: 'chemise-coton',
  name: 'Chemise en coton',
  description: 'Coton respirant',
  type: 'PHYSICAL',
  attributes: { matiere: 'coton' },
  requiresShipping: true,
  isFeatured: true,
  isActive: true,
  category: {
    id: 'c1',
    name: 'Vêtements',
    slug: 'vetements',
    sector: { id: 's1', name: 'Mode', slug: 'mode' },
  },
  variants: [
    {
      id: 'v1',
      sku: 'CHM-01',
      label: 'Taille M',
      priceXof: 18500,
      isActive: true,
      stock: { onHand: 5, reserved: 1 },
    },
  ],
  images: [],
};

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

  it('affiche la page d’accueil avec les secteurs et produits chargés depuis l’API', async () => {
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
    ]);
    vi.spyOn(productsService, 'listPublic').mockResolvedValue({
      data: [sampleProduct],
      meta: { page: 1, pageSize: 4, total: 1, totalPages: 1 },
    });

    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Quatre univers du quotidien',
    );
    expect((await screen.findAllByText('Mode')).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('Chemise en coton')).length).toBeGreaterThan(0);
  });

  it('affiche le catalogue et les écrans admin (secteurs, produits, commandes)', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(productsService, 'listPublic').mockResolvedValue({
      data: [sampleProduct],
      meta: { page: 1, pageSize: 12, total: 1, totalPages: 1 },
    });
    vi.spyOn(sectorsService, 'listAdminCategories').mockResolvedValue([]);
    vi.spyOn(productsService, 'listAdmin').mockResolvedValue({
      data: [sampleProduct],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    const catalog = renderAt('/catalogue');
    expect(await screen.findByRole('heading', { name: 'Catalogue' })).toBeInTheDocument();
    expect(await screen.findByText('Chemise en coton')).toBeInTheDocument();
    catalog.unmount();

    const adminProducts = renderAt('/admin/produits');
    expect(await screen.findByRole('heading', { name: 'Produits' })).toBeInTheDocument();
    expect(await screen.findByText('Chemise en coton')).toBeInTheDocument();
    adminProducts.unmount();

    renderAt('/admin/commandes');
    expect(await screen.findByRole('heading', { name: 'Commandes' })).toBeInTheDocument();
    expect(screen.getByText('V360-261211-000142')).toBeInTheDocument();
  });
});
