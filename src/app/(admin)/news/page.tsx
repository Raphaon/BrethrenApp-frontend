'use client';

import { useState } from 'react';
import { Alert, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { NewsForm } from '@/features/news/components/NewsForm';
import { NewsTable } from '@/features/news/components/NewsTable';
import { NewsPost } from '@/types/publication.types';

export default function NewsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<NewsPost | undefined>();

  const handleCreate = () => {
    setSelected(undefined);
    setOpen(true);
  };

  const handleEdit = (post: NewsPost) => {
    setSelected(post);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelected(undefined);
  };

  return (
    <>
      <PageHeader
        title="Actualités"
        subtitle="Moments forts, messages et nouvelles visibles dans l'application mobile"
        actions={
          <PermissionGuard require="news:write">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouvelle actualité
            </Button>
          </PermissionGuard>
        }
      />
      <PermissionGuard
        require="news:read"
        fallback={
          <SectionCard title="Accès limité">
            <Alert severity="warning">
              Votre compte n&apos;a pas encore la permission de consulter les actualités.
            </Alert>
          </SectionCard>
        }
      >
        <SectionCard title="Fil d'actualités" noPadding>
          <NewsTable onCreate={handleCreate} onEdit={handleEdit} />
        </SectionCard>
        <FormDrawer open={open} onClose={handleClose} title={selected ? "Modifier l'actualité" : 'Créer une actualité'}>
          <NewsForm key={selected?.id ?? 'new'} post={selected} onSuccess={handleClose} onCancel={handleClose} />
        </FormDrawer>
      </PermissionGuard>
    </>
  );
}
