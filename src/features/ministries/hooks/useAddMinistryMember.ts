import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { MinistryMemberRole } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface AddMinistryMemberDto { memberId: string; role: MinistryMemberRole; joinedAt?: string }

export function useAddMinistryMember(ministryId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: AddMinistryMemberDto) => api.post(E.ministries.members(ministryId), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['ministries'] }); enqueueSnackbar('Membre ajouté au ministère', { variant: 'success' }); },
  });
}
