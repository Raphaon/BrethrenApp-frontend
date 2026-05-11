'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Typography, Divider, Chip } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { useCircular } from '@/features/circulars/hooks/useCircular';
import { CircularForm } from '@/features/circulars/components/CircularForm';
import { usePublishCircular } from '@/features/circulars/hooks/usePublishCircular';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CopyableText } from '@/components/ui/CopyableText';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Send } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function CircularDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const [editOpen, setEditOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useCircular(id);
  const publish = usePublishCircular();

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const circular = data.data;

  return (
    <>
      <PageHeader
        title={circular.title}
        subtitle={<CopyableText text={circular.reference} variant="caption" />}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={circular.status} />
            {circular.status === 'DRAFT' && (
              <>
                <PermissionGuard require="CIRCULARS_WRITE">
                  <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
                </PermissionGuard>
                <PermissionGuard require="CIRCULARS_PUBLISH">
                  <Button variant="contained" size="small" startIcon={<Send size={14} />} onClick={() => publish.mutate(id)}>Publier</Button>
                </PermissionGuard>
              </>
            )}
          </Box>
        }
      />
      <SectionCard>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Chip label={circular.level} size="small" variant="outlined" />
          <Typography variant="caption" color="text.secondary">
            Par {circular.author?.firstName} {circular.author?.lastName} · {format(new Date(circular.createdAt), 'dd MMMM yyyy', { locale: fr })}
          </Typography>
        </Box>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="body1" whiteSpace="pre-wrap">{circular.content}</Typography>
      </SectionCard>
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier la circulaire">
        <CircularForm circular={circular} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
