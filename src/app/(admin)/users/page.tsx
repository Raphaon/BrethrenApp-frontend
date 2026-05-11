'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { UsersTable } from '@/features/users/components/UsersTable';
import { UserForm } from '@/features/users/components/UserForm';
import { User } from '@/types/user.types';

export default function UsersPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState<User | undefined>();

  const handleCreate = () => { setSelected(undefined); setDrawerOpen(true); };
  const handleEdit = (u: User) => { setSelected(u); setDrawerOpen(true); };
  const handleClose = () => setDrawerOpen(false);

  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Gestion des comptes utilisateurs" />
      <SectionCard title="Liste des utilisateurs" noPadding>
        <UsersTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={drawerOpen} onClose={handleClose} title={selected ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}>
        <UserForm key={selected?.id ?? 'new'} user={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
