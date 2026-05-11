import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Conversation } from '@/types/conversation.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useConversations() {
  return useQuery({
    queryKey: queryKeys.conversations.list,
    queryFn: () => api.get<ApiPaginatedResponse<Conversation>>(E.conversations.list).then((r) => r.data),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}
