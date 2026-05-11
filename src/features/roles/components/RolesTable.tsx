'use client';

import { useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';
import { useRoles } from '../hooks/useRoles';
import { useDeleteRole } from '../hooks/useDeleteRole';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Role } from '@/types/auth.types';
import { useRouter } from 'next/navigation';

interface Props { onCreate: () => void; onEdit: (r: Role) => void }

export function RolesTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data, isLoading, isError, refetch } = useRoles();
  const deleteRole = useDeleteRole();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const filtered = (data?.data ?? []).filter((r) =>
    !search || r.name.toLowerCase().includes(search.toLowerCase()) || r.displayName.toLowerCase().includes(search.toLowerCase())
  );

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Identifiant', flex: 1 },
    { field: 'displayName', headerName: 'Nom affiché', flex: 1 },
    { field: 'level', headerName: 'Niveau', width: 90, renderCell: ({ value }) => <Chip label={value as number} size="small" variant="outlined" /> },
    {
      field: 'permissions', headerName: 'Permissions', width: 130,
      renderCell: ({ row }) => <Chip label={`${(row as Role).permissions?.length ?? 0} perm.`} size="small" color="primary" variant="outlined" />,
    },
    { field: 'description', headerName: 'Description', flex: 2, renderCell: ({ value }) => value ?? '—' },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Shield size={16} />} label="Gérer" onClick={() => router.push(`/roles/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as Role)} showInMenu />,
        <GridActionsCellItem
          key="del" icon={<Trash2 size={16} />} label="Supprimer" showInMenu
          onClick={() => confirm({ title: 'Supprimer ce rôle ?', message: 'Cette action est irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => deleteRole.mutate(row.id as string) })}
        />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={5} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!filtered.length && !search) return (
    <EmptyState title="Aucun rôle" action={<PermissionGuard require="ROLES_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer un rôle</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Nom du rôle..."
        actions={<PermissionGuard require="ROLES_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer un rôle</Button></PermissionGuard>}
      />
      <DataGrid rows={filtered} columns={columns} autoHeight disableRowSelectionOnClick sx={{ border: 'none' }} pageSizeOptions={[25]} />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </Box>
  );
}
