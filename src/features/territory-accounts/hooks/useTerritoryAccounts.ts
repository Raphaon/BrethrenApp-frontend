import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse, ApiPaginatedResponse } from '@/types/api.types';

export interface TerritoryAccount {
  id: string;
  accountName: string;
  accountNumber?: string | null;
  bankName?: string | null;
  mobileMoneyNumber?: string | null;
  currency: string;
  balance: number;
  isActive: boolean;
  notes?: string | null;
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  region?: { id: string; name: string } | null;
  district?: { id: string; name: string } | null;
  assembly?: { id: string; name: string } | null;
  createdAt: string;
}

export interface CreateTerritoryAccountDto {
  accountName: string;
  accountNumber?: string;
  bankName?: string;
  mobileMoneyNumber?: string;
  currency?: string;
  regionId?: string | null;
  districtId?: string | null;
  assemblyId?: string | null;
  notes?: string;
}

export function useTerritoryAccounts(params?: { regionId?: string; districtId?: string; assemblyId?: string }) {
  return useQuery({
    queryKey: ['territory-accounts', params],
    queryFn: () =>
      api.get<ApiPaginatedResponse<TerritoryAccount>>(E.territoryAccounts.list, { params: { limit: 100, ...params } })
        .then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useCreateTerritoryAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTerritoryAccountDto) => api.post<ApiResponse<TerritoryAccount>>(E.territoryAccounts.list, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['territory-accounts'] }),
  });
}

export function useUpdateTerritoryAccount(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CreateTerritoryAccountDto & { isActive: boolean }>) =>
      api.patch<ApiResponse<TerritoryAccount>>(E.territoryAccounts.detail(id), data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['territory-accounts'] }),
  });
}

export function useAdjustBalance(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => api.post(E.territoryAccounts.adjust(id), { amount }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['territory-accounts'] }),
  });
}

export function useDeleteTerritoryAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.territoryAccounts.detail(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['territory-accounts'] }),
  });
}
