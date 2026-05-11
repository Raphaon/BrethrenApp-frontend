'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  male: number;
  female: number;
}

export function GenderPieChart({ male, female }: Props) {
  const data = [
    { name: 'Hommes', value: male },
    { name: 'Femmes', value: female },
  ];
  const COLORS = ['#0277BD', '#C62828'];

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip formatter={(v) => v.toLocaleString('fr-FR')} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
