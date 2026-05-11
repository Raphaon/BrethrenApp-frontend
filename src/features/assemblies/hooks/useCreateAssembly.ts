import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface CreateAssemblyDto { name: string; districtId: string; code?: string; address?: string; phone?: string; email?: string; latitude?: number; longitude?: number; foundedAt?: string }

export function useCreateAssembly() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAssemblyDto) => api.post(E.assemblies.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['assemblies'] }); enqueueSnackbar('Assemblée créée', { variant: 'success' }); },
  });
}
