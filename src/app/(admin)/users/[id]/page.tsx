'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Tab, Tabs, Typography, Chip, Avatar, IconButton, Tooltip } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useUser } from '@/features/users/hooks/useUser';
import { useRemoveRole } from '@/features/users/hooks/useRemoveRole';
import { UserForm } from '@/features/users/components/UserForm';
import { AssignRoleForm } from '@/features/users/components/AssignRoleForm';
import { UserRole } from '@/types/auth.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function UserDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useUser(id);
  const removeRole = useRemoveRole(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const user = data;

  return (
    <>
      <PageHeader
        title={`${user.firstName} ${user.lastName}`}
        subtitle={user.email}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={user.status} />
            <PermissionGuard require="USERS_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <SectionCard>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tab label="Profil" />
          <Tab label="Rôles" />
        </Tabs>

        {tab === 0 && (
          <Box display="flex" flexDirection="column" gap={2}>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar src={user.avatar ?? undefined} sx={{ width: 64, height: 64, fontSize: 24 }}>
                {user.firstName.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="h6">{user.firstName} {user.lastName}</Typography>
                <Typography variant="body2" color="text.secondary">{user.email}</Typography>
                {user.phone && <Typography variant="body2" color="text.secondary">{user.phone}</Typography>}
              </Box>
            </Box>
            {user.lastLoginAt && (
              <Typography variant="caption" color="text.disabled">
                Dernière connexion : {format(new Date(user.lastLoginAt), 'dd MMM yyyy HH:mm', { locale: fr })}
              </Typography>
            )}
          </Box>
        )}

        {tab === 1 && (
          <Box display="flex" flexDirection="column" gap={1}>
            <PermissionGuard require="USERS_WRITE">
              <Box mb={1}>
                <Button size="small" variant="outlined" startIcon={<Plus size={14} />} onClick={() => setAssignOpen(true)}>
                  Assigner un rôle
                </Button>
              </Box>
            </PermissionGuard>
            {(user.roles ?? []).map((ur: UserRole) => (
              <Box key={ur.id} display="flex" alignItems="center" gap={1} p={1} border="1px solid" borderColor="divider" borderRadius={1}>
                <Chip label={ur.role?.displayName ?? ur.role?.name} size="small" color="primary" variant="outlined" />
                {ur.region && <Chip label={ur.region.name} size="small" variant="outlined" />}
                {ur.district && <Chip label={ur.district.name} size="small" variant="outlined" />}
                {ur.assembly && <Chip label={ur.assembly.name} size="small" variant="outlined" />}
                {ur.expiresAt && (
                  <Typography variant="caption" color="text.secondary">
                    Expire : {format(new Date(ur.expiresAt), 'dd/MM/yyyy', { locale: fr })}
                  </Typography>
                )}
                <Box flexGrow={1} />
                <PermissionGuard require="USERS_WRITE">
                  <Tooltip title="Retirer le rôle">
                    <IconButton size="small" color="error" onClick={() => removeRole.mutate(ur.id)}>
                      <Trash2 size={14} />
                    </IconButton>
                  </Tooltip>
                </PermissionGuard>
              </Box>
            ))}
            {!(user.roles ?? []).length && (
              <Typography variant="body2" color="text.secondary">Aucun rôle assigné.</Typography>
            )}
          </Box>
        )}
      </SectionCard>

      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier l'utilisateur">
        <UserForm user={user} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>

      <FormDrawer open={assignOpen} onClose={() => setAssignOpen(false)} title="Assigner un rôle">
        <AssignRoleForm userId={id} onSuccess={() => setAssignOpen(false)} onCancel={() => setAssignOpen(false)} />
      </FormDrawer>
    </>
  );
}
