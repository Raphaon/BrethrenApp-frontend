'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, Chip, Dialog, DialogContent, DialogTitle, Divider, Grid,
  IconButton, MenuItem, Paper, Skeleton, Stack, Tab, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  ArrowLeft, Copy, Download, ExternalLink, Link2, Play, Pause, Plus, QrCode,
  RefreshCw, Trash2, CheckCircle, XCircle, Clock, BarChart2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { CampaignForm } from '@/features/portal/components/CampaignForm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { PublicCampaign, PublicLink, CampaignStatus, QrCodeAsset, PublicSubmission, CampaignAnalytics, CampaignType } from '@/types/portal.types';

const STATUS_COLOR: Record<CampaignStatus, 'success' | 'warning' | 'default' | 'error'> = {
  ACTIVE: 'success', DRAFT: 'default', PAUSED: 'warning', EXPIRED: 'error', ARCHIVED: 'default',
};

const STATUS_LABELS: Record<CampaignStatus, string> = {
  ACTIVE: 'Active', DRAFT: 'Brouillon', PAUSED: 'Suspendue', EXPIRED: 'Expirée', ARCHIVED: 'Archivée',
};

const TYPE_LABELS: Record<CampaignType, string> = {
  DONATION: 'Don', VISITOR_REGISTRATION: 'Visiteur', PRAYER_REQUEST: 'Prière',
  EVENT_REGISTRATION: 'Événement', VOLUNTEER_SIGNUP: 'Bénévolat', MINISTRY_JOIN: 'Ministère',
  CONTACT_REQUEST: 'Contact', CHECKIN: 'Check-in', CUSTOM: 'Custom',
};

const SOURCE_LABELS: Record<string, string> = {
  DEFAULT: 'Lien par défaut', YOUTUBE: 'YouTube', FACEBOOK: 'Facebook', INSTAGRAM: 'Instagram',
  POSTER: 'Affiche', WHATSAPP: 'WhatsApp', EMAIL: 'Email', WEBSITE: 'Site web',
  EVENT_SCREEN: 'Écran événement', OTHER: 'Autre',
};

const SUBMISSION_STATUS_ICON: Record<string, React.ReactNode> = {
  PROCESSED: <CheckCircle size={14} color="green" />,
  FAILED:    <XCircle    size={14} color="red"   />,
  RECEIVED:  <Clock      size={14} color="orange"/>,
  PROCESSING:<Clock      size={14} color="blue"  />,
  SPAM:      <XCircle    size={14} color="gray"  />,
};

