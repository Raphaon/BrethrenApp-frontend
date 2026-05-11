import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import E from '@/lib/api/endpoints';
import { Product, ProductsFilter } from '@/types/shop.types';
import { ApiPaginatedResponse } from '@/types/api.types';

export function useProducts(filter: ProductsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.shop.products(filter),
    queryFn: () =>
      api.get<ApiPaginatedResponse<Product>>(E.shop.products, { params: filter }).then((r) => r.data),
  });
}
