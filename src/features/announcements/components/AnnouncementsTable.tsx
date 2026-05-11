'use client';

import { useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2, Send, Archive } from 'lucide-react';
import { useAnnouncements } from '../hooks/useAnnouncements';
import { useDeleteAnnouncement } from '../hooks/useDeleteAnnouncement';
import { usePublishAnnouncement } from '../hooks/usePublishAnnouncement';
import { useArchiveAnnouncement } from '../hooks/useArchiveAnnouncement';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Announcement } from '@/types/publication.types';
import { LEVEL_LABELS } from '@/lib/labels';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { onCreate: () => void; onEdit: (a: Announcement) => void }

export function AnnouncementsTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAnnouncements({ search: search || undefined, page: page + 1, limit: 25 });
  const del = useDeleteAnnouncement();
  const publish = usePublishAnnouncement();
  const archive = useArchiveAnnouncement();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'title', headerName: 'Titre', flex: 2 },
    { field: 'level', headerName: 'Niveau', width: 120, renderCell: ({ value }) => <Chip label={LEVEL_LABELS[value as string] ?? value as string} size="small" variant="outlined" /> },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: 'author', headerName: 'Auteur', flex: 1, valueGetter: (v: Announcement['author']) => `${v?.firstName} ${v?.lastName}` },
    { field: 'createdAt', headerName: 'Créée le', width: 120, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) },
    {
      field: 'actions', type: 'actions', width: 120,
      getActions: ({ row }) => {
        const a = row as Announcement;
        return [
          <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/announcements/${row.id as string}`)} />,
          <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(a)} showInMenu disabled={a.status !== 'DRAFT'} />,
          ...(a.status === 'DRAFT' ? [<GridActionsCellItem key="pub" icon={<Send size={16} />} label="Publier" onClick={() => publish.mutate(a.id)} showInMenu />] : []),
          ...(a.status === 'PUBLISHED' ? [<GridActionsCellItem key="arch" icon={<Archive size={16} />} label="Archiver" onClick={() => archive.mutate(a.id)} showInMenu />] : []),
          <GridActionsCellItem key="del" icon={<Trash2 size={16} />} label="Supprimer" showInMenu
            onClick={() => confirm({ title: 'Supprimer cette annonce ?', message: 'Action irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => del.mutate(a.id) })} />,
        ];
      },
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) return (
    <EmptyState title="Aucune annonce" action={<PermissionGuard require="ANNOUNCEMENTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Titre de l'annonce..."
        actions={<PermissionGuard require="ANNOUNCEMENTS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>}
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
