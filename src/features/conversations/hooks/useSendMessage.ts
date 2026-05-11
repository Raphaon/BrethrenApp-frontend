import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { SendMessageDto } from '@/types/conversation.types';
import E from '@/lib/api/endpoints';

export function useSendMessage(conversationId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: SendMessageDto) => api.post(E.conversations.messages(conversationId), dto),
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.conversations.messages(conversationId) }),
  });
}
