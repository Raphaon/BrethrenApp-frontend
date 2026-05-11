'use client';

import { Box, CircularProgress, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useMembersByDistrict } from '../hooks/useMembersByDistrict';
import { ErrorState } from '@/components/ui/ErrorState';

export function StatsByDistrictTab() {
  const { data, isLoading, isError, refetch } = useMembersByDistrict();

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  const chartData = (data?.data ?? []).slice(0, 20);

  return (
    <Box>
      <Typography variant="subtitle2" mb={2}>Membres par district (Top 20)</Typography>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 120, right: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="district" type="category" width={120} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v) => [v, 'Membres']} />
          <Bar dataKey="count" fill="#3F51B5" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
