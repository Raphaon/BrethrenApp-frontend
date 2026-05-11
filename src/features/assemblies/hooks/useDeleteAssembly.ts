import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteAssembly() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.assemblies.detail(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['assemblies'] }); enqueueSnackbar('Assemblée supprimée', { variant: 'success' }); },
  });
}
