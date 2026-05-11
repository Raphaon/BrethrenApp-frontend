'use client';

import { useParams } from 'next/navigation';
import { Box, Typography, CircularProgress } from '@mui/material';
import { MessageThread } from '@/features/conversations/components/MessageThread';
import { MessageComposer } from '@/features/conversations/components/MessageComposer';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { Conversation } from '@/types/conversation.types';
import { ApiResponse } from '@/types/api.types';

export default function ConversationDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};

  const { data, isLoading } = useQuery({
    queryKey: ['conversations', 'detail', id],
    queryFn: () => api.get<ApiResponse<Conversation>>(E.conversations.list + `/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  return (
    <Box display="flex" flexDirection="column" height="calc(100vh - 128px)" bgcolor="background.paper" borderRadius={2} border="1px solid" borderColor="divider">
      <Box p={2} borderBottom="1px solid" borderColor="divider">
        {isLoading ? <CircularProgress size={18} /> : (
          <Typography variant="subtitle1" fontWeight={600}>{data?.data?.title ?? 'Conversation'}</Typography>
        )}
      </Box>
      <Box flex={1} overflow="hidden" display="flex" flexDirection="column">
        <MessageThread conversationId={id} />
        <MessageComposer conversationId={id} />
      </Box>
    </Box>
  );
}
