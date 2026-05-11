'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Autocomplete, TextField, CircularProgress } from '@mui/material';

interface Option { value: string; label: string }

interface Props {
  name: string;
  label: string;
  options: Option[];
  loading?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  helperText?: string;
  onInputChange?: (value: string) => void;
}

export function RHFAutocomplete({ name, label, options, loading, multiple, disabled, helperText, onInputChange }: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const selectedValue = multiple
          ? options.filter((o) => (field.value as string[] ?? []).includes(o.value))
          : options.find((o) => o.value === field.value) ?? null;

        return (
          <Autocomplete
            multiple={multiple}
            options={options}
            getOptionLabel={(o) => (typeof o === 'string' ? o : o.label)}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedValue}
            disabled={disabled}
            loading={loading}
            onChange={(_, newValue) => {
              if (multiple) {
                field.onChange((newValue as Option[]).map((o) => o.value));
              } else {
                field.onChange((newValue as Option | null)?.value ?? null);
              }
            }}
            onInputChange={(_, v) => onInputChange?.(v)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={label}
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? helperText}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading && <CircularProgress color="inherit" size={16} />}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
        );
      }}
    />
  );
}
