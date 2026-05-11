'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Chip, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, XCircle, Download } from 'lucide-react';
import { exportToCsv } from '@/utils/csv';
import { useAssignments } from '../hooks/useAssignments';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Assignment } from '@/types/assignment.types';
import { ENTITY_TYPE_LABELS } from '@/lib/labels';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CloseAssignmentDialog } from './CloseAssignmentDialog';

interface Props { onCreate: () => void }

export function AssignmentsTable({ onCreate }: Props) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => { setPage(0); }, [search, status]);
  const [closing, setClosing] = useState<Assignment | null>(null);
  const { data, isLoading, isError, refetch } = useAssignments({ status: status || undefined, page: page + 1, limit: 25 });

  const columns: GridColDef[] = [
    {
      field: 'pastor', headerName: 'Pasteur', flex: 1,
      valueGetter: (v: Assignment['pastor']) => `${v?.member?.firstName ?? ''} ${v?.member?.lastName ?? ''}`,
    },
    { field: 'entityType', headerName: 'Type', width: 130, renderCell: ({ value }) => <Chip label={ENTITY_TYPE_LABELS[value as string] ?? value as string} size="small" variant="outlined" /> },
    {
      field: 'entity', headerName: 'Entité', flex: 1,
      valueGetter: (_v: unknown, row: Assignment) => row.assembly?.name ?? row.district?.name ?? row.region?.name ?? '—',
    },
    { field: 'role', headerName: 'Rôle', width: 120, renderCell: ({ value }) => value ?? '—' },
    { field: 'startDate', headerName: 'Début', width: 110, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) },
    { field: 'endDate', headerName: 'Fin', width: 110, renderCell: ({ value }) => value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '—' },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    {
      field: 'actions', type: 'actions', width: 80,
      getActions: ({ row }) => row.status === 'ACTIVE' ? [
        <GridActionsCellItem key="close" icon={<XCircle size={16} />} label="Clôturer" onClick={() => setClosing(row as Assignment)} showInMenu />,
      ] : [],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={7} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !status) return (
    <EmptyState title="Aucune affectation" action={<PermissionGuard require="ASSIGNMENTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Pasteur, entité..."
        filters={
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="ACTIVE">Actif</MenuItem>
              <MenuItem value="CLOSED">Clôturé</MenuItem>
            </Select>
          </FormControl>
        }
        actions={
          <>
            <Button size="small" startIcon={<Download size={14} />} onClick={() => exportToCsv('affectations.csv', (data?.data ?? []).map((a) => ({ pasteur: `${a.pastor?.member?.firstName ?? ''} ${a.pastor?.member?.lastName ?? ''}`, type: a.entityType, entite: a.assembly?.name ?? a.district?.name ?? a.region?.name ?? '', role: a.role ?? '', debut: a.startDate, fin: a.endDate ?? '', statut: a.status })))}>
              Exporter
            </Button>
            <PermissionGuard require="ASSIGNMENTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>
          </>
        }
      />
      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
      {closing && <CloseAssignmentDialog assignment={closing} open={!!closing} onClose={() => setClosing(null)} />}
    </Box>
  );
}
