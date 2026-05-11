'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Grid, Typography } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { usePreachingPoint } from '@/features/preaching-points/hooks/usePreachingPoint';
import { PreachingPointForm } from '@/features/preaching-points/components/PreachingPointForm';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Users } from 'lucide-react';

export default function PreachingPointDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = usePreachingPoint(id);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const point = data.data;

  return (
    <>
      <PageHeader
        title={point.name}
        subtitle={`Assemblée : ${point.assembly?.name}`}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={point.status} />
            <PermissionGuard require="PREACHING_POINTS_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
            </PermissionGuard>
          </Box>
        }
      />
      <Grid container spacing={2} mb={2}>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Membres" value={point._count?.members ?? 0} icon={<Users size={20} />} iconBg="#3F51B5" />
        </Grid>
      </Grid>
      <SectionCard title="Informations">
        {point.address && <Typography variant="body2">Adresse : {point.address}</Typography>}
        {point.phone && <Typography variant="body2" mt={1}>Téléphone : {point.phone}</Typography>}
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le point de prêche">
        <PreachingPointForm point={point} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
