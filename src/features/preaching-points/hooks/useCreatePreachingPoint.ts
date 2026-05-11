import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface CreatePreachingPointDto { name: string; assemblyId: string; address?: string; phone?: string; leaderId?: string; latitude?: number; longitude?: number; foundedAt?: string }

export function useCreatePreachingPoint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePreachingPointDto) => api.post(E.preachingPoints.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['preachingPoints'] }); enqueueSnackbar('Point de prêche créé', { variant: 'success' }); },
  });
}
