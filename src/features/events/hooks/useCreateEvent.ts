import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { CreateEventDto } from '@/types/publication.types';
import E from '@/lib/api/endpoints';

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateEventDto) => api.post(E.events.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['events'] }); enqueueSnackbar('Événement créé', { variant: 'success' }); },
  });
}
