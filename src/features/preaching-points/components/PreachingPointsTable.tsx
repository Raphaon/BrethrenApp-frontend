'use client';

import { useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { usePreachingPoints } from '../hooks/usePreachingPoints';
import { useDeletePreachingPoint } from '../hooks/useDeletePreachingPoint';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { PreachingPoint } from '@/types/geography.types';
import { useRouter } from 'next/navigation';

interface Props { onCreate: () => void; onEdit: (p: PreachingPoint) => void }

export function PreachingPointsTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = usePreachingPoints({ search: search || undefined, page: page + 1, limit: 25 });
  const del = useDeletePreachingPoint();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Point de prêche', flex: 1 },
    { field: 'assembly', headerName: 'Assemblée', flex: 1, valueGetter: (v: PreachingPoint['assembly']) => v?.name },
    { field: 'address', headerName: 'Adresse', flex: 1, renderCell: ({ value }) => value ?? '—' },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: '_count', headerName: 'Membres', width: 100, renderCell: ({ value }) => <Chip label={(value as PreachingPoint['_count'])?.members ?? 0} size="small" variant="outlined" /> },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/preaching-points/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as PreachingPoint)} showInMenu />,
        <GridActionsCellItem key="del" icon={<Trash2 size={16} />} label="Supprimer" showInMenu
          onClick={() => confirm({ title: 'Supprimer ce point de prêche ?', message: 'Action irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => del.mutate(row.id as string) })} />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) return (
    <EmptyState title="Aucun point de prêche" action={<PermissionGuard require="PREACHING_POINTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Nom du point de prêche..."
        actions={<PermissionGuard require="PREACHING_POINTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>}
      />
      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </Box>
  );
}
