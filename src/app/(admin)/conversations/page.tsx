'use client';

import { useState } from 'react';
import { Box, List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Typography, Divider, TextField, IconButton, Button, Paper } from '@mui/material';
import { Send, Plus } from 'lucide-react';
import { useConversations } from '@/features/conversations/hooks/useConversations';
import { useMessages } from '@/features/conversations/hooks/useMessages';
import { useSendMessage } from '@/features/conversations/hooks/useSendMessage';
import { NewConversationDialog } from '@/features/conversations/components/NewConversationDialog';
import { useAuthStore } from '@/store/authStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Conversation } from '@/types/conversation.types';
import { MessageType } from '@/types/enums';

export default function ConversationsPage() {
  const { user } = useAuthStore();
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState('');
  const [newConvOpen, setNewConvOpen] = useState(false);

  const { data: conversations } = useConversations();
  const { data: messages } = useMessages(activeConv?.id ?? '');
  const sendMessage = useSendMessage(activeConv?.id ?? '');

  const getConvTitle = (conv: Conversation) => {
    if (conv.title) return conv.title;
    const other = conv.participants.find((p) => p.userId !== user?.id);
    return other ? `${other.user.firstName} ${other.user.lastName}` : 'Conversation';
  };

  const handleSend = () => {
    if (!messageText.trim() || !activeConv) return;
    sendMessage.mutate({ content: messageText.trim(), type: MessageType.TEXT });
    setMessageText('');
  };

  return (
    <>
      <PageHeader title="Messagerie" subtitle="Conversations privées et de groupe" />
      <Box sx={{ display: 'flex', height: 'calc(100vh - 180px)', border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        {/* Conversation list */}
        <Box sx={{ width: 280, borderRight: '1px solid', borderColor: 'divider', overflowY: 'auto', flexShrink: 0 }}>
          <Box sx={{ p: 1.5 }}>
            <Button fullWidth variant="outlined" startIcon={<Plus size={16} />} size="small" onClick={() => setNewConvOpen(true)}>Nouvelle conversation</Button>
          </Box>
          <Divider />
          <List disablePadding>
            {conversations?.data.map((conv) => (
              <ListItemButton
                key={conv.id}
                selected={activeConv?.id === conv.id}
                onClick={() => setActiveConv(conv)}
                sx={{ py: 1.5 }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                    {getConvTitle(conv)[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={<Typography variant="body2" fontWeight={600} noWrap>{getConvTitle(conv)}</Typography>}
                  secondary={
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {conv.messages?.[0]?.content ?? 'Aucun message'}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))}
          </List>
        </Box>

        {/* Message thread */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {!activeConv ? (
            <Box display="flex" alignItems="center" justifyContent="center" height="100%" color="text.secondary">
              <Typography variant="body2">Sélectionnez une conversation</Typography>
            </Box>
          ) : (
            <>
              {/* Messages */}
              <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {messages?.data.map((msg) => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <Box key={msg.id} display="flex" justifyContent={isMe ? 'flex-end' : 'flex-start'}>
                      <Paper sx={{ px: 1.5, py: 1, maxWidth: '70%', bgcolor: isMe ? 'primary.main' : 'grey.100', color: isMe ? 'white' : 'text.primary', borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px' }} elevation={0}>
                        {!isMe && <Typography variant="caption" fontWeight={700} display="block">{msg.sender.firstName}</Typography>}
                        <Typography variant="body2">{msg.content}</Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.65rem' }}>
                          {format(new Date(msg.createdAt), 'HH:mm', { locale: fr })}
                        </Typography>
                      </Paper>
                    </Box>
                  );
                })}
              </Box>

              {/* Input */}
              <Box sx={{ p: 1.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth size="small" placeholder="Écrire un message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  multiline maxRows={4}
                />
                <IconButton color="primary" onClick={handleSend} disabled={!messageText.trim()}>
                  <Send size={20} />
                </IconButton>
              </Box>
            </>
          )}
        </Box>
      </Box>
      <NewConversationDialog open={newConvOpen} onClose={() => setNewConvOpen(false)} />
    </>
  );
}
