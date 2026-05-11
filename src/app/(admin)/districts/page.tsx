'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { DistrictsTable } from '@/features/districts/components/DistrictsTable';
import { DistrictForm } from '@/features/districts/components/DistrictForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { District } from '@/types/geography.types';

export default function DistrictsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<District | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (d: District) => { setSelected(d); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Districts"
        subtitle="Gestion des districts de la Mission"
        actions={
          <PermissionGuard require="GEOGRAPHY_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau district
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des districts" noPadding>
        <DistrictsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le district' : 'Créer un district'}>
        <DistrictForm key={selected?.id ?? 'new'} district={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
