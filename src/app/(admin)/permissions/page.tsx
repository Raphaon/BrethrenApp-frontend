'use client';

import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { PermissionsTable } from '@/features/permissions/components/PermissionsTable';

export default function PermissionsPage() {
  return (
    <>
      <PageHeader title="Permissions" subtitle="Liste des permissions disponibles dans le système" />
      <SectionCard title="Permissions" noPadding>
        <PermissionsTable />
      </SectionCard>
    </>
  );
}
