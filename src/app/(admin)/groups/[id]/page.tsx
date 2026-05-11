'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Tooltip,
  Avatar,
  Typography,
} from '@mui/material';
import { ArrowLeft, Trash2, UserPlus, Users } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';

interface GroupMember {
  id: string;
  memberId: string;
  role: 'leader' | 'assistant' | 'member';
  status: string;
  joinedAt: string;
  member: { id: string; firstName: string; lastName: string; gender?: string | null };
}

interface GroupDetail {
  id: string;
  name: string;
  type: string;
  status: string;
  description?: string | null;
  meetingDay?: string | null;
  meetingTime?: string | null;
  location?: string | null;
  assembly: { id: string; name: string };
  leader?: { id: string; firstName: string; lastName: string } | null;
  members: GroupMember[];
}

const ROLE_OPTIONS = [
  { value: 'member', label: 'Membre' },
  { value: 'assistant', label: 'Assistant' },
  { value: 'leader', label: 'Responsable' },
];

const ROLE_LABELS = Object.fromEntries(ROLE_OPTIONS.map((r) => [r.value, r.label]));

export default function GroupDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const router = useRouter();
  const qc = useQueryClient();
  const [memberId, setMemberId] = useState('');
  const [role, setRole] = useState<'leader' | 'assistant' | 'member'>('member');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['groups', 'detail', id],
    queryFn: () => api.get<ApiResponse<GroupDetail>>(E.groups.detail(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const group = data;
  const { data: memberOptions = [], isLoading: membersLoading } = useMembersForSelect(group?.assembly.id);

  const addMember = useMutation({
    mutationFn: () => api.post(E.groups.members(id), { memberId, role }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['groups'] });
      void qc.invalidateQueries({ queryKey: ['groups', 'detail', id] });
      setMemberId('');
      setRole('member');
    },
  });

  const removeMember = useMutation({
    mutationFn: (selectedMemberId: string) => api.delete(E.groups.removeMember(id, selectedMemberId)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['groups'] });
      void qc.invalidateQueries({ queryKey: ['groups', 'detail', id] });
    },
  });

  if (isLoading) {
    return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  }

  if (isError || !group) return <ErrorState onRetry={refetch} />;

  return (
    <>
      <PageHeader
        title={group.name}
        subtitle={`${group.assembly.name}${group.location ? ` · ${group.location}` : ''}`}
        actions={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={group.status === 'ACTIVE' ? 'Actif' : 'Inactif'} size="small" color={group.status === 'ACTIVE' ? 'success' : 'default'} />
            <Button variant="outlined" size="small" startIcon={<ArrowLeft size={14} />} onClick={() => router.push('/groups')}>
              Retour
            </Button>
          </Stack>
        }
      />

      <SectionCard title="Membres du groupe">
        <List disablePadding>
          {group.members.map((item, index) => (
            <Box key={item.id}>
              {index > 0 && <Divider component="li" />}
              <ListItem
                disableGutters
                secondaryAction={
                  <PermissionGuard require="MEMBERS_WRITE">
                    <Tooltip title="Retirer cette personne du groupe">
                      <IconButton size="small" onClick={() => removeMember.mutate(item.memberId)} disabled={removeMember.isPending}>
                        <Trash2 size={16} />
                      </IconButton>
                    </Tooltip>
                  </PermissionGuard>
                }
              >
                <ListItemAvatar>
                  <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.light' }}>
                    <Users size={15} />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={`${item.member.firstName} ${item.member.lastName}`}
                  secondary={ROLE_LABELS[item.role] ?? item.role}
                />
              </ListItem>
            </Box>
          ))}
        </List>

        {group.members.length === 0 && (
          <Typography variant="body2" color="text.secondary" py={1}>
            Aucun membre n’est encore rattaché à ce groupe.
          </Typography>
        )}

        <PermissionGuard require="MEMBERS_WRITE">
          <Divider sx={{ my: 2 }} />
          <Stack spacing={1.5}>
            <Typography variant="subtitle2" fontWeight={700}>Ajouter une personne</Typography>
            <Autocomplete
              options={memberOptions}
              loading={membersLoading}
              value={memberOptions.find((m) => m.id === memberId) ?? null}
              onChange={(_, option) => setMemberId(option?.id ?? '')}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              noOptionsText="Aucun membre trouvé"
              renderInput={(params) => (
                <TextField {...params} label="Membre" size="small" placeholder="Rechercher un membre" />
              )}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Rôle dans le groupe</InputLabel>
              <Select value={role} label="Rôle dans le groupe" onChange={(e) => setRole(e.target.value as typeof role)}>
                {ROLE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<UserPlus size={15} />}
              disabled={!memberId || addMember.isPending}
              onClick={() => addMember.mutate()}
            >
              Ajouter au groupe
            </Button>
          </Stack>
        </PermissionGuard>
      </SectionCard>
    </>
  );
}
