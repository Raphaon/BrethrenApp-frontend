'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import { useTransfers } from '../hooks/useTransfers';
import { useApproveTransfer } from '../hooks/useApproveTransfer';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Transfer } from '@/types/transfer.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { RejectTransferDialog } from './RejectTransferDialog';

interface Props { onCreate: () => void }

export function TransfersTable({ onCreate }: Props) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => { setPage(0); }, [search, status]);
  const [rejecting, setRejecting] = useState<Transfer | null>(null);
  const { data, isLoading, isError, refetch } = useTransfers({ status: status || undefined, page: page + 1, limit: 25 });
  const approve = useApproveTransfer();

  const columns: GridColDef[] = [
    { field: 'member', headerName: 'Membre', flex: 1, valueGetter: (v: Transfer['member']) => `${v?.firstName} ${v?.lastName}` },
    { field: 'fromAssembly', headerName: 'De', flex: 1, valueGetter: (v: Transfer['fromAssembly']) => v?.name },
    { field: 'toAssembly', headerName: 'Vers', flex: 1, valueGetter: (v: Transfer['toAssembly']) => v?.name },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: 'createdAt', headerName: 'Demandé le', width: 120, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => {
        const t = row as Transfer;
        if (t.status !== 'PENDING') return [];
        return [
          <GridActionsCellItem key="approve" icon={<CheckCircle size={16} />} label="Approuver" onClick={() => approve.mutate(t.id)} showInMenu />,
          <GridActionsCellItem key="reject" icon={<XCircle size={16} />} label="Rejeter" onClick={() => setRejecting(t)} showInMenu />,
        ];
      },
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !status) return (
    <EmptyState title="Aucun transfert" action={<PermissionGuard require="TRANSFERS_REQUEST"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Demander</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Membre, assemblée..."
        filters={
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="PENDING">En attente</MenuItem>
              <MenuItem value="APPROVED">Approuvé</MenuItem>
              <MenuItem value="REJECTED">Rejeté</MenuItem>
              <MenuItem value="CANCELLED">Annulé</MenuItem>
            </Select>
          </FormControl>
        }
        actions={<PermissionGuard require="TRANSFERS_REQUEST"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Demander</Button></PermissionGuard>}
      />
      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
      {rejecting && <RejectTransferDialog transfer={rejecting} open={!!rejecting} onClose={() => setRejecting(null)} />}
    </Box>
  );
}
