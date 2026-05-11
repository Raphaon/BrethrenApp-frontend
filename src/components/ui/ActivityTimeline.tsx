import { Box, Typography } from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TimelineItem {
  id: string;
  label: string;
  description?: string;
  date: string;
  icon?: React.ReactNode;
}

interface ActivityTimelineProps {
  items: TimelineItem[];
}

export function ActivityTimeline({ items }: ActivityTimelineProps) {
  return (
    <Box sx={{ position: 'relative', pl: 3 }}>
      <Box sx={{ position: 'absolute', left: 11, top: 0, bottom: 0, width: 2, bgcolor: 'divider' }} />
      {items.map((item, i) => (
        <Box key={item.id} sx={{ position: 'relative', mb: i < items.length - 1 ? 3 : 0 }}>
          <Box
            sx={{
              position: 'absolute',
              left: -23,
              top: 2,
              width: 10,
              height: 10,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              border: '2px solid white',
              boxShadow: 1,
            }}
          />
          <Typography variant="body2" fontWeight={600}>{item.label}</Typography>
          {item.description && (
            <Typography variant="caption" color="text.secondary" display="block">{item.description}</Typography>
          )}
          <Typography variant="caption" color="text.disabled">
            {format(new Date(item.date), 'dd/MM/yyyy HH:mm', { locale: fr })}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
