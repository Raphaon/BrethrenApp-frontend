'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Box, CircularProgress, Typography, Chip } from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { Assignment } from '@/types/assignment.types';
import { ApiResponse } from '@/types/api.types';

export default function AssignmentDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['assignments', 'detail', id],
    queryFn: () => api.get<ApiResponse<Assignment>>(E.assignments.detail(id)).then((response) => response.data),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !data?.data) {
    return <ErrorState onRetry={refetch} />;
  }

  const assignment = data.data;

  return (
    <>
      <PageHeader
        title={`Affectation - ${assignment.pastor?.member?.firstName} ${assignment.pastor?.member?.lastName}`}
        subtitle={`${assignment.entityType} · ${assignment.assembly?.name ?? assignment.district?.name ?? assignment.region?.name ?? '?'}`}
        actions={<StatusBadge status={assignment.status} />}
      />
      <SectionCard title="Details">
        <Box display="flex" flexDirection="column" gap={1.5}>
          <Box display="flex" gap={2}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
              Pasteur
            </Typography>
            <Typography variant="body2">
              {assignment.pastor?.member?.firstName} {assignment.pastor?.member?.lastName}
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
              Type d&apos;entite
            </Typography>
            <Chip label={assignment.entityType} size="small" />
          </Box>
          <Box display="flex" gap={2}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
              Role
            </Typography>
            <Typography variant="body2">{assignment.role ?? '—'}</Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
              Debut
            </Typography>
            <Typography variant="body2">
              {format(new Date(assignment.startDate), 'dd MMMM yyyy', { locale: fr })}
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
              Fin
            </Typography>
            <Typography variant="body2">
              {assignment.endDate ? format(new Date(assignment.endDate), 'dd MMMM yyyy', { locale: fr }) : '—'}
            </Typography>
          </Box>
          {assignment.notes && (
            <Box display="flex" gap={2}>
              <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
                Notes
              </Typography>
              <Typography variant="body2">{assignment.notes}</Typography>
            </Box>
          )}
        </Box>
      </SectionCard>
    </>
  );
}
