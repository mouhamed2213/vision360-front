import { useQuery } from '@tanstack/react-query';
import { sectorsService } from '../services/sectors.service';

export function usePublicSectors() {
  return useQuery({
    queryKey: ['public-sectors'],
    queryFn: () => sectorsService.listPublicSectors(),
  });
}

export function usePublicSector(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-sector', slug],
    queryFn: () => sectorsService.getPublicSectorBySlug(slug as string),
    enabled: Boolean(slug),
  });
}

export function usePublicCategories(sector?: string) {
  return useQuery({
    queryKey: ['public-categories', sector ?? 'all'],
    queryFn: () => sectorsService.listPublicCategories(sector),
  });
}
