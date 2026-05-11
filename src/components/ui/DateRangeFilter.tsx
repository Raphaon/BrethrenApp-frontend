'use client';

import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import { fr } from 'date-fns/locale';
import { startOfMonth, startOfYear, subDays, subMonths } from 'date-fns';
import { X } from 'lucide-react';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

interface QuickPeriod {
  label: string;
  from: Date;
  to: Date;
}

function getQuickPeriods(): QuickPeriod[] {
  const today = new Date();
  return [
    { label: '7 jours', from: subDays(today, 6), to: today },
    { label: '30 jours', from: subDays(today, 29), to: today },
    { label: '3 mois', from: subMonths(today, 3), to: today },
    { label: '6 mois', from: subMonths(today, 6), to: today },
    { label: 'Ce mois', from: startOfMonth(today), to: today },
    { label: 'Cette année', from: startOfYear(today), to: today },
  ];
}

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export function DateRangeFilter({ value, onChange }: Props) {
  const hasFilter = value.from !== null || value.to !== null;

  const applyQuick = (period: QuickPeriod) => {
    onChange({ from: period.from, to: period.to });
  };

  const clear = () => onChange({ from: null, to: null });

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Box>
        {/* Quick period chips */}
        <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ mb: 1.5 }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ alignSelf: 'center', mr: 0.5, fontWeight: 600 }}
          >
            Période :
          </Typography>
          {getQuickPeriods().map((p) => (
            <Chip
              key={p.label}
              label={p.label}
              size="small"
              variant="outlined"
              clickable
              onClick={() => applyQuick(p)}
              sx={{ fontSize: '0.72rem' }}
            />
          ))}
        </Stack>

        {/* Date pickers */}
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <DatePicker
            label="Du"
            value={value.from}
            onChange={(d) => onChange({ ...value, from: d })}
            maxDate={value.to ?? undefined}
            slotProps={{
              textField: {
                size: 'small',
                sx: { width: 150 },
                InputProps: { sx: { fontSize: '0.85rem' } },
              },
            }}
          />
          <DatePicker
            label="Au"
            value={value.to}
            onChange={(d) => onChange({ ...value, to: d })}
            minDate={value.from ?? undefined}
            slotProps={{
              textField: {
                size: 'small',
                sx: { width: 150 },
                InputProps: { sx: { fontSize: '0.85rem' } },
              },
            }}
          />
          {hasFilter && (
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<X size={14} />}
              onClick={clear}
              sx={{ color: 'text.secondary', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
            >
              Effacer
            </Button>
          )}
        </Stack>
      </Box>
    </LocalizationProvider>
  );
}
