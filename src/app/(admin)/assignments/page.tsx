'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { AssignmentsTable } from '@/features/assignments/components/AssignmentsTable';
import { AssignmentForm } from '@/features/assignments/components/AssignmentForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';

export default function AssignmentsPage() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Affectations"
        subtitle="Affectations des pasteurs aux entités de la Mission"
        actions={
          <PermissionGuard require="ASSIGNMENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
              Nouvelle affectation
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des affectations" noPadding>
        <AssignmentsTable onCreate={() => setOpen(true)} />
      </SectionCard>
      <FormDrawer open={open} onClose={() => setOpen(false)} title="Créer une affectation">
        <AssignmentForm onSuccess={() => setOpen(false)} onCancel={() => setOpen(false)} />
      </FormDrawer>
    </>
  );
}
