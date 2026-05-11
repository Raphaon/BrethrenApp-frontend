'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { ProductsTable } from '@/features/shop/components/ProductsTable';
import { ProductForm } from '@/features/shop/components/ProductForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Product } from '@/types/shop.types';

export default function ShopProductsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Product | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (p: Product) => { setSelected(p); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Boutique — Catalogue"
        subtitle="Gérez les livres, cantiques et ressources à vendre aux membres"
        actions={
          <PermissionGuard require="SHOP_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau produit
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Catalogue de produits" noPadding>
        <ProductsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer
        open={open}
        onClose={handleClose}
        title={selected ? 'Modifier le produit' : 'Nouveau produit'}
      >
        <ProductForm
          key={selected?.id ?? 'new'}
          product={selected}
          onSuccess={handleClose}
          onCancel={handleClose}
        />
      </FormDrawer>
    </>
  );
}
