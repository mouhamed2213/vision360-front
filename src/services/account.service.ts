import { apiFetch } from './api-client';
import type { OrderStatus, PaymentMethod } from './orders.service';

export interface AccountProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface AccountAddress {
  id: string;
  zoneId: string;
  recipient: string;
  phone: string;
  line: string;
  landmark: string | null;
  isDefault: boolean;
  zone: {
    id: string;
    name: string;
    feeXof: number;
  };
}

export interface AccountOrderSummary {
  id: string;
  reference: string;
  status: OrderStatus;
  subtotalXof: number;
  shippingFeeXof: number;
  totalXof: number;
  createdAt: string;
  itemsCount: number;
  zone: { id: string; name: string; feeXof: number } | null;
  latestPayment: {
    id: string;
    method: PaymentMethod;
    status: string;
    paidAt: string | null;
  } | null;
}

export interface AccountOrderDetail {
  id: string;
  reference: string;
  status: OrderStatus;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  subtotalXof: number;
  shippingFeeXof: number;
  totalXof: number;
  createdAt: string;
  zone: { id: string; name: string; feeXof: number } | null;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string | null;
    sku: string;
    type: 'PHYSICAL' | 'DIGITAL';
    unitPriceXof: number;
    quantity: number;
    lineTotalXof: number;
    digitalDownload: {
      fileName: string | null;
      downloadsLeft: number;
      expiresAt: string;
    } | null;
  }>;
}

export const accountService = {
  async getProfile(): Promise<AccountProfile> {
    const res = await apiFetch<{ data: AccountProfile }>('/me');
    return res.data;
  },

  async updateProfile(payload: {
    firstName?: string;
    lastName?: string;
    phone?: string | null;
  }): Promise<AccountProfile> {
    const res = await apiFetch<{ data: AccountProfile }>('/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async deleteAccount(): Promise<void> {
    await apiFetch<undefined>('/me', { method: 'DELETE' });
  },

  async listAddresses(): Promise<AccountAddress[]> {
    const res = await apiFetch<{ data: AccountAddress[] }>('/me/addresses');
    return res.data;
  },

  async createAddress(payload: {
    zoneId: string;
    recipient: string;
    phone: string;
    line: string;
    landmark?: string | null;
    isDefault?: boolean;
  }): Promise<AccountAddress> {
    const res = await apiFetch<{ data: AccountAddress }>('/me/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateAddress(
    id: string,
    payload: {
      zoneId?: string;
      recipient?: string;
      phone?: string;
      line?: string;
      landmark?: string | null;
      isDefault?: boolean;
    },
  ): Promise<AccountAddress> {
    const res = await apiFetch<{ data: AccountAddress }>(
      `/me/addresses/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  async deleteAddress(id: string): Promise<void> {
    await apiFetch<undefined>(`/me/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async listOrders(
    page = 1,
    pageSize = 20,
  ): Promise<{
    data: AccountOrderSummary[];
    meta: { page: number; pageSize: number; total: number; totalPages: number };
  }> {
    return apiFetch(`/me/orders?page=${page}&pageSize=${pageSize}`);
  },

  async getOrderDetail(reference: string): Promise<AccountOrderDetail> {
    const res = await apiFetch<{ data: AccountOrderDetail }>(
      `/me/orders/${encodeURIComponent(reference)}`,
    );
    return res.data;
  },

  async downloadOrderItem(
    reference: string,
    orderItemId: string,
  ): Promise<{ fileName: string; signedUrl: string; downloadsLeft: number; expiresAt: string }> {
    const res = await apiFetch<{
      data: { fileName: string; signedUrl: string; downloadsLeft: number; expiresAt: string };
    }>(`/me/orders/${encodeURIComponent(reference)}/downloads/${encodeURIComponent(orderItemId)}`, {
      method: 'POST',
    });
    return res.data;
  },
};
