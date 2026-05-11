'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Chip, FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Pencil, Trash2, BookOpen, Music, Headphones, FileText } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useDeleteProduct } from '../hooks/useDeleteProduct';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDebounce } from '@/hooks/useDebounce';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Product, ProductType, ProductStatus, PRODUCT_TYPE_LABELS, PRODUCT_STATUS_LABELS } from '@/types/shop.types';

const TYPE_ICON: Record<ProductType, React.ElementType> = {
  BOOK: BookOpen,
  HYMNAL: Music,
  AUDIO: Headphones,
  RESOURCE: FileText,
};

const STATUS_COLOR: Record<ProductStatus, 'success' | 'warning' | 'error' | 'default'> = {
  AVAILABLE: 'success',
  OUT_OF_STOCK: 'warning',
  DISCONTINUED: 'error',
};

interface Props {
  onCreate: () => void;
  onEdit: (p: Product) => void;
}

export function ProductsTable({ onCreate, onEdit }: Props) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounce(search);

  useEffect(() => { setPage(0); }, [debouncedSearch, type, status]);

  const { data, isLoading, isError, refetch } = useProducts({
    search: debouncedSearch || undefined,
    type: (type as ProductType) || undefined,
    status: (status as ProductStatus) || undefined,
    page: page + 1,
    limit: 25,
  });

  const deleteProduct = useDeleteProduct();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    {
      field: 'type',
      headerName: 'Type',
      width: 110,
      renderCell: ({ value }) => {
        const Icon = TYPE_ICON[value as ProductType] ?? FileText;
        return (
          <Chip
            icon={<Icon size={12} />}
            label={PRODUCT_TYPE_LABELS[value as ProductType] ?? value}
            size="small"
            variant="outlined"
          />
        );
      },
    },
    { field: 'title', headerName: 'Titre', flex: 2 },
    { field: 'author', headerName: 'Auteur', flex: 1, valueGetter: (v: string) => v ?? '—' },
    {
      field: 'price',
      headerName: 'Prix (XAF)',
      width: 120,
      renderCell: ({ value }) => (
        <strong>{Number(value).toLocaleString('fr-CM')} XAF</strong>
      ),
    },
    {
      field: 'stock',
      headerName: 'Stock',
      width: 80,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={value === 0 ? 'error' : value < 5 ? 'warning' : 'default'}
        />
      ),
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 140,
      renderCell: ({ value }) => (
        <Chip
          label={PRODUCT_STATUS_LABELS[value as ProductStatus] ?? value}
          size="small"
          color={STATUS_COLOR[value as ProductStatus]}
        />
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      width: 80,
      getActions: ({ row }) => [
        <GridActionsCellItem
          key="edit"
          icon={<Pencil size={16} />}
          label="Modifier"
          onClick={() => onEdit(row as Product)}
        />,
        <GridActionsCellItem
          key="del"
          icon={<Trash2 size={16} />}
          label="Supprimer"
          showInMenu
          onClick={() =>
            confirm({
              title: 'Supprimer ce produit ?',
              message: 'Le produit sera marqué comme discontinué.',
              danger: true,
              confirmLabel: 'Supprimer',
              onConfirm: () => deleteProduct.mutate(row.id as string),
            })
          }
        />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search && !type && !status) {
    return (
      <EmptyState
        title="Aucun produit"
        description="Ajoutez des livres, cantiques ou ressources à la boutique."
        action={
          <PermissionGuard require="SHOP_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>
              Ajouter un produit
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
        searchPlaceholder="Titre, auteur..."
        filters={
          <Box display="flex" gap={1}>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>Catégorie</InputLabel>
              <Select value={type} label="Catégorie" onChange={(e) => setType(e.target.value)}>
                <MenuItem value="">Toutes</MenuItem>
                {Object.entries(PRODUCT_TYPE_LABELS).map(([v, l]) => (
                  <MenuItem key={v} value={v}>{l}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Statut</InputLabel>
              <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="">Tous</MenuItem>
                {Object.entries(PRODUCT_STATUS_LABELS).map(([v, l]) => (
                  <MenuItem key={v} value={v}>{l}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        }
        actions={
          <PermissionGuard require="SHOP_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>
              Ajouter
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
