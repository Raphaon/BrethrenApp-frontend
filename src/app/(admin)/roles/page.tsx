'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { RolesTable } from '@/features/roles/components/RolesTable';
import { RoleForm } from '@/features/roles/components/RoleForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Role } from '@/types/auth.types';

export default function RolesPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Role | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (r: Role) => { setSelected(r); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Rôles"
        subtitle="Gestion des rôles et permissions"
        actions={
          <PermissionGuard require="ROLES_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau rôle
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des rôles" noPadding>
        <RolesTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le rôle' : 'Créer un rôle'}>
        <RoleForm key={selected?.id ?? 'new'} role={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
