import { apiFetch } from './api-client';

export type AttributeType = 'TEXT' | 'NUMBER' | 'ENUM' | 'BOOLEAN';

export interface AttributeDefinition {
  id: string;
  categoryId: string;
  key: string;
  label: string;
  type: AttributeType;
  options: string[] | null;
  isFilterable: boolean;
  isRequired: boolean;
}

export interface SectorCategorySummary {
  id: string;
  sectorId: string;
  parentId: string | null;
  name: string;
  slug: string;
  isActive: boolean;
  position: number;
}

export interface PublicSector {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  position: number;
  categories: SectorCategorySummary[];
}

export interface PublicCategoryTree extends SectorCategorySummary {
  attributes: AttributeDefinition[];
  children: PublicCategoryTree[];
}

export interface AdminSector {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  position: number;
  categoriesCount: number;
}

export interface AdminCategory extends SectorCategorySummary {
  sector: { id: string; name: string; slug: string; isActive: boolean };
  childrenCount: number;
  productsCount: number;
  attributesCount: number;
}

export const sectorsService = {
  listPublicSectors: () => apiFetch<{ data: PublicSector[] }>('/sectors').then((r) => r.data),

  getPublicSectorBySlug: (slug: string) =>
    apiFetch<{ data: PublicSector }>(`/sectors/${encodeURIComponent(slug)}`).then((r) => r.data),

  listPublicCategories: (sector?: string) => {
    const qs = sector ? `?sector=${encodeURIComponent(sector)}` : '';
    return apiFetch<{ data: PublicCategoryTree[] }>(`/categories${qs}`).then((r) => r.data);
  },

  listAdminSectors: () => apiFetch<{ data: AdminSector[] }>('/admin/sectors').then((r) => r.data),

  createSector: (payload: {
    name: string;
    description?: string | null;
    position?: number;
    isActive?: boolean;
  }) =>
    apiFetch<{ data: AdminSector }>('/admin/sectors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  updateSector: (
    id: string,
    payload: {
      name?: string;
      description?: string | null;
      position?: number;
      isActive?: boolean;
    },
  ) =>
    apiFetch<{ data: AdminSector }>(`/admin/sectors/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  deleteSector: (id: string) =>
    apiFetch<undefined>(`/admin/sectors/${id}`, {
      method: 'DELETE',
    }),

  listAdminCategories: (sectorId?: string) => {
    const qs = sectorId ? `?sectorId=${encodeURIComponent(sectorId)}` : '';
    return apiFetch<{ data: AdminCategory[] }>(`/admin/categories${qs}`).then((r) => r.data);
  },

  createCategory: (payload: {
    sectorId: string;
    parentId?: string | null;
    name: string;
    position?: number;
    isActive?: boolean;
  }) =>
    apiFetch<{ data: AdminCategory }>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  updateCategory: (
    id: string,
    payload: {
      name?: string;
      parentId?: string | null;
      position?: number;
      isActive?: boolean;
    },
  ) =>
    apiFetch<{ data: AdminCategory }>(`/admin/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  deleteCategory: (id: string) =>
    apiFetch<undefined>(`/admin/categories/${id}`, {
      method: 'DELETE',
    }),

  listAdminAttributes: (categoryId?: string) => {
    const qs = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : '';
    return apiFetch<{ data: AttributeDefinition[] }>(`/admin/attribute-definitions${qs}`).then(
      (r) => r.data,
    );
  },

  createAttribute: (payload: {
    categoryId: string;
    key: string;
    label: string;
    type: AttributeType;
    options?: string[] | null;
    isFilterable?: boolean;
    isRequired?: boolean;
  }) =>
    apiFetch<{ data: AttributeDefinition }>('/admin/attribute-definitions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  deleteAttribute: (id: string) =>
    apiFetch<undefined>(`/admin/attribute-definitions/${id}`, {
      method: 'DELETE',
    }),
};
