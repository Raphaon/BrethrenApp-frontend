import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiPaginatedResponse } from '@/types/api.types';
import { NewsPost } from '@/types/publication.types';

export interface NewsPostsFilter {
  search?: string;
  level?: string;
  status?: string;
  type?: string;
  page?: number;
  limit?: number;
}

export function useNewsPosts(filter: NewsPostsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.news.list(filter),
    queryFn: () =>
      api.get<ApiPaginatedResponse<NewsPost>>(E.news.list, { params: filter }).then((response) => response.data),
  });
}
