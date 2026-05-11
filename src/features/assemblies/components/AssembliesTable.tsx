'use client';

import { useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { useAssemblies } from '../hooks/useAssemblies';
import { useDeleteAssembly } from '../hooks/useDeleteAssembly';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Assembly } from '@/types/geography.types';
import { useRouter } from 'next/navigation';

interface Props { onCreate: () => void; onEdit: (a: Assembly) => void }

export function AssembliesTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAssemblies({ search: search || undefined, page: page + 1, limit: 25 });
  const del = useDeleteAssembly();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Assemblée', flex: 1 },
    { field: 'code', headerName: 'Code', width: 100, renderCell: ({ value }) => value ?? '—' },
    { field: 'district', headerName: 'District', flex: 1, valueGetter: (v: Assembly['district']) => v?.name },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    {
      field: '_count', headerName: 'Membres', width: 100,
      renderCell: ({ value }) => <Chip label={(value as Assembly['_count'])?.members ?? 0} size="small" variant="outlined" />,
    },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/assemblies/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as Assembly)} showInMenu />,
        <GridActionsCellItem key="del" icon={<Trash2 size={16} />} label="Supprimer" showInMenu
          onClick={() => confirm({ title: 'Supprimer cette assemblée ?', message: 'Action irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => del.mutate(row.id as string) })} />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) return (
    <EmptyState title="Aucune assemblée" action={<PermissionGuard require="ASSEMBLIES_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Nom de l'assemblée..."
        actions={<PermissionGuard require="ASSEMBLIES_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>}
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
