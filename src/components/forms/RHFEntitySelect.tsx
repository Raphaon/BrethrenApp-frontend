'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Autocomplete, TextField, CircularProgress } from '@mui/material';

export interface SelectOption {
  id: string;
  name: string;
}

interface Props {
  name: string;
  label: string;
  options: SelectOption[];
  loading?: boolean;
  disabled?: boolean;
  helperText?: string;
  placeholder?: string;
  clearable?: boolean;
}

export function RHFEntitySelect({
  name,
  label,
  options,
  loading = false,
  disabled = false,
  helperText,
  placeholder,
  clearable = true,
}: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Autocomplete
          options={options}
          getOptionLabel={(opt) =>
            typeof opt === 'string'
              ? (options.find((o) => o.id === opt)?.name ?? opt)
              : opt.name
          }
          getOptionKey={(opt) => (typeof opt === 'string' ? opt : opt.id)}
          value={options.find((o) => o.id === field.value) ?? null}
          onChange={(_, newValue) => field.onChange(newValue?.id ?? null)}
          loading={loading}
          disabled={disabled || loading}
          disableClearable={!clearable}
          isOptionEqualToValue={(opt, val) => opt.id === val.id}
          noOptionsText="Aucun résultat"
          loadingText="Chargement…"
          renderInput={(params) => (
            <TextField
              {...params}
              label={label}
              placeholder={placeholder}
              error={!!fieldState.error}
              helperText={fieldState.error?.message ?? helperText}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loading ? <CircularProgress size={16} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
              fullWidth
            />
          )}
        />
      )}
    />
  );
}
