import {
  Drawer, Box, Typography, IconButton, Divider, CircularProgress,
} from '@mui/material';
import { X } from 'lucide-react';

interface FormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  children: React.ReactNode;
}

export function FormDrawer({ open, onClose, title, subtitle, isLoading, children }: FormDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={isLoading ? undefined : onClose}
      PaperProps={{ sx: { width: { xs: '100vw', sm: 480 } } }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" fontWeight={700}>{title}</Typography>
            {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
          </Box>
          <IconButton size="small" onClick={onClose} disabled={isLoading} sx={{ mt: -0.5 }}>
            <X size={18} />
          </IconButton>
        </Box>
        <Divider />

        {/* Content */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 3, py: 2 }}>
          {isLoading ? (
            <Box display="flex" justifyContent="center" py={8}>
              <CircularProgress />
            </Box>
          ) : (
            children
          )}
        </Box>
      </Box>
    </Drawer>
  );
}
