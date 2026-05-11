'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Box, Select, MenuItem, FormControl, InputLabel, Skeleton } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { GeoData } from '@/types/statistics.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';

const GeoMap = dynamic(() => import('@/components/map/GeoMap'), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" height={600} />,
});

type FilterType = 'all' | 'assembly' | 'preachingPoint' | 'district';

export default function MapPage() {
  const [filter, setFilter] = useState<FilterType>('all');

  const { data } = useQuery({
    queryKey: queryKeys.statistics.geolocalized({ type: filter }),
    queryFn: () =>
      api.get<ApiResponse<GeoData>>(E.statistics.geolocalized, { params: { type: filter === 'all' ? undefined : filter } })
        .then((r) => r.data.data),
  });

  return (
    <>
      <PageHeader title="Cartographie" subtitle="Localisation des assemblées et points de prêche"
        actions={
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Type</InputLabel>
            <Select value={filter} label="Type" onChange={(e) => setFilter(e.target.value as FilterType)}>
              <MenuItem value="all">Tout</MenuItem>
              <MenuItem value="assembly">Assemblées</MenuItem>
              <MenuItem value="preachingPoint">Points de prêche</MenuItem>
              <MenuItem value="district">Districts</MenuItem>
            </Select>
          </FormControl>
        }
      />
      <Box sx={{ height: 600, borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
        {data ? <GeoMap data={data} filter={filter} /> : <Skeleton variant="rectangular" height={600} />}
      </Box>
    </>
  );
}
