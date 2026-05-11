'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { CircularsTable } from '@/features/circulars/components/CircularsTable';
import { CircularForm } from '@/features/circulars/components/CircularForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Circular } from '@/types/publication.types';

export default function CircularsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Circular | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (c: Circular) => { setSelected(c); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Circulaires"
        subtitle="Circulaires officielles de la Mission"
        actions={
          <PermissionGuard require="CIRCULARS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouvelle circulaire
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des circulaires" noPadding>
        <CircularsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier la circulaire' : 'Rédiger une circulaire'}>
        <CircularForm key={selected?.id ?? 'new'} circular={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
