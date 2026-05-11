'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box, Typography, Chip, Stack, IconButton, Tooltip,
  Table, TableBody, TableCell, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QrCode, Link, ExternalLink, Download, Plus, Eye, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { PublicCampaign, PublicLink, QrCodeAsset, QrFormat } from '@/types/portal.types';

const SOURCE_LABEL: Record<string, string> = {
  DEFAULT: 'Par défaut', YOUTUBE: 'YouTube', FACEBOOK: 'Facebook',
  INSTAGRAM: 'Instagram', POSTER: 'Affiche', WHATSAPP: 'WhatsApp',
  EMAIL: 'Email', WEBSITE: 'Site web', EVENT_SCREEN: 'Écran événement', OTHER: 'Autre',
};

const SOURCE_COLOR: Record<string, 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info'> = {
  DEFAULT: 'default', YOUTUBE: 'error', FACEBOOK: 'primary', INSTAGRAM: 'warning',
  POSTER: 'success', WHATSAPP: 'success', EMAIL: 'info', WEBSITE: 'primary',
  EVENT_SCREEN: 'secondary' as any, OTHER: 'default',
};

// ─── Dialog génération QR ─────────────────────────────────────────────────────

function QrDialog({
  open, onClose, campaignId, link,
}: {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  link: PublicLink;
}) {
  const qc = useQueryClient();
  const [format, setFormat] = useState<QrFormat>('PNG');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      await api.post(E.publicCampaigns.generateQr(campaignId, link.id), { format });
      await qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(campaignId) });
      enqueueSnackbar('QR code généré', { variant: 'success' });
      onClose();
    } catch { enqueueSnackbar('Erreur lors de la génération', { variant: 'error' }); }
    finally { setLoading(false); }
  };

  const download = (qr: QrCodeAsset) => {
    const a = document.createElement('a');
    a.href = qr.fileUrl;
    a.download = `qr-${link.slug}-${qr.format.toLowerCase()}.${qr.format.toLowerCase()}`;
    a.click();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>QR Code — {link.label || link.slug}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Lien source : <b>{SOURCE_LABEL[link.source]}</b>
          </Typography>
          <Stack direction="row" spacing={1}>
            {(['PNG', 'SVG'] as QrFormat[]).map(f => (
              <Chip
                key={f}
                label={f}
                variant={format === f ? 'filled' : 'outlined'}
                color={format === f ? 'primary' : 'default'}
                onClick={() => setFormat(f)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>
          {link.qrCodes && link.qrCodes.length > 0 && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                QR codes générés
              </Typography>
              <Stack spacing={1}>
                {link.qrCodes.map(qr => (
                  <Stack key={qr.id} direction="row" alignItems="center" spacing={1}
                    sx={{ bgcolor: 'action.hover', borderRadius: 1, p: 1 }}>
                    <QrCode size={16} />
                    <Typography variant="body2" flex={1}>{qr.format} {qr.label ? `— ${qr.label}` : ''}</Typography>
                    <Tooltip title="Télécharger">
                      <IconButton size="small" onClick={() => download(qr)}>
                        <Download size={14} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        <Button variant="contained" onClick={generate} disabled={loading} startIcon={<QrCode size={14} />}>
          {loading ? 'Génération…' : 'Générer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Ligne de lien ────────────────────────────────────────────────────────────

function LinkRow({
  link, campaign, onQr,
}: {
  link: PublicLink;
  campaign: PublicCampaign;
  onQr: (link: PublicLink, campaign: PublicCampaign) => void;
}) {
  const qc = useQueryClient();
  const router = useRouter();

  const toggleMut = useMutation({
    mutationFn: () =>
      api.patch(E.publicCampaigns.link(campaign.id, link.id), { isActive: !link.isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() });
      enqueueSnackbar(`Lien ${link.isActive ? 'désactivé' : 'activé'}`, { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Erreur', { variant: 'error' }),
  });

  const deleteMut = useMutation({
    mutationFn: () => api.delete(E.publicCampaigns.link(campaign.id, link.id)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() });
      enqueueSnackbar('Lien supprimé', { variant: 'success' });
    },
    onError: () => enqueueSnackbar('Erreur', { variant: 'error' }),
  });

  const publicUrl = link.url ?? `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/p/${link.slug}`;

  return (
    <TableRow hover>
      <TableCell>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Link size={14} color="var(--mui-palette-text-secondary)" />
          <Box>
            <Typography variant="body2" fontWeight={600}>{link.label || link.slug}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              /p/{link.slug}
            </Typography>
          </Box>
        </Stack>
      </TableCell>
      <TableCell>
        <Chip
          label={SOURCE_LABEL[link.source] ?? link.source}
          color={SOURCE_COLOR[link.source] ?? 'default'}
          size="small"
          variant="outlined"
        />
      </TableCell>
      <TableCell>
        <Typography variant="body2" color="primary" fontWeight={600}>{link.scans}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2">{link._count?.submissions ?? 0}</Typography>
      </TableCell>
      <TableCell>
        <Chip
          label={link.isActive ? 'Actif' : 'Inactif'}
          color={link.isActive ? 'success' : 'default'}
          size="small"
        />
      </TableCell>
      <TableCell>
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Ouvrir la page publique">
            <IconButton size="small" href={publicUrl} target="_blank" rel="noreferrer" component="a">
              <ExternalLink size={14} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Générer un QR code">
            <IconButton size="small" onClick={() => onQr(link, campaign)}>
              <QrCode size={14} />
            </IconButton>
          </Tooltip>
          <Tooltip title={link.isActive ? 'Désactiver' : 'Activer'}>
            <IconButton size="small" onClick={() => toggleMut.mutate()} disabled={toggleMut.isPending}>
              {link.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Voir la campagne">
            <IconButton size="small" onClick={() => router.push(`/portail/campagnes/${campaign.id}`)}>
              <Eye size={14} />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function LiensPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [qrDialog, setQrDialog] = useState<{ link: PublicLink; campaign: PublicCampaign } | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.list(),
    queryFn: () =>
      api.get<{ data: PublicCampaign[] }>(E.publicCampaigns.list, { params: { limit: 100, include: 'links' } })
        .then(r => r.data.data ?? []),
  });

  // Aplatir tous les liens de toutes les campagnes
  const allLinks: Array<{ link: PublicLink; campaign: PublicCampaign }> = (data ?? []).flatMap(campaign =>
    (campaign.links ?? []).map(link => ({ link, campaign }))
  );

  const totalScans = allLinks.reduce((s, { link }) => s + link.scans, 0);
  const activeLinks = allLinks.filter(({ link }) => link.isActive).length;

  return (
    <Box>
      <PageHeader
        title="Liens & QR Codes"
        subtitle="Tous les liens de suivi et codes QR de vos campagnes"
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => router.push('/portail/campagnes')}
          >
            Nouvelle campagne
          </Button>
        }
      />

      {/* KPIs */}
      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap">
        {[
          { label: 'Total liens', value: allLinks.length, icon: <Link size={18} />, color: '#6366f1' },
          { label: 'Liens actifs', value: activeLinks, icon: <ToggleRight size={18} />, color: '#22c55e' },
          { label: 'Total scans', value: totalScans, icon: <QrCode size={18} />, color: '#f59e0b' },
          { label: 'Campagnes', value: data?.length ?? 0, icon: <Eye size={18} />, color: '#3b82f6' },
        ].map(k => (
          <Box key={k.label} sx={{ minWidth: 150, flex: 1 }}>
            <SectionCard>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box sx={{ color: k.color }}>{k.icon}</Box>
                <Box>
                  <Typography variant="h5" fontWeight={800} color={k.color}>{k.value}</Typography>
                  <Typography variant="caption" color="text.secondary">{k.label}</Typography>
                </Box>
              </Stack>
            </SectionCard>
          </Box>
        ))}
      </Stack>

      {/* Table */}
      <SectionCard noPadding>
        {isLoading ? (
          <TableSkeleton rows={8} />
        ) : isError ? (
          <ErrorState message="Impossible de charger les liens" onRetry={() => refetch()} />
        ) : allLinks.length === 0 ? (
          <EmptyState
            title="Aucun lien créé"
            description="Créez une campagne et ajoutez des liens de tracking pour les retrouver ici."
            icon={<Link size={32} />}
            action={
              <Button variant="contained" startIcon={<Plus size={14} />}
                onClick={() => router.push('/portail/campagnes')}>
                Créer une campagne
              </Button>
            }
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Lien / Slug</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Scans</TableCell>
                <TableCell>Soumissions</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allLinks.map(({ link, campaign }) => (
                <LinkRow
                  key={link.id}
                  link={link}
                  campaign={campaign}
                  onQr={(l, c) => setQrDialog({ link: l, campaign: c })}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      {/* QR Dialog */}
      {qrDialog && (
        <QrDialog
          open
          onClose={() => setQrDialog(null)}
          campaignId={qrDialog.campaign.id}
          link={qrDialog.link}
        />
      )}
    </Box>
  );
}
