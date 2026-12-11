import { apiFetch } from './api-client';
import type { PaymentMethod } from './orders.service';

export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';

export interface PublicPaymentMethods {
  waveEnabled: boolean;
  orangeMoneyEnabled: boolean;
  cashOnDeliveryEnabled: boolean;
  paymentMode: 'mock' | 'live';
}

export interface PaymentSettings {
  id: string;
  waveEnabled: boolean;
  orangeMoneyEnabled: boolean;
  cashOnDeliveryEnabled: boolean;
  updatedAt: string;
}

export interface AdminPaymentRecord {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amountXof: number;
  providerRef: string | null;
  paidAt: string | null;
  failureReason: string | null;
  createdAt: string;
  order: {
    id: string;
    reference: string;
    contactName: string;
    status: string;
    totalXof: number;
  };
}

export interface PaginatedPayments {
  data: AdminPaymentRecord[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export const paymentsService = {
  async getPublicMethods(): Promise<PublicPaymentMethods> {
    const res = await apiFetch<{ data: PublicPaymentMethods }>('/payments/methods');
    return res.data;
  },

  async initiatePayment(
    orderId: string,
    payload: { method: PaymentMethod; guestToken?: string },
  ): Promise<{
    payment: { id: string; status: PaymentStatus; providerRef: string | null };
    redirectUrl?: string;
  }> {
    const res = await apiFetch<{
      data: {
        payment: { id: string; status: PaymentStatus; providerRef: string | null };
        redirectUrl?: string;
      };
    }>(`/payments/${encodeURIComponent(orderId)}/initiate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getAdminSettings(): Promise<PaymentSettings> {
    const res = await apiFetch<{ data: PaymentSettings }>('/admin/payments/settings');
    return res.data;
  },

  async updateAdminSettings(payload: {
    waveEnabled?: boolean;
    orangeMoneyEnabled?: boolean;
    cashOnDeliveryEnabled?: boolean;
  }): Promise<PaymentSettings> {
    const res = await apiFetch<{ data: PaymentSettings }>('/admin/payments/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async listAdminPayments(params?: {
    status?: PaymentStatus;
    method?: PaymentMethod;
    page?: number;
    pageSize?: number;
  }): Promise<PaginatedPayments> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.method) query.set('method', params.method);
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return apiFetch<PaginatedPayments>(`/admin/payments${qs ? `?${qs}` : ''}`);
  },

  async collectCod(paymentId: string): Promise<AdminPaymentRecord> {
    const res = await apiFetch<{ data: AdminPaymentRecord }>(
      `/admin/payments/${encodeURIComponent(paymentId)}/collect-cod`,
      { method: 'POST' },
    );
    return res.data;
  },
};
