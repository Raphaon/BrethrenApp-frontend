import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { CircularLevel } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface CreateCircularDto { title: string; content: string; level: CircularLevel; regionId?: string; districtId?: string }

export function useCreateCircular() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCircularDto) => api.post(E.circulars.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['circulars'] }); enqueueSnackbar('Circulaire créée', { variant: 'success' }); },
  });
}
