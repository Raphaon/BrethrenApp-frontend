'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { AnnouncementsTable } from '@/features/announcements/components/AnnouncementsTable';
import { AnnouncementForm } from '@/features/announcements/components/AnnouncementForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Announcement } from '@/types/publication.types';

export default function AnnouncementsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Announcement | undefined>();

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (a: Announcement) => { setSelected(a); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  return (
    <>
      <PageHeader
        title="Annonces"
        subtitle="Gestion des annonces de la Mission"
        actions={
          <PermissionGuard require="ANNOUNCEMENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouvelle annonce
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="Liste des annonces" noPadding>
        <AnnouncementsTable onCreate={handleCreate} onEdit={handleEdit} />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier l\'annonce' : 'Créer une annonce'}>
        <AnnouncementForm key={selected?.id ?? 'new'} announcement={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
