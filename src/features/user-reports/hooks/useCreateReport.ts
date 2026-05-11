import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';

export interface CreateReportDto {
  appModule: string;
  appAction: string;
  pageUrl?: string | null;
  expectedBehavior: string;
  actualBehavior: string;
  additionalInfo?: string | null;
  screenshotUrl?: string | null;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export function useCreateReport() {
  return useMutation({
    mutationFn: (dto: CreateReportDto) =>
      api.post<ApiResponse<{ id: string }>>(E.userReports.create, dto).then((r) => r.data),
  });
}
