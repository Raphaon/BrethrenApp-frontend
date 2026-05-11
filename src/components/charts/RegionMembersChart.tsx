'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { RegionStats } from '@/types/statistics.types';

interface Props {
  data: RegionStats[];
}

export function RegionMembersChart({ data }: Props) {
  const top5 = [...data].sort((a, b) => b.memberCount - a.memberCount).slice(0, 5);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={top5} layout="vertical" margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="regionName" tick={{ fontSize: 11 }} width={90} />
        <Tooltip formatter={(v) => [v.toLocaleString('fr-FR'), 'Membres']} />
        <Bar dataKey="memberCount" fill="#3F51B5" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
