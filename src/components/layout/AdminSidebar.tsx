'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Box, Collapse, Drawer, IconButton, InputBase, List, ListItemButton,
  ListItemIcon, ListItemText, ListSubheader, Tooltip, Typography, Avatar, Divider,
} from '@mui/material';
import {
  LayoutDashboard, Globe, MapPin, Church, Home, Users, UserCheck, UserPlus, Briefcase,
  Music, ArrowLeftRight, Megaphone, Newspaper, FileText, Calendar, CalendarDays, BarChart2, Map,
  MessageSquare, Bell, UserCog, Shield, Key, ClipboardList, Wallet, HandCoins, Search,
  ShoppingCart, ShoppingBag, ChevronDown, ChevronRight, Building2, Group, Workflow,
  Settings, CreditCard, FolderInput, BookOpen, Heart, HeartHandshake, Route, ListTodo,
  UserRound, ActivitySquare, TrendingUp, AlertTriangle, QrCode, Link, Send, BarChart,
  Radio, Video, PlayCircle, Tv,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usePermissions } from '@/lib/permissions/usePermissions';
import { SidebarNavItem } from './SidebarNavItem';

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED = 64;

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  requiredPermission?: string;
}

interface NavSection {
  label: string;
  requiredPermission?: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Tableau de bord',
    items: [{ label: 'Accueil', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Aide',
    items: [{ label: 'Documentation', href: '/help/documentation', icon: BookOpen }],
  },
  {
    label: 'Implantations',
    requiredPermission: 'regions:read',
    items: [
      { label: 'Régions', href: '/regions', icon: Globe },
      { label: 'Districts', href: '/districts', icon: MapPin },
      { label: 'Assemblées', href: '/assemblies', icon: Church },
      { label: 'Lieux de culte', href: '/preaching-points', icon: Home },
    ],
  },
  {
    label: 'Personnes',
    requiredPermission: 'members:read',
    items: [
      { label: 'Membres', href: '/members', icon: Users },
      { label: 'Import / Export membres', href: '/import-export', icon: FolderInput },
      { label: 'Pasteurs', href: '/pastors', icon: UserCheck },
      { label: 'Nouveaux visiteurs', href: '/new-visitors', icon: UserPlus },
      { label: 'Affectations', href: '/assignments', icon: Briefcase },
    ],
  },
  {
    label: 'Suivi des âmes',
    requiredPermission: 'souls:read',
    items: [
      { label: 'Tableau de bord', href: '/consolidation',      icon: Heart,          requiredPermission: 'souls:read' },
      { label: 'Âmes',            href: '/souls',              icon: UserRound,      requiredPermission: 'souls:read' },
      { label: 'Familles (FD)',   href: '/disciple-families',  icon: HeartHandshake, requiredPermission: 'fd:read' },
      { label: 'Faiseurs',        href: '/disciple-makers',    icon: Users,          requiredPermission: 'disciple_makers:manage' },
      { label: 'Présences',       href: '/soul-attendance',    icon: ActivitySquare, requiredPermission: 'soul_attendance:manage' },
      { label: 'Task Force',      href: '/recovery-cases',     icon: AlertTriangle,  requiredPermission: 'task_force:manage' },
    ],
  },
  {
    label: 'Live & Médias',
    requiredPermission: 'live_services:read',
    items: [
      { label: 'Tableau de bord', href: '/live',           icon: Tv,         requiredPermission: 'live_services:read' },
      { label: 'Sources live',    href: '/live/sources',   icon: Radio,      requiredPermission: 'live_channels:read' },
      { label: 'Cultes live',     href: '/live/services',  icon: Video,      requiredPermission: 'live_services:read' },
      { label: 'Médiathèque',     href: '/live/replays',   icon: PlayCircle, requiredPermission: 'live_replays:manage' },
      { label: 'Analytics',       href: '/live/analytics', icon: BarChart,   requiredPermission: 'live_analytics:read' },
    ],
  },
  {
    label: 'Portail public',
    requiredPermission: 'public_campaigns:read',
    items: [
      { label: 'Tableau de bord',  href: '/portail',            icon: QrCode,  requiredPermission: 'public_campaigns:read' },
      { label: 'Campagnes',        href: '/portail/campagnes',  icon: Send,    requiredPermission: 'public_campaigns:read' },
      { label: 'Liens & QR Codes', href: '/portail/liens',      icon: Link,    requiredPermission: 'public_links:read' },
      { label: 'Soumissions',      href: '/portail/soumissions',icon: ClipboardList, requiredPermission: 'public_submissions:read' },
      { label: 'Analytics',        href: '/portail/analytics',  icon: BarChart, requiredPermission: 'public_analytics:read' },
    ],
  },
  {
    label: 'Activités',
    requiredPermission: 'ministries:read',
    items: [
      { label: 'Ministères', href: '/ministries', icon: Music },
      { label: 'Groupes', href: '/groups', icon: Group },
      { label: 'Programmes', href: '/programs', icon: Workflow },
      { label: 'Transferts', href: '/transfers', icon: ArrowLeftRight },
    ],
  },
  {
    label: 'Communication et agenda',
    requiredPermission: 'announcements:read',
    items: [
      { label: 'Annonces', href: '/announcements', icon: Megaphone, requiredPermission: 'announcements:read' },
      { label: 'Actualités', href: '/news', icon: Newspaper, requiredPermission: 'news:read' },
      { label: 'Circulaires', href: '/circulars', icon: FileText, requiredPermission: 'circulars:read' },
      { label: 'Événements', href: '/events', icon: Calendar },
      { label: 'Calendrier', href: '/calendar', icon: CalendarDays },
      { label: 'Planning de service', href: '/planning', icon: CalendarDays },
      { label: 'Présences', href: '/attendance', icon: Users },
    ],
  },
  {
    label: 'Finances',
    requiredPermission: 'territory_accounts:read',
    items: [
      { label: 'Comptes financiers', href: '/territory-accounts', icon: Wallet },
      { label: 'Dons & Offrandes', href: '/donations', icon: HandCoins },
      { label: 'Articles boutique', href: '/shop', icon: ShoppingBag },
      { label: 'Commandes boutique', href: '/shop/orders', icon: ShoppingCart },
    ],
  },
  {
    label: 'Rapports',
    requiredPermission: 'statistics:read',
    items: [
      { label: 'Statistiques', href: '/statistics', icon: BarChart2 },
      { label: 'Cartographie', href: '/map', icon: Map },
    ],
  },
  {
    label: 'Communication',
    items: [
      { label: 'Messagerie', href: '/conversations', icon: MessageSquare },
      { label: 'Notifications', href: '/notifications', icon: Bell },
    ],
  },
  {
    label: 'Gestion de l’espace',
    requiredPermission: 'users:read',
    items: [
      { label: 'Espace de travail', href: '/tenant', icon: Building2 },
      { label: 'Paramètres', href: '/settings', icon: Settings },
      { label: 'Abonnement', href: '/billing', icon: CreditCard },
      { label: 'Utilisateurs', href: '/users', icon: UserCog },
      { label: 'Rôles', href: '/roles', icon: Shield },
      { label: 'Permissions', href: '/permissions', icon: Key },
    ],
  },
  {
    label: 'Sécurité & Qualité',
    requiredPermission: 'audit_logs:read',
    items: [
      { label: "Journal d'activité", href: '/audit-logs', icon: ClipboardList },
      { label: 'Erreurs système', href: '/error-logs', icon: ClipboardList },
      { label: 'Signalements utilisateurs', href: '/user-reports', icon: ClipboardList },
    ],
  },
];

interface Props {
  collapsed: boolean;
  isMobile: boolean;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function AdminSidebar({ collapsed, isMobile, mobileOpen = false, onMobileClose }: Props) {
  const { user } = useAuthStore();
  const { can } = usePermissions();
  const pathname = usePathname() ?? '';
  const [navSearch, setNavSearch] = useState('');
  // All sections open by default
  const [openSections, setOpenSections] = useState<Set<string>>(
    () => new Set(NAV_SECTIONS.map((s) => s.label))
  );

  const width = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH;

  const toggleSection = (label: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  };

  const content = (
    <Box
      sx={{
        width,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        transition: 'width 0.2s',
      }}
    >
      {/* Logo */}
      <Box sx={{ px: 2, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14, fontWeight: 700 }}>
          B
        </Avatar>
        {!collapsed && (
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'primary.main', lineHeight: 1.2 }}>
              BrethenApp
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Gestion d&apos;église
            </Typography>
          </Box>
        )}
      </Box>
      <Divider />

