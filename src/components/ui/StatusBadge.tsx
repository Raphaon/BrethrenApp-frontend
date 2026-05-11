import { Chip } from '@mui/material';
import type { ChipProps } from '@mui/material';

const STATUS_CONFIG: Record<string, { label: string; color: ChipProps['color'] }> = {
  ACTIVE: { label: 'Actif', color: 'success' },
  INACTIVE: { label: 'Inactif', color: 'default' },
  PENDING: { label: 'En attente', color: 'warning' },
  SUSPENDED: { label: 'Suspendu', color: 'error' },
  TRANSFERRED: { label: 'Transféré', color: 'info' },
  DECEASED: { label: 'Décédé', color: 'default' },
  EXCLUDED: { label: 'Exclu', color: 'error' },
  DRAFT: { label: 'Brouillon', color: 'default' },
  PUBLISHED: { label: 'Publié', color: 'success' },
  ARCHIVED: { label: 'Archivé', color: 'default' },
  CANCELLED: { label: 'Annulé', color: 'error' },
  COMPLETED: { label: 'Terminé', color: 'info' },
  APPROVED: { label: 'Approuvé', color: 'success' },
  REJECTED: { label: 'Rejeté', color: 'error' },
  CLOSED: { label: 'Clôturé', color: 'default' },
  OPEN: { label: 'Ouvert', color: 'info' },
};

interface Props {
  status: string;
  size?: ChipProps['size'];
}

export function StatusBadge({ status, size = 'small' }: Props) {
  const config = STATUS_CONFIG[status] ?? { label: status, color: 'default' as const };
  return <Chip label={config.label} color={config.color} size={size} />;
}
