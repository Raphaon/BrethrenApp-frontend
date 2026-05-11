'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { RegionsTable } from '@/features/regions/components/RegionsTable';
import { RegionForm } from '@/features/regions/components/RegionForm';
import { Region } from '@/types/geography.types';

export default function RegionsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Region | undefined>();

  return (
    <>
      <PageHeader title="Régions" subtitle="Gestion des régions géographiques" />
      <SectionCard title="Liste des régions" noPadding>
        <RegionsTable onCreate={() => { setSelected(undefined); setOpen(true); }} onEdit={(r) => { setSelected(r); setOpen(true); }} />
      </SectionCard>
      <FormDrawer open={open} onClose={() => setOpen(false)} title={selected ? 'Modifier la région' : 'Nouvelle région'}>
        <RegionForm key={selected?.id ?? 'new'} region={selected} onSuccess={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </FormDrawer>
    </>
  );
}
