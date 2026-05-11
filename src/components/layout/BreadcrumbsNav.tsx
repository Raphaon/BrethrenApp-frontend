'use client';

import { Breadcrumbs, Typography, Link as MuiLink } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Accueil',
  users: 'Utilisateurs',
  roles: 'Rôles',
  permissions: 'Permissions',
  regions: 'Régions',
  districts: 'Districts',
  assemblies: 'Assemblées',
  'preaching-points': 'Lieux de culte',
  members: 'Membres',
  pastors: 'Pasteurs',
  assignments: 'Affectations',
  ministries: 'Ministères',
  transfers: 'Transferts',
  announcements: 'Annonces',
  circulars: 'Circulaires',
  events: 'Événements',
  notifications: 'Notifications',
  'audit-logs': "Journal d'activité",
  'error-logs': 'Erreurs système',
  'user-reports': 'Signalements utilisateurs',
  statistics: 'Rapports',
  map: 'Cartographie',
  conversations: 'Messagerie',
  profile: 'Mon profil',
};

export function BreadcrumbsNav() {
  const pathname = usePathname() ?? '';
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((seg, i) => {
    const href = '/' + segments.slice(0, i + 1).join('/');
    const label = SEGMENT_LABELS[seg] ?? (seg.length === 36 ? 'Détail' : seg);
    const isLast = i === segments.length - 1;
    return { href, label, isLast };
  });

  return (
    <Breadcrumbs
      separator={<ChevronRight size={14} />}
      sx={{ display: { xs: 'none', sm: 'flex' }, '& .MuiBreadcrumbs-separator': { mx: 0.5 } }}
    >
      {crumbs.map(({ href, label, isLast }) =>
        isLast ? (
          <Typography key={href} variant="body2" fontWeight={600} color="text.primary">
            {label}
          </Typography>
        ) : (
          <MuiLink key={href} component={Link} href={href} variant="body2" color="text.secondary" underline="hover">
            {label}
          </MuiLink>
        )
      )}
    </Breadcrumbs>
  );
}
