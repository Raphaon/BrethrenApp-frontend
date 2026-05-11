'use client';

import { useState } from 'react';
import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridActionsCellItem, GridColDef } from '@mui/x-data-grid';
import { Archive, MessageCircle, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useConfirm } from '@/hooks/useConfirm';
import { LEVEL_LABELS } from '@/lib/labels';
import { NewsPost } from '@/types/publication.types';
import { NewsPostType } from '@/types/enums';
import { useArchiveNewsPost } from '../hooks/useArchiveNewsPost';
import { useDeleteNewsPost } from '../hooks/useDeleteNewsPost';
import { useNewsPosts } from '../hooks/useNewsPosts';
import { usePublishNewsPost } from '../hooks/usePublishNewsPost';

interface Props {
  onCreate: () => void;
  onEdit: (post: NewsPost) => void;
}

const NEWS_TYPE_LABELS: Record<string, string> = {
  [NewsPostType.NEWS]: 'Actualite',
  [NewsPostType.HIGHLIGHT]: 'Moment fort',
  [NewsPostType.MESSAGE]: 'Message',
  [NewsPostType.TESTIMONY]: 'Temoignage',
  [NewsPostType.EVENT_RECAP]: "Retour d'evenement",
};

export function NewsTable({ onCreate, onEdit }: Props) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useNewsPosts({ search: search || undefined, page: page + 1, limit: 25 });
  const publish = usePublishNewsPost();
  const archive = useArchiveNewsPost();
  const del = useDeleteNewsPost();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Publication',
      flex: 2,
      renderCell: ({ row }) => {
        const post = row as NewsPost;
        return (
          <Box>
            <Box fontWeight={600}>{post.title}</Box>
            <Box color="text.secondary" fontSize="0.78rem">
              {(post.content ?? '').slice(0, 90)}
            </Box>
          </Box>
        );
      },
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 150,
      renderCell: ({ value }) => <Chip size="small" variant="outlined" label={NEWS_TYPE_LABELS[value as string] ?? value as string} />,
    },
    {
      field: 'level',
      headerName: 'Audience',
      width: 130,
      renderCell: ({ value }) => <Chip size="small" label={LEVEL_LABELS[value as string] ?? value as string} />,
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 120,
      renderCell: ({ value }) => <StatusBadge status={value as string} />,
    },
    {
      field: 'media',
      headerName: 'Medias',
      width: 100,
      valueGetter: (value: NewsPost['media']) => value?.length ?? 0,
    },
    {
      field: '_count',
      headerName: 'Commentaires',
      width: 120,
      renderCell: ({ row }) => (
        <Box display="flex" alignItems="center" gap={0.75}>
          <MessageCircle size={14} />
          {(row as NewsPost)._count?.comments ?? 0}
        </Box>
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Creee le',
      width: 125,
      renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }),
    },
    {
      field: 'actions',
      type: 'actions',
      width: 110,
      getActions: ({ row }) => {
        const post = row as NewsPost;
        return [
          <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(post)} showInMenu disabled={post.status === 'ARCHIVED'} />,
          ...(post.status === 'DRAFT'
            ? [<GridActionsCellItem key="publish" icon={<Send size={16} />} label="Publier" onClick={() => publish.mutate(post.id)} showInMenu />]
            : []),
          ...(post.status === 'PUBLISHED'
            ? [<GridActionsCellItem key="archive" icon={<Archive size={16} />} label="Archiver" onClick={() => archive.mutate(post.id)} showInMenu />]
            : []),
          <GridActionsCellItem
            key="delete"
            icon={<Trash2 size={16} />}
            label="Supprimer"
            showInMenu
            onClick={() =>
              confirm({
                title: 'Supprimer cette actualite ?',
                message: 'La publication ne sera plus visible par les membres.',
                danger: true,
                confirmLabel: 'Supprimer',
                onConfirm: () => del.mutate(post.id),
              })
            }
          />,
        ];
      },
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) {
    return (
      <EmptyState
        title="Aucune actualite"
        description="Publiez les moments forts, messages et nouvelles de l'eglise pour les membres."
        action={
          <PermissionGuard require="news:write">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>
              Creer
            </Button>
          </PermissionGuard>
        }
      />
    );
  }

  return (
    <Box>
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Titre, message..."
        actions={
          <PermissionGuard require="news:write">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>
              Nouvelle actualite
            </Button>
          </PermissionGuard>
        }
      />
      <DataGrid
        rows={data?.data ?? []}
        columns={columns}
        rowCount={data?.pagination.total ?? 0}
        paginationMode="server"
        paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]}
        disableRowSelectionOnClick
        autoHeight
        sx={{ border: 'none' }}
      />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </Box>
  );
}
