'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Grid, Typography } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useRegion } from '@/features/regions/hooks/useRegion';
import { RegionForm } from '@/features/regions/components/RegionForm';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, MapPin } from 'lucide-react';

export default function RegionDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useRegion(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const region = data.data;

  return (
    <>
      <PageHeader
        title={region.name}
        subtitle={region.code ?? 'Région'}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={region.status} />
            <PermissionGuard require="REGIONS_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} sm={4}>
          <KpiCard label="Districts" value={region._count?.districts ?? 0} icon={<MapPin size={20} />} iconBg="#3F51B5" />
        </Grid>
      </Grid>
      <SectionCard title="Informations">
        {region.description && <Typography variant="body2">{region.description}</Typography>}
        {region.latitude && <Typography variant="body2" mt={1} color="text.secondary">Coordonnées : {region.latitude}, {region.longitude}</Typography>}
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier la région">
        <RegionForm region={region} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
