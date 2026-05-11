'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Grid, Tab, Tabs } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useMinistry } from '@/features/ministries/hooks/useMinistry';
import { MinistryForm } from '@/features/ministries/components/MinistryForm';
import { MinistryMembersTab } from '@/features/ministries/components/MinistryMembersTab';
import { MinistrySettingsTab } from '@/features/ministries/components/MinistrySettingsTab';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Users } from 'lucide-react';

export default function MinistryDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useMinistry(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const ministry = data.data;

  return (
    <>
      <PageHeader
        title={ministry.name}
        subtitle={`${ministry.assembly?.name} · ${ministry.type ?? 'Ministère'}`}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={ministry.status} />
            <PermissionGuard require="MINISTRIES_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <Grid container spacing={2} mb={2}>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Membres" value={ministry._count?.members ?? 0} icon={<Users size={20} />} iconBg="#3F51B5" />
        </Grid>
      </Grid>
      <SectionCard>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tab label="Membres" />
          <Tab label="Paramètres" />
        </Tabs>
        {tab === 0 && <MinistryMembersTab ministryId={id} assemblyId={ministry.assemblyId} />}
        {tab === 1 && (
          <PermissionGuard require="MINISTRIES_WRITE" fallback={<Box p={2}>Accès réservé aux administrateurs.</Box>}>
            <MinistrySettingsTab ministry={ministry} />
          </PermissionGuard>
        )}
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le ministère">
        <MinistryForm ministry={ministry} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
