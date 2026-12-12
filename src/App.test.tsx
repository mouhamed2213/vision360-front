import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from './app/providers';
import { AppRoutes } from './app/router';
import { accountService } from './services/account.service';
import { adminService } from './services/admin.service';
import { authService, type AuthUser } from './services/auth.service';
import { cartService } from './services/cart.service';
import { inventoryService } from './services/inventory.service';
import { ordersService } from './services/orders.service';
import { paymentsService } from './services/payments.service';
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

function mockAdminSession(role: AuthUser['role'] = 'SUPER_ADMIN') {
  vi.spyOn(authService, 'me').mockResolvedValue({
    user: {
      id: 'admin-1',
      email: 'admin@vision360.sn',
      firstName: 'Super',
      lastName: 'Admin',
      phone: null,
      role,
      emailVerifiedAt: '2026-12-11T09:00:00Z',
      isActive: true,
      createdAt: '2026-12-11T09:00:00Z',
    },
  });
}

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
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: null,
      items: [],
      subtotalXof: 0,
      itemCount: 0,
      requiresShipping: false,
    });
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
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: 'cart-1',
      items: [
        {
          id: 'item-1',
          variantId: 'v1',
          sku: 'CHM-01',
          variantLabel: 'Taille M',
          productId: 'p1',
          productName: 'Chemise en coton',
          productSlug: 'chemise-coton',
          type: 'PHYSICAL',
          unitPriceXof: 18500,
          quantity: 2,
          lineTotalXof: 37000,
          availableStock: 4,
          imageUrl: null,
          imageAlt: null,
        },
      ],
      subtotalXof: 37000,
      itemCount: 2,
      requiresShipping: true,
    });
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

    mockAdminSession('SUPER_ADMIN');
    const adminProducts = renderAt('/admin/produits');
    expect(await screen.findByRole('heading', { name: 'Produits' })).toBeInTheDocument();
    expect(await screen.findByText('Chemise en coton')).toBeInTheDocument();
    adminProducts.unmount();

    vi.spyOn(ordersService, 'listAdminOrders').mockResolvedValue({
      data: [
        {
          id: 'o1',
          reference: 'V360-261211-000142',
          contactName: 'Fatou Ndiaye',
          contactEmail: 'fatou@example.sn',
          contactPhone: '+221774128810',
          status: 'CONFIRMED',
          subtotalXof: 24000,
          shippingFeeXof: 2000,
          totalXof: 26000,
          expiresAt: null,
          createdAt: '2026-12-11T10:00:00Z',
          zone: { id: 'z1', name: 'Dakar', feeXof: 2000 },
          items: [],
          shipment: null,
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    renderAt('/admin/commandes');
    expect(await screen.findByRole('heading', { name: 'Commandes' })).toBeInTheDocument();
    expect(await screen.findByText('V360-261211-000142')).toBeInTheDocument();
  });

  it('affiche l’écran admin de stock', async () => {
    mockAdminSession('SUPER_ADMIN');
    vi.spyOn(inventoryService, 'listStock').mockResolvedValue({
      data: [
        {
          variantId: 'v1',
          onHand: 10,
          reserved: 2,
          available: 8,
          updatedAt: '2026-12-11T10:00:00Z',
          variant: {
            id: 'v1',
            sku: 'CHM-01',
            label: 'Taille M',
            priceXof: 18500,
            isActive: true,
            product: { id: 'p1', name: 'Chemise en coton', slug: 'chemise-coton', isActive: true },
          },
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
    vi.spyOn(inventoryService, 'listMovements').mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    });

    renderAt('/admin/stock');
    expect(await screen.findByRole('heading', { name: 'Stock' })).toBeInTheDocument();
    expect(await screen.findByText('CHM-01')).toBeInTheDocument();
  });

  it('affiche le panier chargé depuis l’API', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: 'cart-1',
      items: [
        {
          id: 'item-1',
          variantId: 'v1',
          sku: 'CHM-01',
          variantLabel: 'Taille M',
          productId: 'p1',
          productName: 'Chemise en coton',
          productSlug: 'chemise-coton',
          type: 'PHYSICAL',
          unitPriceXof: 18500,
          quantity: 2,
          lineTotalXof: 37000,
          availableStock: 4,
          imageUrl: null,
          imageAlt: null,
        },
      ],
      subtotalXof: 37000,
      itemCount: 2,
      requiresShipping: true,
    });

    renderAt('/panier');
    expect(await screen.findByRole('heading', { name: 'Panier' })).toBeInTheDocument();
    expect(await screen.findByText('Chemise en coton')).toBeInTheDocument();
  });

  it('n’affiche que le paiement à la livraison au checkout lorsque le mobile money est désactivé', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: 'cart-1',
      items: [
        {
          id: 'item-1',
          variantId: 'v1',
          sku: 'CHM-01',
          variantLabel: 'Taille M',
          productId: 'p1',
          productName: 'Chemise en coton',
          productSlug: 'chemise-coton',
          type: 'PHYSICAL',
          unitPriceXof: 18500,
          quantity: 1,
          lineTotalXof: 18500,
          availableStock: 4,
          imageUrl: null,
          imageAlt: null,
        },
      ],
      subtotalXof: 18500,
      itemCount: 1,
      requiresShipping: true,
    });
    vi.spyOn(ordersService, 'listPublicZones').mockResolvedValue([
      { id: 'z1', name: 'Dakar Plateau', feeXof: 2000, isActive: true },
    ]);
    vi.spyOn(paymentsService, 'getPublicMethods').mockResolvedValue({
      waveEnabled: false,
      orangeMoneyEnabled: false,
      cashOnDeliveryEnabled: true,
      paymentMode: 'mock',
    });

    renderAt('/checkout');
    expect(
      await screen.findByRole('heading', { name: 'Finaliser la commande' }),
    ).toBeInTheDocument();
    const paymentGroup = await screen.findByRole('radiogroup', { name: 'Paiement' });
    expect(within(paymentGroup).getByText('Paiement à la livraison')).toBeInTheDocument();
    expect(within(paymentGroup).queryByText(/Wave/)).not.toBeInTheDocument();
    expect(within(paymentGroup).queryByText(/Orange Money/)).not.toBeInTheDocument();
  });

  it('affiche l’écran admin des paiements avec les réglages mobile money', async () => {
    mockAdminSession('SUPER_ADMIN');
    vi.spyOn(paymentsService, 'getAdminSettings').mockResolvedValue({
      id: 'default',
      waveEnabled: true,
      orangeMoneyEnabled: false,
      cashOnDeliveryEnabled: true,
      updatedAt: '2026-12-11T10:00:00Z',
    });
    vi.spyOn(paymentsService, 'listAdminPayments').mockResolvedValue({
      data: [
        {
          id: 'pay-1',
          orderId: 'o1',
          method: 'CASH_ON_DELIVERY',
          status: 'PENDING',
          amountXof: 20500,
          providerRef: null,
          paidAt: null,
          failureReason: null,
          createdAt: '2026-12-11T10:00:00Z',
          order: {
            id: 'o1',
            reference: 'V360-261211-000199',
            contactName: 'Moussa Fall',
            status: 'CONFIRMED',
            totalXof: 20500,
          },
        },
      ],
      meta: { page: 1, pageSize: 30, total: 1, totalPages: 1 },
    });

    renderAt('/admin/paiements');
    expect(await screen.findByRole('heading', { name: 'Paiements' })).toBeInTheDocument();
    expect(await screen.findByText('V360-261211-000199')).toBeInTheDocument();
    expect(await screen.findByText('Encaisser COD')).toBeInTheDocument();
  });

  it('affiche l’espace compte client (profil, adresses, historique) chargé depuis l’API', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: null,
      items: [],
      subtotalXof: 0,
      itemCount: 0,
      requiresShipping: false,
    });
    vi.spyOn(accountService, 'getProfile').mockResolvedValue({
      id: 'u1',
      email: 'fatou@vision360.sn',
      firstName: 'Fatou',
      lastName: 'Ndiaye',
      phone: '+221771112233',
      role: 'CUSTOMER',
      emailVerifiedAt: '2026-12-11T09:00:00Z',
      createdAt: '2026-12-11T09:00:00Z',
    });
    vi.spyOn(accountService, 'listAddresses').mockResolvedValue([
      {
        id: 'a1',
        zoneId: 'z1',
        recipient: 'Fatou Ndiaye',
        phone: '+221771112233',
        line: 'Rue MZ-42, Mermoz',
        landmark: null,
        isDefault: true,
        zone: { id: 'z1', name: 'Mermoz', feeXof: 1500 },
      },
    ]);
    vi.spyOn(accountService, 'listOrders').mockResolvedValue({
      data: [
        {
          id: 'o1',
          reference: 'V360-261211-000201',
          status: 'DELIVERED',
          subtotalXof: 18500,
          shippingFeeXof: 1500,
          totalXof: 20000,
          createdAt: '2026-12-11T10:00:00Z',
          itemsCount: 1,
          zone: { id: 'z1', name: 'Mermoz', feeXof: 1500 },
          latestPayment: {
            id: 'p1',
            method: 'WAVE',
            status: 'SUCCEEDED',
            paidAt: '2026-12-11T10:05:00Z',
          },
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });
    vi.spyOn(ordersService, 'listPublicZones').mockResolvedValue([
      { id: 'z1', name: 'Mermoz', feeXof: 1500, isActive: true },
    ]);

    renderAt('/compte');
    expect(await screen.findByRole('heading', { name: 'Mon compte' })).toBeInTheDocument();
    expect(await screen.findByText(/fatou@vision360\.sn/)).toBeInTheDocument();
    expect(await screen.findByText('V360-261211-000201')).toBeInTheDocument();
    expect(await screen.findByText(/Rue MZ-42, Mermoz/)).toBeInTheDocument();
  });

  it('affiche le tableau de bord admin, la gestion des utilisateurs et les zones de livraison', async () => {
    mockAdminSession('SUPER_ADMIN');
    vi.spyOn(adminService, 'getDashboard').mockResolvedValue({
      role: 'SUPER_ADMIN',
      catalog: { activeSectors: 4, activeCategories: 12, activeProducts: 18, lowStockVariants: 2 },
      logistics: { ordersToPrepare: 3, ordersShipped: 1, activeZones: 2, lowStockVariants: 2 },
      finance: {
        collectedRevenueXof: 125000,
        succeededPaymentsCount: 5,
        pendingPaymentsCount: 1,
        pendingCodCount: 1,
      },
      users: { totalUsers: 10, activeUsers: 9 },
    });

    const dash = renderAt('/admin');
    expect(await screen.findByRole('heading', { name: 'Tableau de bord' })).toBeInTheDocument();
    expect((await screen.findAllByText(/SUPER_ADMIN/)).length).toBeGreaterThan(0);
    dash.unmount();

    vi.spyOn(adminService, 'listUsers').mockResolvedValue({
      data: [
        {
          id: 'u-log',
          email: 'logistique@vision360.sn',
          firstName: 'Ibrahima',
          lastName: 'Diallo',
          phone: null,
          role: 'LOGISTICS',
          isActive: true,
          emailVerifiedAt: null,
          createdAt: '2026-12-11T10:00:00Z',
        },
      ],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    const usersView = renderAt('/admin/utilisateurs');
    expect(
      await screen.findByRole('heading', { name: 'Utilisateurs & rôles' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('logistique@vision360.sn')).toBeInTheDocument();
    usersView.unmount();

    vi.spyOn(adminService, 'listAdminZones').mockResolvedValue([
      { id: 'z1', name: 'Almadies', feeXof: 2500, isActive: true },
    ]);

    renderAt('/admin/livraisons');
    expect(await screen.findByRole('heading', { name: 'Zones de livraison' })).toBeInTheDocument();
    expect(await screen.findByText('Almadies')).toBeInTheDocument();
  });

  it('refuse l’inscription si la confirmation de mot de passe ne correspond pas', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: null,
      items: [],
      subtotalXof: 0,
      itemCount: 0,
      requiresShipping: false,
    });

    renderAt('/inscription');
    fireEvent.change(await screen.findByLabelText('Prénom'), { target: { value: 'Awa' } });
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Sow' } });
    fireEvent.change(screen.getByLabelText('Adresse e-mail'), {
      target: { value: 'awa@vision360.sn' },
    });
    const passwordInput = screen.getByLabelText('Mot de passe');
    expect(passwordInput).toHaveAttribute('type', 'password');
    const toggleButtons = screen.getAllByRole('button', { name: 'Afficher le mot de passe' });
    expect(toggleButtons.length).toBe(2);
    if (toggleButtons[0]) {
      fireEvent.click(toggleButtons[0]);
    }
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.change(passwordInput, {
      target: { value: 'Secret1234!' },
    });
    fireEvent.change(screen.getByLabelText('Confirmer le mot de passe'), {
      target: { value: 'Different1234!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));

    expect(await screen.findByText('Les mots de passe ne correspondent pas')).toBeInTheDocument();
  });

  it('redirige un visiteur non connecté de /admin vers /connexion et bloque un client CUSTOMER', async () => {
    vi.spyOn(sectorsService, 'listPublicSectors').mockResolvedValue([]);
    vi.spyOn(cartService, 'getCart').mockResolvedValue({
      id: null,
      items: [],
      subtotalXof: 0,
      itemCount: 0,
      requiresShipping: false,
    });
    vi.spyOn(authService, 'me').mockRejectedValueOnce(new Error('Unauthorized'));

    const unauth = renderAt('/admin');
    expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument();
    unauth.unmount();

    mockAdminSession('CUSTOMER');
    renderAt('/admin');
    expect(
      await screen.findByRole('heading', { name: 'Accès réservé à l’administration' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Changer de compte' })).toBeInTheDocument();
  });
});
