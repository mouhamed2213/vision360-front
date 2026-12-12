import { apiFetch } from './api-client';
import type { DeliveryZone } from './orders.service';

export type AdminUserRole =
  'SUPER_ADMIN' | 'CATALOG_MANAGER' | 'LOGISTICS' | 'ACCOUNTANT' | 'CUSTOMER';

export interface AdminUserRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: AdminUserRole;
  isActive: boolean;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface AdminDashboardStats {
  role: AdminUserRole;
  catalog?: {
    activeSectors: number;
    activeCategories: number;
    activeProducts: number;
    lowStockVariants: number;
  };
  logistics?: {
    ordersToPrepare: number;
    ordersShipped: number;
    activeZones: number;
    lowStockVariants: number;
  };
  finance?: {
    collectedRevenueXof: number;
    succeededPaymentsCount: number;
    pendingPaymentsCount: number;
    pendingCodCount: number;
  };
  users?: {
    totalUsers: number;
    activeUsers: number;
  };
}

export const adminService = {
  async getDashboard(): Promise<AdminDashboardStats> {
    const res = await apiFetch<{ data: AdminDashboardStats }>('/admin/dashboard');
    return res.data;
  },

  async listUsers(params?: {
    q?: string;
    role?: AdminUserRole;
    isActive?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<{
    data: AdminUserRecord[];
    meta: { page: number; pageSize: number; total: number; totalPages: number };
  }> {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.role) query.set('role', params.role);
    if (params?.isActive !== undefined) query.set('isActive', String(params.isActive));
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return apiFetch(`/admin/users${qs ? `?${qs}` : ''}`);
  },

  async updateUser(
    id: string,
    payload: { role?: AdminUserRole; isActive?: boolean },
  ): Promise<AdminUserRecord> {
    const res = await apiFetch<{ data: AdminUserRecord }>(
      `/admin/users/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },

  async listAdminZones(): Promise<DeliveryZone[]> {
    const res = await apiFetch<{ data: DeliveryZone[] }>('/admin/delivery-zones');
    return res.data;
  },

  async createZone(payload: {
    name: string;
    feeXof: number;
    isActive?: boolean;
  }): Promise<DeliveryZone> {
    const res = await apiFetch<{ data: DeliveryZone }>('/admin/delivery-zones', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async updateZone(
    id: string,
    payload: { name?: string; feeXof?: number; isActive?: boolean },
  ): Promise<DeliveryZone> {
    const res = await apiFetch<{ data: DeliveryZone }>(
      `/admin/delivery-zones/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
    return res.data;
  },
};
