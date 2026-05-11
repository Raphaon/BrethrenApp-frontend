'use client';

import { Box } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useMinistries } from '@/features/ministries/hooks/useMinistries';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useState } from 'react';
import { Chip } from '@mui/material';
import { Ministry } from '@/types/ministry.types';

interface Props { assemblyId: string }

export function AssemblyMinistriesTab({ assemblyId }: Props) {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useMinistries({ assemblyId, page: page + 1, limit: 25 });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Ministère', flex: 1 },
    { field: 'type', headerName: 'Type', width: 130, renderCell: ({ value }) => value ? <Chip label={value as string} size="small" /> : '—' },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: '_count', headerName: 'Membres', width: 100, renderCell: ({ value }) => (value as Ministry['_count'])?.members ?? 0 },
  ];

  if (isLoading) return <TableSkeleton rows={4} columns={4} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length) return <EmptyState title="Aucun ministère dans cette assemblée" />;

  return (
    <Box>
      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
    </Box>
  );
}
