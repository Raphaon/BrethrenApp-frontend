'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import { fr } from 'date-fns/locale';
import { parseISO, isValid, format } from 'date-fns';

interface Props {
  name: string;
  label: string;
  disabled?: boolean;
  maxDate?: Date;
  minDate?: Date;
}

export function RHFDatePicker({ name, label, disabled, maxDate, minDate }: Props) {
  const { control } = useFormContext();

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => {
          const dateValue = field.value
            ? typeof field.value === 'string'
              ? parseISO(field.value)
              : field.value
            : null;

          return (
            <DatePicker
              label={label}
              value={isValid(dateValue) ? dateValue : null}
              onChange={(date) => {
                if (date && isValid(date)) {
                  field.onChange(format(date, 'yyyy-MM-dd'));
                } else {
                  field.onChange(null);
                }
              }}
              disabled={disabled}
              maxDate={maxDate}
              minDate={minDate}
              slotProps={{
                textField: {
                  error: !!fieldState.error,
                  helperText: fieldState.error?.message,
                  fullWidth: true,
                },
              }}
            />
          );
        }}
      />
    </LocalizationProvider>
  );
}
