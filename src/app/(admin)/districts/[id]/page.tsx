'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Grid, Typography } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useDistrict } from '@/features/districts/hooks/useDistrict';
import { DistrictForm } from '@/features/districts/components/DistrictForm';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Building2 } from 'lucide-react';

export default function DistrictDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useDistrict(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const district = data.data;

  return (
    <>
      <PageHeader
        title={district.name}
        subtitle={`${district.region?.name} · ${district.code ?? ''}`}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={district.status} />
            <PermissionGuard require="DISTRICTS_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} sm={4}>
          <KpiCard label="Assemblées" value={district._count?.assemblies ?? 0} icon={<Building2 size={20} />} iconBg="#3F51B5" />
        </Grid>
      </Grid>
      {district.description && <SectionCard title="Description"><Typography variant="body2">{district.description}</Typography></SectionCard>}
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le district">
        <DistrictForm district={district} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
