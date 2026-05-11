'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { MembersTable } from '@/features/members/components/MembersTable';
import { MemberForm } from '@/features/members/components/MemberForm';
import { Member } from '@/types/member.types';

export default function MembersPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Member | undefined>();

  return (
    <>
      <PageHeader title="Membres" subtitle="Gestion des membres de la Mission" />
      <SectionCard title="Liste des membres" noPadding>
        <MembersTable
          onCreate={() => { setSelected(undefined); setOpen(true); }}
          onEdit={(m) => { setSelected(m); setOpen(true); }}
        />
      </SectionCard>
      <FormDrawer open={open} onClose={() => setOpen(false)} title={selected ? 'Modifier le membre' : 'Nouveau membre'}>
        <MemberForm key={selected?.id ?? 'new'} member={selected} onSuccess={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </FormDrawer>
    </>
  );
}
