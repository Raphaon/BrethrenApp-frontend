import { Box, Typography } from '@mui/material';
import { InboxIcon } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({
  title = 'Aucun résultat',
  description = 'Il n\'y a rien à afficher pour le moment.',
  action,
  icon,
}: EmptyStateProps) {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      py={8}
      gap={2}
      textAlign="center"
    >
      <Box sx={{ color: 'text.disabled' }}>{icon ?? <InboxIcon size={48} />}</Box>
      <Box>
        <Typography variant="h6" fontWeight={600} color="text.secondary">
          {title}
        </Typography>
        <Typography variant="body2" color="text.disabled" mt={0.5}>
          {description}
        </Typography>
      </Box>
      {action}
    </Box>
  );
}
