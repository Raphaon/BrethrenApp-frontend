'use client';

import { useState } from 'react';
import { Box, TextField, IconButton, Tooltip } from '@mui/material';
import { Send } from 'lucide-react';
import { useSendMessage } from '../hooks/useSendMessage';
import { MessageType } from '@/types/enums';

interface Props { conversationId: string }

export function MessageComposer({ conversationId }: Props) {
  const [content, setContent] = useState('');
  const send = useSendMessage(conversationId);

  const handleSend = async () => {
    if (!content.trim()) return;
    await send.mutateAsync({ content: content.trim(), type: MessageType.TEXT });
    setContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <Box display="flex" alignItems="flex-end" gap={1} p={2} borderTop="1px solid" borderColor="divider">
      <TextField
        fullWidth multiline maxRows={4} size="small"
        placeholder="Écrire un message... (Entrée pour envoyer)"
        value={content} onChange={(e) => setContent(e.target.value)} onKeyDown={handleKeyDown}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
      />
      <Tooltip title="Envoyer">
        <span>
          <IconButton color="primary" onClick={handleSend} disabled={!content.trim() || send.isPending} sx={{ mb: 0.5 }}>
            <Send size={20} />
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
