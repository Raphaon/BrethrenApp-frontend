'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, FormHelperText } from '@mui/material';

interface Option { value: string; label: string }

interface Props {
  name: string;
  label: string;
  options: Option[];
  row?: boolean;
  disabled?: boolean;
}

export function RHFRadioGroup({ name, label, options, row, disabled }: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} disabled={disabled}>
          <FormLabel>{label}</FormLabel>
          <RadioGroup {...field} row={row}>
            {options.map((o) => (
              <FormControlLabel key={o.value} value={o.value} control={<Radio size="small" />} label={o.label} />
            ))}
          </RadioGroup>
          {fieldState.error && <FormHelperText>{fieldState.error.message}</FormHelperText>}
        </FormControl>
      )}
    />
  );
}
