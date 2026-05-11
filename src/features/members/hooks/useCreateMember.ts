import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { CreateMemberDto } from '@/types/member.types';
import E from '@/lib/api/endpoints';

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateMemberDto) => api.post(E.members.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['members'] }); enqueueSnackbar('Membre créé', { variant: 'success' }); },
  });
}
