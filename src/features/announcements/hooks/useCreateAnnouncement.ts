import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { AnnouncementLevel } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface CreateAnnouncementDto { title: string; content: string; level: AnnouncementLevel; regionId?: string | null; districtId?: string | null; assemblyId?: string | null; ministryId?: string; expiresAt?: string | null; scheduledAt?: string | null; attachments?: string[] }

export function useCreateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAnnouncementDto) => api.post(E.announcements.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['announcements'] }); enqueueSnackbar('Annonce créée', { variant: 'success' }); },
  });
}
