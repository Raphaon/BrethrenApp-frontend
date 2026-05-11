'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { MinistriesTable } from '@/features/ministries/components/MinistriesTable';
import { MinistryForm } from '@/features/ministries/components/MinistryForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Ministry } from '@/types/ministry.types';

export default function MinistriesPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Ministry | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (m: Ministry) => { setSelected(m); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Ministères"
        subtitle="Gestion des ministères de la Mission"
        actions={
          <PermissionGuard require="MINISTRIES_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau ministère
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des ministères" noPadding>
        <MinistriesTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le ministère' : 'Créer un ministère'}>
        <MinistryForm key={selected?.id ?? 'new'} ministry={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
