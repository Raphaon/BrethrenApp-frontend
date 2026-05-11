'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PreachingPointsTable } from '@/features/preaching-points/components/PreachingPointsTable';
import { PreachingPointForm } from '@/features/preaching-points/components/PreachingPointForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { PreachingPoint } from '@/types/geography.types';

export default function PreachingPointsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<PreachingPoint | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (p: PreachingPoint) => { setSelected(p); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Points de prêche"
        subtitle="Gestion des points de prêche rattachés aux assemblées"
        actions={
          <PermissionGuard require="GEOGRAPHY_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau point de prêche
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des points de prêche" noPadding>
        <PreachingPointsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le point de prêche' : 'Créer un point de prêche'}>
        <PreachingPointForm key={selected?.id ?? 'new'} point={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
