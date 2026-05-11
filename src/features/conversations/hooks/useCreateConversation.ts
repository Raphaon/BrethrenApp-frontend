import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Conversation, CreateConversationDto } from '@/types/conversation.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useCreateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateConversationDto) =>
      api.post<ApiResponse<Conversation>>(E.conversations.list, dto).then((r) => r.data.data),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.conversations.list }),
  });
}