      {/* Search */}
      {!collapsed && (
        <Box sx={{ px: 1.5, py: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: 2,
              bgcolor: 'action.hover',
            }}
          >
            <Search size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
            <InputBase
              placeholder="Rechercher..."
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              sx={{ fontSize: '0.8rem', flex: 1 }}
              inputProps={{ 'aria-label': 'Recherche navigation' }}
            />
          </Box>
        </Box>
      )}

      {/* Nav */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', py: 1 }}>
        {NAV_SECTIONS.map((section) => {
          if (section.requiredPermission && !can(section.requiredPermission)) return null;
          const visibleItems = section.items.filter((item) => !item.requiredPermission || can(item.requiredPermission));
          const filteredItems = navSearch
            ? visibleItems.filter((item) =>
                item.label.toLowerCase().includes(navSearch.toLowerCase())
              )
            : visibleItems;
          if (filteredItems.length === 0) return null;

          const isOpen = openSections.has(section.label);
          const hasMultipleItems = filteredItems.length > 1;
          const isSectionActive = filteredItems.some(
            (item) => pathname === item.href || pathname.startsWith(item.href + '/')
          );

          // In collapsed (icon-only) mode: show items without headers
          if (collapsed) {
            return (
              <List key={section.label} sx={{ px: 1, py: 0 }}>
                {filteredItems.map((item) => (
                  <SidebarNavItem key={item.href} item={item} collapsed={collapsed} />
                ))}
              </List>
            );
          }

          return (
            <List key={section.label} sx={{ px: 1, py: 0 }}>
              {/* Section header — clickable toggle if more than 1 item */}
              {hasMultipleItems || !navSearch ? (
                <ListSubheader
                  disableSticky
                  disableGutters
                  sx={{ p: 0, bgcolor: 'transparent', lineHeight: 1 }}
                >
                  <ListItemButton
                    onClick={() => hasMultipleItems && toggleSection(section.label)}
                    sx={{
                      borderRadius: 1.5,
                      py: 0.5,
                      px: 1,
                      mt: 1,
                      mb: 0.25,
                      cursor: hasMultipleItems ? 'pointer' : 'default',
                      '&:hover': { bgcolor: hasMultipleItems ? 'action.hover' : 'transparent' },
                    }}
                  >
                    <ListItemText
                      primary={section.label}
                      primaryTypographyProps={{
                        sx: {
                          fontSize: '0.65rem',
                          fontWeight: isSectionActive ? 800 : 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                          color: isSectionActive ? 'primary.main' : 'text.secondary',
                        },
                      }}
                    />
                    {hasMultipleItems && (
                      <ListItemIcon sx={{ minWidth: 'unset', color: 'text.disabled' }}>
                        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </ListItemIcon>
                    )}
                  </ListItemButton>
                </ListSubheader>
              ) : null}

              {/* Section items — collapsible */}
              <Collapse in={isOpen || Boolean(navSearch)} timeout="auto" unmountOnExit={false}>
                {filteredItems.map((item) => (
                  <SidebarNavItem key={item.href} item={item} collapsed={collapsed} />
                ))}
              </Collapse>
            </List>
          );
        })}
      </Box>

      {/* User */}
      <Divider />
      <Box sx={{ px: 1.5, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Tooltip title={collapsed ? `${user?.firstName} ${user?.lastName}` : ''} placement="right">
          <Avatar
            src={user?.avatar ?? undefined}
            sx={{
              width: 32,
              height: 32,
              fontSize: 13,
              bgcolor: 'secondary.main',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </Avatar>
        </Tooltip>
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {user?.email}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );

  // Mobile: temporary Drawer controlled by mobileOpen prop
  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxSizing: 'border-box' },
        }}
      >
        {content}
      </Drawer>
    );
  }

  // Desktop: fixed sidebar
  return (
    <Box
      component="nav"
      sx={{
        width,
        flexShrink: 0,
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        zIndex: 'drawer',
        transition: 'width 0.2s',
      }}
    >
      {content}
    </Box>
  );
}
