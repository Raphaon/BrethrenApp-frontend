'use client';

import { useState } from 'react';
import { Chip } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useAuditLogs } from '@/features/audit-logs/hooks/useAuditLogs';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { AuditLog } from '@/types/audit.types';
import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS } from '@/lib/labels';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const columns: GridColDef[] = [
  {
    field: 'action', headerName: 'Action', width: 160,
    renderCell: ({ value }) => <Chip label={AUDIT_ACTION_LABELS[value as string] ?? value as string} size="small" variant="outlined" />,
  },
  {
    field: 'entityType', headerName: 'Entité', width: 130,
    renderCell: ({ value }) => value ? (AUDIT_ENTITY_LABELS[value as string] ?? value as string) : '—',
  },
  { field: 'entityId', headerName: 'ID', width: 150 },
  {
    field: 'actor', headerName: 'Acteur', flex: 1,
    valueGetter: (v: AuditLog['actor']) => v ? `${v.firstName} ${v.lastName}` : '—',
  },
  {
    field: 'createdAt', headerName: 'Date', width: 160,
    renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy HH:mm', { locale: fr }),
  },
];

export default function AuditLogsPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAuditLogs({ page: page + 1 });

  return (
    <>
      <PageHeader title="Journal d’activité" subtitle="Historique des actions importantes réalisées dans l’application." />
      <SectionCard title="Journal" noPadding>
        <DataTableToolbar searchValue="" onSearchChange={() => undefined} searchPlaceholder="Filtrer..." />
        {isLoading ? <TableSkeleton /> : isError ? <ErrorState onRetry={refetch} /> : (
          <DataGrid
            rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
            paginationMode="server" paginationModel={{ page, pageSize: 25 }}
            onPaginationModelChange={({ page: p }) => setPage(p)} pageSizeOptions={[25]}
            autoHeight disableRowSelectionOnClick sx={{ border: 'none' }}
          />
        )}
      </SectionCard>
    </>
  );
}
