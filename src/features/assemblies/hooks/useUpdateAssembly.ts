import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface UpdateAssemblyDto { name?: string; code?: string; address?: string; phone?: string; email?: string; status?: string; latitude?: number; longitude?: number; foundedAt?: string }

export function useUpdateAssembly(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateAssemblyDto) => api.patch(E.assemblies.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['assemblies'] }); enqueueSnackbar('Assemblée mise à jour', { variant: 'success' }); },
  });
}
