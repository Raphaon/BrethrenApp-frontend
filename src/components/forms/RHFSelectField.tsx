import { Controller, useFormContext } from 'react-hook-form';
import { FormControl, InputLabel, Select, MenuItem, FormHelperText, SelectProps } from '@mui/material';

interface Option {
  value: string | number;
  label: string;
}

type RHFSelectFieldProps = Omit<SelectProps, 'name'> & {
  name: string;
  label: string;
  options: Option[];
  helperText?: string;
};

export function RHFSelectField({ name, label, options, helperText, ...props }: RHFSelectFieldProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormControl fullWidth size="small" error={!!error}>
          <InputLabel>{label}</InputLabel>
          <Select {...field} label={label} value={field.value ?? ''} {...props}>
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
          {(error?.message ?? helperText) && (
            <FormHelperText>{error?.message ?? helperText}</FormHelperText>
          )}
        </FormControl>
      )}
    />
  );
}
