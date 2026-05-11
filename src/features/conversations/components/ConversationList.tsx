'use client';

import { List, ListItemButton, ListItemText, ListItemAvatar, Avatar, Typography, Box, Divider, Badge } from '@mui/material';
import { MessageSquare } from 'lucide-react';
import { useConversations } from '../hooks/useConversations';
import { Conversation } from '@/types/conversation.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';

export function ConversationList() {
  const { data } = useConversations();
  const conversations = (data?.data ?? []) as Conversation[];

  if (!conversations.length) {
    return (
      <Box textAlign="center" py={4}>
        <MessageSquare size={40} style={{ opacity: 0.3 }} />
        <Typography variant="body2" color="text.secondary" mt={1}>Aucune conversation</Typography>
      </Box>
    );
  }

  return (
    <List disablePadding>
      {conversations.map((conv, i) => (
        <Box key={conv.id}>
          <ListItemButton component={Link} href={`/conversations/${conv.id}`} sx={{ px: 2, py: 1.5 }}>
            <ListItemAvatar>
              <Badge badgeContent={conv.unreadCount} color="primary" max={99}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                  {conv.title?.charAt(0)?.toUpperCase() ?? 'C'}
                </Avatar>
              </Badge>
            </ListItemAvatar>
            <ListItemText
              primary={<Typography variant="subtitle2" noWrap>{conv.title ?? 'Sans titre'}</Typography>}
              secondary={
                <Typography variant="caption" color="text.secondary" noWrap>
                  {conv.lastMessage?.content ?? 'Aucun message'} · {conv.updatedAt ? format(new Date(conv.updatedAt), 'dd/MM HH:mm', { locale: fr }) : ''}
                </Typography>
              }
            />
          </ListItemButton>
          {i < conversations.length - 1 && <Divider component="li" />}
        </Box>
      ))}
    </List>
  );
}
