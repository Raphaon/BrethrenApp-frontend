'use client';

import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, TextField, Autocomplete, Chip,
} from '@mui/material';
import { useCreateConversation } from '../hooks/useCreateConversation';
import { useUsers } from '@/features/users/hooks/useUsers';
import { User } from '@/types/user.types';
import { useRouter } from 'next/navigation';

interface Props { open: boolean; onClose: () => void }

export function NewConversationDialog({ open, onClose }: Props) {
  const create = useCreateConversation();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [initialMessage, setInitialMessage] = useState('');

  const { data: usersData } = useUsers({ search: userSearch || undefined, limit: 20 });
  const userOptions = usersData?.data ?? [];

  const handleSubmit = async () => {
    if (!selectedUsers.length || !initialMessage.trim()) return;
    const result = await create.mutateAsync({
      title: title.trim() || undefined,
      participantIds: selectedUsers.map((u) => u.id),
      initialMessage: initialMessage.trim(),
    });
    handleClose();
    if (result?.id) router.push(`/conversations/${result.id}`);
  };

  const handleClose = () => {
    setTitle('');
    setUserSearch('');
    setSelectedUsers([]);
    setInitialMessage('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Nouvelle conversation</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
          <Autocomplete
            multiple
            options={userOptions}
            getOptionLabel={(u) => `${u.firstName} ${u.lastName} — ${u.email}`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            value={selectedUsers}
            onChange={(_, val) => setSelectedUsers(val)}
            inputValue={userSearch}
            onInputChange={(_, val) => setUserSearch(val)}
            filterOptions={(x) => x}
            renderTags={(val, getTagProps) =>
              val.map((u, i) => (
                <Chip
                  {...getTagProps({ index: i })}
                  key={u.id}
                  label={`${u.firstName} ${u.lastName}`}
                  size="small"
                />
              ))
            }
            renderInput={(params) => (
              <TextField {...params} label="Participants" placeholder="Rechercher un utilisateur..." />
            )}
          />
          <TextField
            label="Titre (optionnel)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
          />
          <TextField
            label="Premier message"
            value={initialMessage}
            onChange={(e) => setInitialMessage(e.target.value)}
            multiline
            rows={3}
            fullWidth
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Annuler</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={create.isPending || !selectedUsers.length || !initialMessage.trim()}
        >
          {create.isPending ? 'Création...' : 'Créer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
