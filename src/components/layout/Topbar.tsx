'use client';

import { AppBar, Toolbar, Box, IconButton, Tooltip, useMediaQuery, useTheme } from '@mui/material';
import { Menu } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { BreadcrumbsNav } from './BreadcrumbsNav';
import { NotificationBell } from '../ui/NotificationBell';
import { ProfileMenu } from '../ui/ProfileMenu';
import { MutatingProgressBar, MutatingChip } from '../ui/GlobalMutatingBar';

interface Props {
  height: number;
}

export function Topbar({ height }: Props) {
  const { toggleSidebar, toggleMobileSidebar } = useUiStore();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        zIndex: (theme) => theme.zIndex.drawer - 1,
        height,
      }}
    >
      {/* Barre fine en haut de l'AppBar */}
      <MutatingProgressBar />

      <Toolbar sx={{ height, minHeight: `${height}px !important`, gap: 2 }}>
        <Tooltip title="Menu">
          <IconButton
            size="small"
            onClick={isMobile ? toggleMobileSidebar : toggleSidebar}
          >
            <Menu size={20} />
          </IconButton>
        </Tooltip>

        <BreadcrumbsNav />

        <Box sx={{ flexGrow: 1 }} />

        {/* Indicateur textuel dans la barre */}
        <MutatingChip />
        <NotificationBell />
        <ProfileMenu />
      </Toolbar>
    </AppBar>
  );
}
