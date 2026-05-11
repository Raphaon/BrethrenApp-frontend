import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface ShopStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
}

export function useShopStats(enabled = true) {
  return useQuery({
    queryKey: ['shop', 'stats'],
    queryFn: () => api.get<ApiResponse<ShopStats>>(E.shop.stats).then((r) => r.data.data),
    enabled,
  });
}
