import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Message } from '@/types/conversation.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: queryKeys.conversations.messages(conversationId),
    queryFn: () =>
      api.get<ApiPaginatedResponse<Message>>(E.conversations.messages(conversationId)).then((r) => r.data),
    enabled: !!conversationId,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  });
}
