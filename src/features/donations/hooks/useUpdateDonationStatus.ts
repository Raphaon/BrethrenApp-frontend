import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import { Donation, UpdateDonationStatusDto } from '@/types/donation.types';

export function useUpdateDonationStatus(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateDonationStatusDto) =>
      api.patch<ApiResponse<Donation>>(E.donations.updateStatus(id), dto).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['donations'] });
      qc.invalidateQueries({ queryKey: queryKeys.donations.detail(id) });
    },
  });
}
