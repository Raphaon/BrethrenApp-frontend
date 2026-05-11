import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface MinistrySettings {
  chatEnabled?: boolean;
  memberListVisible?: boolean;
  joinMode?: 'FREE' | 'APPROVAL' | 'INVITE_ONLY';
  isPrivate?: boolean;
}

export function useUpdateMinistrySettings(ministryId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: MinistrySettings) => api.patch(E.ministries.settings(ministryId), data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ministries', ministryId] }),
  });
}
