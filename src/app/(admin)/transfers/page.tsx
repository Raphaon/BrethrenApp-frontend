'use client';

import { useState } from 'react';
import { Box, Button, Select, MenuItem, FormControl, InputLabel, TextField } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Check, X } from 'lucide-react';
import { useTransfers } from '@/features/transfers/hooks/useTransfers';
import { useApproveTransfer } from '@/features/transfers/hooks/useApproveTransfer';
import { useRejectTransfer } from '@/features/transfers/hooks/useRejectTransfer';
import { TransferForm } from '@/features/transfers/components/TransferForm';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { usePermissions } from '@/lib/permissions/usePermissions';
import { useConfirm } from '@/hooks/useConfirm';
import { Transfer } from '@/types/transfer.types';
import { TransferStatus } from '@/types/enums';
import { TRANSFER_STATUS_LABELS } from '@/lib/labels';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function TransfersPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const { can } = usePermissions();
  const { data, isLoading, isError, refetch } = useTransfers({ status: statusFilter || undefined, page: page + 1 });
  const approve = useApproveTransfer();
  const reject = useRejectTransfer();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'member', headerName: 'Membre', flex: 1, valueGetter: (v: Transfer['member']) => `${v.firstName} ${v.lastName}` },
    { field: 'fromAssembly', headerName: 'De', flex: 1, valueGetter: (v: Transfer['fromAssembly']) => v?.name },
    { field: 'toAssembly', headerName: 'Vers', flex: 1, valueGetter: (v: Transfer['toAssembly']) => v?.name },
    { field: 'createdAt', headerName: 'Date', width: 110, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) },
    { field: 'status', headerName: 'Statut', width: 130, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        ...(can('transfers:approve') && row.status === TransferStatus.PENDING
          ? [<GridActionsCellItem key="approve" icon={<Check size={16} />} label="Approuver" onClick={() => confirm({ title: 'Approuver ce transfert ?', message: 'Le membre sera transféré et retiré de ses ministères.', confirmLabel: 'Approuver', onConfirm: () => approve.mutate(row.id as string) })} />]
          : []),
        ...(can('transfers:reject') && row.status === TransferStatus.PENDING
          ? [<GridActionsCellItem key="reject" icon={<X size={16} />} label="Rejeter" onClick={() => setRejectId(row.id as string)} showInMenu />]
          : []),
      ],
    },
  ];

  return (
    <>
      <PageHeader title="Transferts" subtitle="Gestion des transferts de membres entre assemblées"
        actions={<PermissionGuard require="TRANSFERS_REQUEST"><Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>Demander un transfert</Button></PermissionGuard>}
      />
      <SectionCard title="Liste des transferts" noPadding>
        <DataTableToolbar searchValue="" onSearchChange={() => undefined} searchPlaceholder="Rechercher..."
          filters={
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Statut</InputLabel>
              <Select value={statusFilter} label="Statut" onChange={(e) => setStatusFilter(e.target.value)}>
                <MenuItem value="">Tous</MenuItem>
                {Object.values(TransferStatus).map((s) => <MenuItem key={s} value={s}>{TRANSFER_STATUS_LABELS[s] ?? s}</MenuItem>)}
              </Select>
            </FormControl>
          }
        />
        {isLoading ? <TableSkeleton /> : isError ? <ErrorState onRetry={refetch} /> : !data?.data.length ? <EmptyState title="Aucun transfert" /> : (
          <DataGrid rows={data.data} columns={columns} rowCount={data.pagination.total} paginationMode="server"
            paginationModel={{ page, pageSize: 25 }} onPaginationModelChange={({ page: p }) => setPage(p)}
            pageSizeOptions={[25]} autoHeight disableRowSelectionOnClick sx={{ border: 'none' }} />
        )}
      </SectionCard>
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />

      <FormDrawer open={createOpen} onClose={() => setCreateOpen(false)} title="Demander un transfert">
        <TransferForm onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
      </FormDrawer>

      {/* Reject dialog */}
      <FormDrawer open={!!rejectId} onClose={() => { setRejectId(null); setRejectReason(''); }} title="Rejeter le transfert">
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField label="Motif de rejet (optionnel)" multiline rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} fullWidth size="small" />
          <Button variant="contained" color="error" onClick={() => { if (rejectId) { reject.mutate({ id: rejectId, dto: { rejectionReason: rejectReason || undefined } }); setRejectId(null); setRejectReason(''); } }}>
            Rejeter
          </Button>
        </Box>
      </FormDrawer>
    </>
  );
}
