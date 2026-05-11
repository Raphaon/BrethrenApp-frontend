'use client';

import { Box, Typography, Avatar, CircularProgress } from '@mui/material';
import { useMessages } from '../hooks/useMessages';
import { useAuthStore } from '@/store/authStore';
import { Message } from '@/types/conversation.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useEffect, useRef } from 'react';

interface Props { conversationId: string }

export function MessageThread({ conversationId }: Props) {
  const { data, isLoading } = useMessages(conversationId);
  const currentUser = useAuthStore((s) => s.user);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = (data?.data ?? []) as Message[];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;

  return (
    <Box flex={1} overflow="auto" p={2} display="flex" flexDirection="column" gap={1.5}>
      {messages.map((msg) => {
        const isMe = msg.senderId === currentUser?.id;
        return (
          <Box key={msg.id} display="flex" justifyContent={isMe ? 'flex-end' : 'flex-start'} alignItems="flex-end" gap={1}>
            {!isMe && (
              <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>
                {msg.sender?.firstName?.charAt(0) ?? 'U'}
              </Avatar>
            )}
            <Box
              sx={{
                maxWidth: '70%', px: 2, py: 1, borderRadius: 2,
                bgcolor: isMe ? 'primary.main' : 'grey.100',
                color: isMe ? 'white' : 'text.primary',
              }}
            >
              {!isMe && (
                <Typography variant="caption" fontWeight={600} display="block" mb={0.5}>
                  {msg.sender?.firstName} {msg.sender?.lastName}
                </Typography>
              )}
              <Typography variant="body2">{msg.content}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', textAlign: 'right', mt: 0.5 }}>
                {format(new Date(msg.createdAt), 'HH:mm', { locale: fr })}
              </Typography>
            </Box>
          </Box>
        );
      })}
      <div ref={bottomRef} />
    </Box>
  );
}
