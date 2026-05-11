'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Grid, Tab, Tabs } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useAssembly } from '@/features/assemblies/hooks/useAssembly';
import { AssemblyForm } from '@/features/assemblies/components/AssemblyForm';
import { AssemblyMembersTab } from '@/features/assemblies/components/AssemblyMembersTab';
import { AssemblyMinistriesTab } from '@/features/assemblies/components/AssemblyMinistriesTab';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Users, Music } from 'lucide-react';

export default function AssemblyDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useAssembly(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const assembly = data.data;

  return (
    <>
      <PageHeader
        title={assembly.name}
        subtitle={`${assembly.district?.name} · ${assembly.district?.region?.name}`}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={assembly.status} />
            <PermissionGuard require="ASSEMBLIES_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <Grid container spacing={2} mb={2}>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Membres" value={assembly._count?.members ?? 0} icon={<Users size={20} />} iconBg="#3F51B5" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Ministères" value={assembly._count?.ministries ?? 0} icon={<Music size={20} />} iconBg="#C62828" />
        </Grid>
      </Grid>
      <SectionCard>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tab label="Membres" />
          <Tab label="Ministères" />
        </Tabs>
        {tab === 0 && <AssemblyMembersTab assemblyId={id} />}
        {tab === 1 && <AssemblyMinistriesTab assemblyId={id} />}
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier l'assemblée">
        <AssemblyForm assembly={assembly} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
