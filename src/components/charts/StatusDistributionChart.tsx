'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Box, Typography } from '@mui/material';

interface DataPoint { status: string; count: number }
interface Props { data: DataPoint[]; title?: string }

const COLORS: Record<string, string> = {
  ACTIVE: '#2E7D32', INACTIVE: '#9e9e9e', TRANSFERRED: '#0277BD',
  DECEASED: '#424242', EXCLUDED: '#C62828', PENDING: '#E65100',
};

export function StatusDistributionChart({ data, title }: Props) {
  return (
    <Box>
      {title && <Typography variant="subtitle2" mb={1}>{title}</Typography>}
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="status" type="category" width={100} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(value) => [value, 'Membres']}
            labelFormatter={(label) => `Statut : ${label}`}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={COLORS[entry.status] ?? '#3F51B5'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
