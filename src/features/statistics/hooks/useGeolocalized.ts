import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface GeoPoint { id: string; name: string; type: string; lat: number; lng: number; count: number }

export function useGeolocalized(filter?: object) {
  return useQuery({
    queryKey: queryKeys.statistics.geolocalized(filter),
    queryFn: () => api.get<ApiResponse<GeoPoint[]>>(E.statistics.geolocalized, { params: filter }).then((r) => r.data),
  });
}
