'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Tab, Tabs } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useRole } from '@/features/roles/hooks/useRole';
import { RoleForm } from '@/features/roles/components/RoleForm';
import { RolePermissionsEditor } from '@/features/roles/components/RolePermissionsEditor';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil } from 'lucide-react';

export default function RoleDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useRole(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const role = data.data;

  return (
    <>
      <PageHeader
        title={role.displayName}
        subtitle={`Identifiant : ${role.name} · Niveau ${role.level}`}
        actions={
          <PermissionGuard require="ROLES_WRITE">
            <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
          </PermissionGuard>
        }
      />
      <SectionCard>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tab label="Permissions" />
        </Tabs>
        {tab === 0 && <RolePermissionsEditor roleId={id} />}
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le rôle">
        <RoleForm role={role} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
