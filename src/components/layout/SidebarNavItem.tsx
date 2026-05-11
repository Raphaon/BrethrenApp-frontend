'use client';

import { ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface Props {
  item: NavItem;
  collapsed: boolean;
}

export function SidebarNavItem({ item, collapsed }: Props) {
  const pathname = usePathname() ?? '';
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
  const Icon = item.icon;

  const button = (
    <ListItemButton
      component={Link}
      href={item.href}
      selected={isActive}
      sx={{ borderRadius: 2, mb: 0.25, minHeight: 40, px: collapsed ? 1.5 : 1.5 }}
    >
      <ListItemIcon sx={{ minWidth: collapsed ? 'unset' : 36, color: isActive ? 'primary.main' : 'text.secondary' }}>
        <Icon size={18} />
      </ListItemIcon>
      {!collapsed && (
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{ variant: 'body2', fontWeight: isActive ? 600 : 400 }}
        />
      )}
    </ListItemButton>
  );

  return (
    <ListItem disablePadding sx={{ display: 'block' }}>
      <Tooltip title={item.label} placement={collapsed ? 'right' : 'top'} arrow enterDelay={500}>
        {button}
      </Tooltip>
    </ListItem>
  );
}
