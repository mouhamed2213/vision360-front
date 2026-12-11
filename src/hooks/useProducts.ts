import { useQuery } from '@tanstack/react-query';
import { productsService, type PublicProductsParams } from '../services/products.service';

export function usePublicProducts(params: PublicProductsParams = {}) {
  return useQuery({
    queryKey: ['public-products', params],
    queryFn: () => productsService.listPublic(params),
  });
}

export function usePublicProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-product', slug],
    queryFn: () => productsService.getPublicBySlug(slug as string),
    enabled: Boolean(slug),
  });
}
