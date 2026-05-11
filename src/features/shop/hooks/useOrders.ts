import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import E from '@/lib/api/endpoints';
import { ShopOrder, OrdersFilter } from '@/types/shop.types';
import { ApiPaginatedResponse } from '@/types/api.types';

export function useOrders(filter: OrdersFilter = {}) {
  return useQuery({
    queryKey: queryKeys.shop.orders(filter),
    queryFn: () =>
      api.get<ApiPaginatedResponse<ShopOrder>>(E.shop.orders, { params: filter }).then((r) => r.data),
  });
}
