import { Box, Typography } from '@mui/material';

interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <Box display="flex" alignItems={{ sm: 'center' }} justifyContent="space-between" flexWrap="wrap" gap={2} mb={3}>
      <Box>
        <Typography variant="h5" fontWeight={700}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" mt={0.25}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box display="flex" gap={1} flexWrap="wrap">{actions}</Box>}
    </Box>
  );
}
