import { apiFetch } from './api-client';
import type { ProductType } from './products.service';

export interface CartItemView {
  id: string;
  variantId: string;
  sku: string;
  variantLabel: string | null;
  productId: string;
  productName: string;
  productSlug: string;
  type: ProductType;
  unitPriceXof: number;
  quantity: number;
  lineTotalXof: number;
  availableStock: number | null;
  imageUrl: string | null;
  imageAlt: string | null;
}

export interface CartView {
  id: string | null;
  items: CartItemView[];
  subtotalXof: number;
  itemCount: number;
  requiresShipping: boolean;
}

export const cartService = {
  getCart: () => apiFetch<{ data: CartView }>('/cart').then((r) => r.data),

  addItem: (variantId: string, quantity: number) =>
    apiFetch<{ data: CartView }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ variantId, quantity }),
    }).then((r) => r.data),

  updateItem: (itemId: string, quantity: number) =>
    apiFetch<{ data: CartView }>(`/cart/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }).then((r) => r.data),

  removeItem: (itemId: string) =>
    apiFetch<{ data: CartView }>(`/cart/items/${itemId}`, {
      method: 'DELETE',
    }).then((r) => r.data),

  clearCart: () =>
    apiFetch<{ data: CartView }>('/cart', {
      method: 'DELETE',
    }).then((r) => r.data),
};