function QrDialog({ qr, onClose }: { qr: QrCodeAsset & { url: string }; onClose: () => void }) {
  const downloadQr = () => {
    const link = document.createElement('a');
    link.href = qr.fileUrl;
    link.download = `qr-${qr.id}.${qr.format.toLowerCase()}`;
    link.click();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>QR Code généré</DialogTitle>
      <DialogContent>
        <Stack alignItems="center" spacing={2} py={2}>
          <Box component="img" src={qr.fileUrl} alt="QR Code" sx={{ width: 240, height: 240, border: '1px solid #eee', borderRadius: 2 }} />
          <Typography variant="body2" color="text.secondary" align="center">
            Pointe vers : <strong>{qr.url}</strong>
          </Typography>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" startIcon={<Download size={16} />} onClick={downloadQr}>
              Télécharger {qr.format}
            </Button>
            <Button variant="outlined" startIcon={<Copy size={16} />} onClick={() => navigator.clipboard.writeText(qr.url)}>
              Copier le lien
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

function LinkCard({ link, campaignId, onRefresh }: { link: PublicLink; campaignId: string; onRefresh: () => void }) {
  const qc = useQueryClient();
  const [qrDialog, setQrDialog] = useState<(QrCodeAsset & { url: string }) | null>(null);
  const [qrFormat, setQrFormat] = useState<'PNG' | 'SVG'>('PNG');
  const publicUrl = `${process.env.NEXT_PUBLIC_FRONTEND_URL ?? window.location.origin}/p/${link.slug}`;

  const generateQr = useMutation({
    mutationFn: () => api.post<{ data: QrCodeAsset & { url: string } }>(
      E.publicCampaigns.generateQr(campaignId, link.id),
      { format: qrFormat, width: 300 }
    ).then(r => r.data.data),
    onSuccess: (data) => {
      setQrDialog(data);
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(campaignId) });
    },
  });

  const toggleActive = useMutation({
    mutationFn: () => api.patch(E.publicCampaigns.link(campaignId, link.id), { isActive: !link.isActive }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(campaignId) }); onRefresh(); },
  });

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Stack spacing={0.5} flex={1} minWidth={0}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Link2 size={14} color="#666" />
            <Typography variant="body2" fontWeight={600}>{link.label || SOURCE_LABELS[link.source]}</Typography>
            <Chip label={link.isActive ? 'Actif' : 'Inactif'} size="small" color={link.isActive ? 'success' : 'default'} />
          </Stack>
          <Typography
            variant="caption"
            color="primary.main"
            sx={{ cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            onClick={() => navigator.clipboard.writeText(publicUrl)}
          >
            {publicUrl}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {link.scans} scans · {link._count?.submissions ?? 0} soumissions
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} flexShrink={0}>
          <Tooltip title="Ouvrir la page publique">
            <IconButton size="small" component="a" href={publicUrl} target="_blank"><ExternalLink size={15} /></IconButton>
          </Tooltip>
          <Tooltip title="Copier le lien">
            <IconButton size="small" onClick={() => navigator.clipboard.writeText(publicUrl)}><Copy size={15} /></IconButton>
          </Tooltip>
          <Tooltip title={link.isActive ? 'Désactiver' : 'Activer'}>
            <IconButton size="small" onClick={() => toggleActive.mutate()}>
              {link.isActive ? <Pause size={15} /> : <Play size={15} />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Générer QR Code">
            <IconButton size="small" onClick={() => generateQr.mutate()} disabled={generateQr.isPending}>
              <QrCode size={15} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* QR codes existants */}
      {link.qrCodes && link.qrCodes.length > 0 && (
        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
          {link.qrCodes.map(qr => (
            <Box
              key={qr.id}
              component="img"
              src={qr.fileUrl}
              alt="QR"
              sx={{ width: 48, height: 48, border: '1px solid #eee', borderRadius: 1, cursor: 'pointer' }}
              onClick={() => setQrDialog({ ...qr, url: publicUrl })}
            />
          ))}
        </Stack>
      )}

      {qrDialog && <QrDialog qr={qrDialog} onClose={() => setQrDialog(null)} />}
    </Paper>
  );
}

