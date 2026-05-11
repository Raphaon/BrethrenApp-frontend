'use client';

import { useState } from 'react';
import { Box, Chip } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useAuditLogs } from '../hooks/useAuditLogs';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { AuditLog } from '@/types/audit.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const ACTION_COLORS: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
  CREATE: 'success', UPDATE: 'info', DELETE: 'error', LOGIN: 'default', LOGOUT: 'default',
  TRANSFER: 'warning', ROLE_CHANGE: 'warning', ACCOUNT_ACTIVATE: 'success', ACCOUNT_DEACTIVATE: 'error',
};

export function AuditLogsTable() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAuditLogs({ page: page + 1, limit: 50 });

  const filtered = (data?.data ?? []).filter((l) =>
    !search || l.entityType.toLowerCase().includes(search.toLowerCase()) || l.actor?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const columns: GridColDef[] = [
    { field: 'action', headerName: 'Action', width: 140, renderCell: ({ value }) => <Chip label={value as string} size="small" color={ACTION_COLORS[value as string] ?? 'default'} /> },
    { field: 'entityType', headerName: 'Entité', width: 150 },
    { field: 'entityId', headerName: 'ID Entité', width: 150, renderCell: ({ value }) => <code style={{ fontSize: 11 }}>{(value as string)?.slice(0, 8)}…</code> },
    { field: 'actor', headerName: 'Acteur', flex: 1, valueGetter: (v: AuditLog['actor']) => v ? `${v.firstName} ${v.lastName}` : '—' },
    { field: 'ipAddress', headerName: 'IP', width: 130, renderCell: ({ value }) => value ?? '—' },
    { field: 'createdAt', headerName: 'Date', width: 160, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy HH:mm', { locale: fr }) },
  ];

  if (isLoading) return <TableSkeleton rows={8} columns={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length) return <EmptyState title="Aucun log d'audit" />;

  return (
    <Box>
      <DataTableToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Entité, acteur..." />
      <DataGrid
        rows={filtered} columns={columns} rowCount={data?.pagination?.total ?? filtered.length}
        paginationMode="server" paginationModel={{ page, pageSize: 50 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[50]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
        getRowId={(r: AuditLog) => r.id}
      />
    </Box>
  );
}
