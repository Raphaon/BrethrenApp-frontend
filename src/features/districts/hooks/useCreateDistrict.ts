import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface CreateDistrictDto { name: string; regionId: string; code?: string; description?: string; latitude?: number; longitude?: number }

export function useCreateDistrict() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateDistrictDto) => api.post(E.districts.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['districts'] }); enqueueSnackbar('District créé', { variant: 'success' }); },
  });
}
