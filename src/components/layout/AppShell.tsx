'use client';

import { Box, useMediaQuery, useTheme } from '@mui/material';
import { AdminSidebar } from './AdminSidebar';
import { Topbar } from './Topbar';
import { useUiStore } from '@/store/uiStore';

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED = 64;
const TOPBAR_HEIGHT = 64;

export function AppShell({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const { sidebarCollapsed, mobileSidebarOpen, closeMobileSidebar } = useUiStore();

  const collapsed = isMobile ? false : isTablet ? true : sidebarCollapsed;
  const sidebarW = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box data-shell="sidebar" className="no-print">
        <AdminSidebar
          collapsed={collapsed}
          isMobile={isMobile}
          mobileOpen={mobileSidebarOpen}
          onMobileClose={closeMobileSidebar}
        />
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: isMobile ? 0 : `${sidebarW}px`,
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        <Box data-shell="topbar" className="no-print">
          <Topbar height={TOPBAR_HEIGHT} />
        </Box>
        <Box
          className="app-content"
          sx={{
            flexGrow: 1,
            mt: `${TOPBAR_HEIGHT}px`,
            p: { xs: 2, sm: 3 },
            maxWidth: '100%',
            overflow: 'hidden',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
