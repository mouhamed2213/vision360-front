import { apiFetch } from './api-client';
import type { PaginationMeta } from './products.service';

export interface AdminStockRow {
  variantId: string;
  onHand: number;
  reserved: number;
  available: number;
  updatedAt: string;
  variant: {
    id: string;
    sku: string;
    label: string | null;
    priceXof: number;
    isActive: boolean;
    product: {
      id: string;
      name: string;
      slug: string;
      isActive: boolean;
    };
  };
}

export interface StockMovementRow {
  id: string;
  variantId: string;
  delta: number;
  reason: 'RECEIPT' | 'ADJUSTMENT' | 'SALE' | 'CANCELLATION';
  note: string | null;
  createdAt: string;
  variant: {
    id: string;
    sku: string;
    label: string | null;
    product: { id: string; name: string };
  };
  actor: { id: string; email: string; firstName: string; lastName: string } | null;
}

export const inventoryService = {
  listStock: (params: { q?: string; lowStockOnly?: boolean; page?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.lowStockOnly) qs.set('lowStockOnly', 'true');
    if (params.page) qs.set('page', String(params.page));
    const query = qs.toString();
    return apiFetch<{ data: AdminStockRow[]; meta: PaginationMeta }>(
      `/admin/stock${query ? `?${query}` : ''}`,
    );
  },

  listMovements: (variantId?: string) => {
    const qs = variantId ? `?variantId=${encodeURIComponent(variantId)}` : '';
    return apiFetch<{ data: StockMovementRow[]; meta: PaginationMeta }>(
      `/admin/stock/movements${qs}`,
    );
  },

  receiveStock: (payload: { variantId: string; quantity: number; note?: string }) =>
    apiFetch<{ data: { variantId: string; onHand: number; reserved: number; available: number } }>(
      '/admin/stock/receipt',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ).then((r) => r.data),

  adjustStock: (payload: { variantId: string; delta: number; note: string }) =>
    apiFetch<{ data: { variantId: string; onHand: number; reserved: number; available: number } }>(
      '/admin/stock/adjustment',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ).then((r) => r.data),
};
