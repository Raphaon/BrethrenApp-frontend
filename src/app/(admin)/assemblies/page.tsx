'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { AssembliesTable } from '@/features/assemblies/components/AssembliesTable';
import { AssemblyForm } from '@/features/assemblies/components/AssemblyForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Assembly } from '@/types/geography.types';

export default function AssembliesPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Assembly | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (a: Assembly) => { setSelected(a); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Assemblées"
        subtitle="Gestion des assemblées locales"
        actions={
          <PermissionGuard require="GEOGRAPHY_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouvelle assemblée
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des assemblées" noPadding>
        <AssembliesTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier l\'assemblée' : 'Créer une assemblée'}>
        <AssemblyForm assembly={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
