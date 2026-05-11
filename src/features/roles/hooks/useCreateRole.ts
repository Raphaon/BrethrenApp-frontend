import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

interface CreateRoleDto { name: string; displayName: string; description?: string; level: number }

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateRoleDto) => api.post(E.roles.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['roles'] }); enqueueSnackbar('Rôle créé', { variant: 'success' }); },
  });
}
