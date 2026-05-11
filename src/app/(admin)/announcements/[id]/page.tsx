'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useAnnouncement } from '@/features/announcements/hooks/useAnnouncement';
import { AnnouncementForm } from '@/features/announcements/components/AnnouncementForm';
import { AnnouncementPreview } from '@/features/announcements/components/AnnouncementPreview';
import { usePublishAnnouncement } from '@/features/announcements/hooks/usePublishAnnouncement';
import { useArchiveAnnouncement } from '@/features/announcements/hooks/useArchiveAnnouncement';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Send, Archive } from 'lucide-react';

export default function AnnouncementDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useAnnouncement(id);
  const publish = usePublishAnnouncement();
  const archive = useArchiveAnnouncement();

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const announcement = data.data;

  return (
    <>
      <PageHeader
        title={announcement.title}
        subtitle="Annonce"
        actions={
          <Box display="flex" gap={1}>
            {announcement.status === 'DRAFT' && (
              <PermissionGuard require="ANNOUNCEMENTS_WRITE">
                <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
              </PermissionGuard>
            )}
            {announcement.status === 'DRAFT' && (
              <PermissionGuard require="ANNOUNCEMENTS_PUBLISH">
                <Button variant="contained" size="small" startIcon={<Send size={14} />} onClick={() => publish.mutate(id)}>Publier</Button>
              </PermissionGuard>
            )}
            {announcement.status === 'PUBLISHED' && (
              <PermissionGuard require="ANNOUNCEMENTS_PUBLISH">
                <Button variant="outlined" size="small" startIcon={<Archive size={14} />} color="warning" onClick={() => archive.mutate(id)}>Archiver</Button>
              </PermissionGuard>
            )}
          </Box>
        }
      />
      <SectionCard>
        <AnnouncementPreview announcement={announcement} />
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier l'annonce">
        <AnnouncementForm announcement={announcement} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
