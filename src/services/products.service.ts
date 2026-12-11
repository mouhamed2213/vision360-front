import { apiFetch } from './api-client';

export type ProductType = 'PHYSICAL' | 'DIGITAL';

export interface ProductVariantSummary {
  id: string;
  sku: string;
  label: string | null;
  priceXof: number;
  isActive: boolean;
  stock: { onHand: number; reserved: number } | null;
  digitalAsset?: { id: string; fileName: string } | null;
}

export interface ProductImageSummary {
  id: string;
  url: string;
  alt: string;
  position: number;
}

export interface PublicProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  type: ProductType;
  attributes: Record<string, unknown>;
  requiresShipping: boolean;
  isFeatured: boolean;
  isActive: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    sector: {
      id: string;
      name: string;
      slug: string;
    };
  };
  variants: ProductVariantSummary[];
  images: ProductImageSummary[];
}

export interface ProductDetail extends PublicProduct {
  similar: PublicProduct[];
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedProducts {
  data: PublicProduct[];
  meta: PaginationMeta;
}

export interface PublicProductsParams {
  sector?: string;
  category?: string;
  q?: string;
  type?: ProductType;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
  page?: number;
  pageSize?: number;
}

export const productsService = {
  listPublic: (params: PublicProductsParams = {}) => {
    const qs = new URLSearchParams();
    if (params.sector) qs.set('sector', params.sector);
    if (params.category) qs.set('category', params.category);
    if (params.q) qs.set('q', params.q);
    if (params.type) qs.set('type', params.type);
    if (params.featured !== undefined) qs.set('featured', String(params.featured));
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    const query = qs.toString();
    return apiFetch<PaginatedProducts>(`/products${query ? `?${query}` : ''}`);
  },

  getPublicBySlug: (slug: string) =>
    apiFetch<{ data: ProductDetail }>(`/products/${encodeURIComponent(slug)}`).then((r) => r.data),

  listAdmin: (params: { q?: string; page?: number; pageSize?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    const query = qs.toString();
    return apiFetch<PaginatedProducts>(`/admin/products${query ? `?${query}` : ''}`);
  },

  createProduct: (payload: {
    categoryId: string;
    type: ProductType;
    name: string;
    description?: string | null;
    isFeatured?: boolean;
    variants: Array<{
      sku: string;
      label?: string | null;
      priceXof: number;
      initialStock?: number;
      digitalAsset?: { storageRef: string; fileName: string };
    }>;
  }) =>
    apiFetch<{ data: PublicProduct }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  updateProduct: (
    id: string,
    payload: { isActive?: boolean; isFeatured?: boolean; name?: string },
  ) =>
    apiFetch<{ data: PublicProduct }>(`/admin/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  deleteProduct: (id: string) =>
    apiFetch<undefined>(`/admin/products/${id}`, {
      method: 'DELETE',
    }),
};
