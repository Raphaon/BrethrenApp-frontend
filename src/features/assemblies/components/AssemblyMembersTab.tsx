'use client';

import { Box } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useMembers } from '@/features/members/hooks/useMembers';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useState } from 'react';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { Member } from '@/types/member.types';

interface Props { assemblyId: string }

export function AssemblyMembersTab({ assemblyId }: Props) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useMembers({ assemblyId, search: search || undefined, page: page + 1, limit: 25 });

  const columns: GridColDef[] = [
    { field: 'matricule', headerName: 'Matricule', width: 120 },
    { field: 'firstName', headerName: 'Prénom', flex: 1 },
    { field: 'lastName', headerName: 'Nom', flex: 1 },
    { field: 'gender', headerName: 'Genre', width: 80, valueGetter: (v: Member['gender']) => v === 'MALE' ? 'H' : 'F' },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
  ];

  if (isLoading) return <TableSkeleton rows={5} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) return <EmptyState title="Aucun membre dans cette assemblée" />;

  return (
    <Box>
      <DataTableToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Rechercher un membre..." />
      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
    </Box>
  );
}