function CreateLinkForm({ campaignId, onCreated }: { campaignId: string; onCreated: () => void }) {
  const qc = useQueryClient();
  const [source, setSource] = useState('DEFAULT');
  const [label, setLabel] = useState('');

  const mutation = useMutation({
    mutationFn: () => api.post<{ data: PublicLink & { url: string } }>(
      E.publicCampaigns.links(campaignId), { source, label: label || undefined }
    ).then(r => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(campaignId) });
      onCreated();
    },
  });

  return (
    <Stack spacing={2}>
      <TextField
        select label="Source" value={source} onChange={e => setSource(e.target.value)} fullWidth size="small"
      >
        {Object.entries(SOURCE_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
      </TextField>
      <TextField
        label="Label (optionnel)" value={label} onChange={e => setLabel(e.target.value)}
        fullWidth size="small" placeholder="Ex: QR affiche dimanche"
      />
      <Button variant="contained" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        Créer le lien
      </Button>
    </Stack>
  );
}

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [tab, setTab] = useState(0);
  const [editDrawer, setEditDrawer] = useState(false);
  const [linkDrawer, setLinkDrawer] = useState(false);

  const { data: campaign, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.detail(id),
    queryFn: () => api.get<{ data: PublicCampaign }>(E.publicCampaigns.detail(id)).then(r => r.data.data),
  });

  const { data: submissions } = useQuery({
    queryKey: queryKeys.publicCampaigns.submissions(id),
    queryFn: () => api.get<{ data: PublicSubmission[] }>(E.publicCampaigns.submissions(id)).then(r => r.data.data),
    enabled: tab === 2,
  });

  const { data: analytics } = useQuery({
    queryKey: queryKeys.publicCampaigns.analytics(id),
    queryFn: () => api.get<{ data: CampaignAnalytics }>(E.publicCampaigns.analytics(id)).then(r => r.data.data),
    enabled: tab === 3,
  });

  const toggleStatus = useMutation({
    mutationFn: () => api.post(E.publicCampaigns.activate(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(id) }); refetch(); },
  });

  if (isLoading) return (
    <Box>
      <Skeleton variant="rectangular" height={80} sx={{ mb: 2 }} />
      <Skeleton variant="rectangular" height={400} />
    </Box>
  );
  if (isError || !campaign) return <ErrorState onRetry={refetch} />;

  const publicUrl = `${process.env.NEXT_PUBLIC_FRONTEND_URL ?? window.location.origin}/p/`;

  return (
    <Box>
      <PageHeader
        title={campaign.title}
        subtitle={`${TYPE_LABELS[campaign.type]} · ${campaign._count?.submissions ?? 0} soumission(s)`}
        actions={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<ArrowLeft size={16} />} onClick={() => router.back()}>Retour</Button>
            <Button variant="outlined" onClick={() => setEditDrawer(true)}>Modifier</Button>
            <Button
              variant="contained"
              color={campaign.status === 'ACTIVE' ? 'warning' : 'success'}
              onClick={() => toggleStatus.mutate()}
              disabled={campaign.status === 'ARCHIVED'}
            >
              {campaign.status === 'ACTIVE' ? 'Suspendre' : 'Activer'}
            </Button>
          </Stack>
        }
      />

      <Stack direction="row" spacing={1} mb={2}>
        <Chip label={STATUS_LABELS[campaign.status]} color={STATUS_COLOR[campaign.status]} />
        <Chip label={TYPE_LABELS[campaign.type]} variant="outlined" />
        {campaign.links && campaign.links.length > 0 && (
          <Chip label={`${campaign.links.length} lien(s)`} variant="outlined" />
        )}
      </Stack>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Vue générale" />
        <Tab label={`Liens & QR Codes (${campaign.links?.length ?? 0})`} />
        <Tab label={`Soumissions (${campaign._count?.submissions ?? 0})`} />
        <Tab label="Analytics" />
      </Tabs>

      {/* Tab 0 — Infos */}
      {tab === 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SectionCard title="Informations">
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" variant="body2">Type</Typography>
                  <Typography variant="body2" fontWeight={600}>{TYPE_LABELS[campaign.type]}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary" variant="body2">Périmètre</Typography>
                  <Typography variant="body2" fontWeight={600}>{campaign.scopeType}</Typography>
                </Stack>
                {campaign.startsAt && (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary" variant="body2">Début</Typography>
                    <Typography variant="body2">{new Date(campaign.startsAt).toLocaleString('fr-FR')}</Typography>
                  </Stack>
                )}
                {campaign.endsAt && (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary" variant="body2">Fin</Typography>
                    <Typography variant="body2">{new Date(campaign.endsAt).toLocaleString('fr-FR')}</Typography>
                  </Stack>
                )}
                {campaign.description && (
                  <>
                    <Divider />
                    <Typography variant="body2" color="text.secondary">{campaign.description}</Typography>
                  </>
                )}
              </Stack>
            </SectionCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <SectionCard title="Accès rapide">
              <Stack spacing={1.5}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<Plus size={16} />}
                  onClick={() => { setLinkDrawer(true); setTab(1); }}
                >
                  Générer un nouveau lien / QR Code
                </Button>
                {campaign.links && campaign.links.length > 0 && (
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ExternalLink size={16} />}
                    component="a"
                    href={`${publicUrl}${campaign.links[0].slug}`}
                    target="_blank"
                  >
                    Prévisualiser la page publique
                  </Button>
                )}
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<BarChart2 size={16} />}
                  onClick={() => setTab(3)}
                >
                  Voir les analytics
                </Button>
              </Stack>
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* Tab 1 — Liens & QR */}
      {tab === 1 && (
        <Box>
          <Stack direction="row" justifyContent="flex-end" mb={2}>
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setLinkDrawer(true)}>
              Nouveau lien
            </Button>
          </Stack>
          {!campaign.links?.length ? (
            <Alert severity="info">Aucun lien créé pour cette campagne. Créez votre premier lien pour obtenir une URL et un QR Code.</Alert>
          ) : (
            <Stack spacing={2}>
              {campaign.links.map(link => (
                <LinkCard key={link.id} link={link} campaignId={id} onRefresh={refetch} />
              ))}
            </Stack>
          )}
        </Box>
      )}

      {/* Tab 2 — Soumissions */}
      {tab === 2 && (
        <SectionCard title="Soumissions reçues">
          {!submissions?.length ? (
            <Alert severity="info">Aucune soumission pour cette campagne.</Alert>
          ) : (
            <Stack spacing={1}>
              {submissions.map(s => (
                <Paper key={s.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Stack>
                      <Stack direction="row" spacing={1} alignItems="center">
                        {SUBMISSION_STATUS_ICON[s.status]}
                        <Typography variant="body2" fontWeight={600}>
                          {(s.payload as { firstName?: string; lastName?: string }).firstName
                            ? `${(s.payload as { firstName?: string }).firstName} ${(s.payload as { lastName?: string }).lastName ?? ''}`
                            : 'Soumission anonyme'}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Via {s.publicLink?.source ?? 'lien inconnu'} · {new Date(s.submittedAt).toLocaleString('fr-FR')}
                      </Typography>
                    </Stack>
                    <Chip
                      label={s.status}
                      size="small"
                      color={s.status === 'PROCESSED' ? 'success' : s.status === 'FAILED' ? 'error' : 'default'}
                    />
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </SectionCard>
      )}

      {/* Tab 3 — Analytics */}
      {tab === 3 && analytics && (
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color="primary">{analytics.kpis.totalViews}</Typography>
              <Typography variant="caption" color="text.secondary">Vues totales</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color="secondary">{analytics.kpis.totalScans}</Typography>
              <Typography variant="caption" color="text.secondary">Scans totaux</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color="success.main">{analytics.kpis.totalSubmissions}</Typography>
              <Typography variant="caption" color="text.secondary">Soumissions</Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
              <Typography variant="h4" fontWeight={700} color="info.main">{analytics.kpis.conversionRate}%</Typography>
              <Typography variant="caption" color="text.secondary">Taux de conversion</Typography>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <SectionCard title="Performance par source">
              {analytics.bySource.map(s => (
                <Stack key={s.source} direction="row" justifyContent="space-between" py={1} borderBottom="1px solid #f0f0f0">
                  <Typography variant="body2">{SOURCE_LABELS[s.source] ?? s.source}</Typography>
                  <Stack direction="row" spacing={3}>
                    <Typography variant="body2" color="text.secondary">{s.scans} scans</Typography>
                    <Typography variant="body2" fontWeight={600}>{s._count.submissions} soumissions</Typography>
                  </Stack>
                </Stack>
              ))}
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* Drawers */}
      <FormDrawer open={editDrawer} onClose={() => setEditDrawer(false)} title="Modifier la campagne">
        <CampaignForm campaign={campaign} onSuccess={() => { setEditDrawer(false); refetch(); }} />
      </FormDrawer>

      <FormDrawer open={linkDrawer} onClose={() => setLinkDrawer(false)} title="Nouveau lien public">
        <CreateLinkForm campaignId={id} onCreated={() => { setLinkDrawer(false); refetch(); setTab(1); }} />
      </FormDrawer>
    </Box>
  );
}
