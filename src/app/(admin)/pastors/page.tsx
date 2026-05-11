'use client';

import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { Plus, BarChart2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PastorsTable } from '@/features/pastors/components/PastorsTable';
import { PastorForm } from '@/features/pastors/components/PastorForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pastor } from '@/types/pastor.types';
import Link from 'next/link';

export default function PastorsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Pastor | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (p: Pastor) => { setSelected(p); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Pasteurs"
        subtitle="Gestion des pasteurs de la Mission"
        actions={
          <Box display="flex" gap={1}>
            <Button variant="outlined" startIcon={<BarChart2 size={16} />} component={Link} href="/pastors/report">
              Rapport
            </Button>
            <PermissionGuard require="PASTORS_WRITE">
              <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
                Nouveau pasteur
              </Button>
            </PermissionGuard>
          </Box>
        }
      />
      <SectionCard title="Liste des pasteurs" noPadding>
        <PastorsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le pasteur' : 'Enregistrer un pasteur'}>
        <PastorForm key={selected?.id ?? 'new'} pastor={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
