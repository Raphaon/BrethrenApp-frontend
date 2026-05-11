import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface UpdateDistrictDto { name?: string; code?: string; description?: string; status?: string; latitude?: number; longitude?: number }

export function useUpdateDistrict(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateDistrictDto) => api.patch(E.districts.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['districts'] }); enqueueSnackbar('District mis à jour', { variant: 'success' }); },
  });
}
