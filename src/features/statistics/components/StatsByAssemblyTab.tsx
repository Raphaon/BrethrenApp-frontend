'use client';

import { Box, CircularProgress, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useMembersByAssembly } from '../hooks/useMembersByAssembly';
import { ErrorState } from '@/components/ui/ErrorState';

export function StatsByAssemblyTab() {
  const { data, isLoading, isError, refetch } = useMembersByAssembly();

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  const chartData = (data?.data ?? []).slice(0, 20);

  return (
    <Box>
      <Typography variant="subtitle2" mb={2}>Membres par assemblée (Top 20)</Typography>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 130, right: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="assembly" type="category" width={130} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v) => [v, 'Membres']} />
          <Bar dataKey="count" fill="#0277BD" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
