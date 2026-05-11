import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import { CreateDonationDto, Donation } from '@/types/donation.types';

export function useCreateDonation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateDonationDto) =>
      api.post<ApiResponse<Donation>>(E.donations.list, dto).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['donations'] });
    },
  });
}
