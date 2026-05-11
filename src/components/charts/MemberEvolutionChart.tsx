'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { MemberEvolutionPoint } from '@/types/statistics.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  data: MemberEvolutionPoint[];
}

export function MemberEvolutionChart({ data }: Props) {
  const formatted = data.map((d) => ({
    ...d,
    label: format(new Date(d.month + '-01'), 'MMM yyyy', { locale: fr }),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          formatter={(value, name) => {
            const labels: Record<string, string> = { total: 'Total', male: 'Hommes', female: 'Femmes' };
            return [value, labels[name as string] ?? name];
          }}
        />
        <Legend formatter={(v: string) => ({ total: 'Total', male: 'Hommes', female: 'Femmes' }[v] ?? v)} />
        <Line type="monotone" dataKey="total" stroke="#3F51B5" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="male" stroke="#0277BD" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="female" stroke="#C62828" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
