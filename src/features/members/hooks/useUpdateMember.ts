import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { UpdateMemberDto } from '@/types/member.types';
import E from '@/lib/api/endpoints';

export function useUpdateMember(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateMemberDto) => api.patch(E.members.detail(id), dto).then((r) => r.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.members.detail(id) });
      void qc.invalidateQueries({ queryKey: ['members'] });
      enqueueSnackbar('Membre mis à jour', { variant: 'success' });
    },
  });
}
