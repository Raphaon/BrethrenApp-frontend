import { Box, TextField, InputAdornment, Typography } from '@mui/material';
import { Search } from 'lucide-react';

interface DataTableToolbarProps {
  title?: string;
  searchValue: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  selectedCount?: number;
  bulkActions?: React.ReactNode;
}

export function DataTableToolbar({
  title,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  filters,
  actions,
  selectedCount,
  bulkActions,
}: DataTableToolbarProps) {
  return (
    <Box sx={{ p: 2, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
      {title && (
        <Typography variant="subtitle1" fontWeight={700} sx={{ mr: 1 }}>
          {title}
        </Typography>
      )}

      <TextField
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder}
        size="small"
        sx={{ minWidth: 220 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search size={16} />
            </InputAdornment>
          ),
        }}
      />

      {filters}

      <Box sx={{ flexGrow: 1 }} />

      {selectedCount && selectedCount > 0 ? (
        <>
          <Typography variant="body2" color="text.secondary">
            {selectedCount} sélectionné(s)
          </Typography>
          {bulkActions}
        </>
      ) : (
        actions
      )}
    </Box>
  );
}
