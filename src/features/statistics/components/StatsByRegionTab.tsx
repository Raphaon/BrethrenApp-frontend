'use client';

import { Grid } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useMembersByRegion } from '../hooks/useMembersByRegion';
import { RegionMembersChart } from '@/components/charts/RegionMembersChart';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';

const columns: GridColDef[] = [
  { field: 'regionName', headerName: 'Région', flex: 1 },
  { field: 'districtCount', headerName: 'Districts', width: 100 },
  { field: 'assemblyCount', headerName: 'Assemblées', width: 120 },
  { field: 'memberCount', headerName: 'Membres', width: 100 },
];

export function StatsByRegionTab() {
  const { data, isLoading, isError, refetch } = useMembersByRegion();

  if (isLoading) return <TableSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={6}>
        <SectionCard title="Top régions par membres">
          <RegionMembersChart data={data ?? []} />
        </SectionCard>
      </Grid>
      <Grid item xs={12}>
        <SectionCard title="Détail par région" noPadding>
          <DataGrid
            rows={data?.map((r, i) => ({ ...r, id: i })) ?? []}
            columns={columns}
            autoHeight
            disableRowSelectionOnClick
            sx={{ border: 'none' }}
          />
        </SectionCard>
      </Grid>
    </Grid>
  );
}
