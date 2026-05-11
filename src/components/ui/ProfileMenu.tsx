'use client';

import { useState } from 'react';
import { Avatar, Box, Divider, IconButton, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import { LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { clearRefreshTokenCookie, revokeRefreshToken } from '@/lib/auth/tokenManager';

export function ProfileMenu() {
  const { user, accessToken, clearAuth } = useAuthStore();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const handleLogout = async () => {
    try {
      if (accessToken) {
        await revokeRefreshToken(accessToken);
      } else {
        await clearRefreshTokenCookie();
      }
    } catch {
      await clearRefreshTokenCookie().catch(() => undefined);
    }
    clearAuth();
    window.location.href = '/login';
  };

  return (
    <>
      <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)}>
        <Avatar
          src={user?.avatar ?? undefined}
          sx={{ width: 32, height: 32, fontSize: 13, bgcolor: 'secondary.main' }}
        >
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { mt: 1, minWidth: 200 } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2">{user?.firstName} {user?.lastName}</Typography>
          <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/profile" onClick={() => setAnchor(null)}>
          <ListItemIcon><User size={16} /></ListItemIcon>
          Mon profil
        </MenuItem>
        <MenuItem component={Link} href="/profile" onClick={() => setAnchor(null)}>
          <ListItemIcon><Settings size={16} /></ListItemIcon>
          Paramètres
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
          <ListItemIcon><LogOut size={16} color="inherit" /></ListItemIcon>
          Déconnexion
        </MenuItem>
      </Menu>
    </>
  );
}
