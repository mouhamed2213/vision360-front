import { apiFetch } from './api-client';
import type { PaginationMeta, ProductType } from './products.service';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'EXPIRED';

export type PaymentMethod = 'WAVE' | 'ORANGE_MONEY' | 'CASH_ON_DELIVERY';

export interface DeliveryZone {
  id: string;
  name: string;
  feeXof: number;
  isActive: boolean;
}

export interface OrderItemSnapshot {
  id: string;
  variantId: string;
  productName: string;
  variantLabel: string | null;
  sku: string;
  type: ProductType;
  unitPriceXof: number;
  quantity: number;
  lineTotalXof: number;
}

export interface OrderDetail {
  id: string;
  reference: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: OrderStatus;
  subtotalXof: number;
  shippingFeeXof: number;
  totalXof: number;
  expiresAt: string | null;
  createdAt: string;
  zone: { id: string; name: string; feeXof: number } | null;
  items: OrderItemSnapshot[];
  shipment: {
    id: string;
    status: string;
    trackingNote: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;
  } | null;
}

export interface CreateOrderPayload {
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  paymentMethod: PaymentMethod;
  zoneId?: string;
  shippingAddress?: {
    line: string;
    landmark?: string;
    recipient?: string;
  };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: 'neutral' | 'accent' | 'success' | 'warning' | 'error' }
> = {
  PENDING_PAYMENT: { label: 'En attente de paiement', tone: 'warning' },
  CONFIRMED: { label: 'Confirmée', tone: 'accent' },
  PROCESSING: { label: 'En préparation', tone: 'neutral' },
  SHIPPED: { label: 'Expédiée', tone: 'neutral' },
  DELIVERED: { label: 'Livrée', tone: 'success' },
  CANCELLED: { label: 'Annulée', tone: 'error' },
  EXPIRED: { label: 'Expirée', tone: 'error' },
};

export const ordersService = {
  listPublicZones: () => apiFetch<{ data: DeliveryZone[] }>('/delivery-zones').then((r) => r.data),

  createOrder: (payload: CreateOrderPayload) =>
    apiFetch<{ data: { order: OrderDetail; guestAccessToken?: string } }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  getPublicOrder: (reference: string, token?: string) => {
    const qs = token ? `?token=${encodeURIComponent(token)}` : '';
    return apiFetch<{ data: OrderDetail }>(`/orders/${encodeURIComponent(reference)}${qs}`).then(
      (r) => r.data,
    );
  },

  listAdminOrders: (params: { q?: string; status?: OrderStatus; page?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.status) qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    const query = qs.toString();
    return apiFetch<{ data: OrderDetail[]; meta: PaginationMeta }>(
      `/admin/orders${query ? `?${query}` : ''}`,
    );
  },

  updateAdminOrderStatus: (id: string, status: OrderStatus) =>
    apiFetch<{ data: OrderDetail }>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).then((r) => r.data),
};
