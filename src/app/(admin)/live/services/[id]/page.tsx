'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, Chip, Dialog, DialogContent, DialogTitle, Divider, Grid,
  IconButton, MenuItem, Paper, Skeleton, Stack, Tab, Tabs, TextField, Tooltip, Typography,
  Badge,
} from '@mui/material';
import {
  ArrowLeft, Play, Pause, Square, Eye, MessageSquare, Heart, Users, Zap, BarChart2,
  Plus, Send, Pin, EyeOff, ExternalLink, Check, X, RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { LiveServiceForm } from '@/features/live/components/LiveServiceForm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type {
  LiveService, LiveChatMessage, LivePrayerRequest, LiveMoment,
  LiveServiceStatus, LiveMomentType, LiveAnalytics,
} from '@/types/live.types';

const STATUS_COLOR: Record<LiveServiceStatus, 'error' | 'success' | 'warning' | 'default' | 'info'> = {
  LIVE: 'error', SCHEDULED: 'info', READY: 'success', DRAFT: 'default',
  ENDED: 'default', CANCELLED: 'default', ARCHIVED: 'default',
};
const STATUS_LABELS: Record<LiveServiceStatus, string> = {
  LIVE: '🔴 En direct', SCHEDULED: 'Planifié', READY: 'Prêt',
  DRAFT: 'Brouillon', ENDED: 'Terminé', CANCELLED: 'Annulé', ARCHIVED: 'Archivé',
};

const MOMENT_TYPES: { value: LiveMomentType; label: string; icon: string }[] = [
  { value: 'NEW_VISITOR',         label: 'Je suis nouveau',        icon: '👋' },
  { value: 'DONATION',            label: 'Faire un don',           icon: '💛' },
  { value: 'PRAYER',              label: 'Demander la prière',     icon: '🙏' },
  { value: 'SALVATION_DECISION',  label: 'Décision pour Christ',   icon: '✝️' },
  { value: 'SHARE',               label: 'Partager',               icon: '📤' },
  { value: 'CONTACT_REQUEST',     label: 'Prendre contact',        icon: '💬' },
  { value: 'CUSTOM',              label: 'CTA personnalisé',        icon: '⚡' },
];

function MomentForm({ serviceId, onSuccess }: { serviceId: string; onSuccess: () => void }) {
  const qc = useQueryClient();
  const [type, setType] = useState<LiveMomentType>('NEW_VISITOR');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [buttonText, setButtonText] = useState('');
  const [actionUrl, setActionUrl] = useState('');

  const mutation = useMutation({
    mutationFn: () => api.post(E.live.moments(serviceId), { type, title: title || MOMENT_TYPES.find(m => m.value === type)?.label, message, buttonText, actionUrl }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.moments(serviceId) }); onSuccess(); },
  });

  return (
    <Stack spacing={2}>
      <TextField select label="Type de moment" value={type} onChange={e => setType(e.target.value as LiveMomentType)} fullWidth>
        {MOMENT_TYPES.map(m => <MenuItem key={m.value} value={m.value}>{m.icon} {m.label}</MenuItem>)}
      </TextField>
      <TextField label="Titre" value={title} onChange={e => setTitle(e.target.value)} fullWidth placeholder="Laissez vide pour le titre par défaut" />
      <TextField label="Message" value={message} onChange={e => setMessage(e.target.value)} fullWidth multiline rows={2} />
      <TextField label="Texte du bouton" value={buttonText} onChange={e => setButtonText(e.target.value)} fullWidth />
      <TextField label="URL d'action (optionnel)" value={actionUrl} onChange={e => setActionUrl(e.target.value)} fullWidth />
      <Button variant="contained" onClick={() => mutation.mutate()} disabled={mutation.isPending} fullWidth>
        Créer le moment
      </Button>
    </Stack>
  );
}

function ChatPanel({ serviceId }: { serviceId: string }) {
  const qc = useQueryClient();
  const [since, setSince] = useState<string | undefined>();
  const [message, setMessage] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages, refetch } = useQuery({
    queryKey: queryKeys.live.chat(serviceId, since),
    queryFn: () => api.get<{ data: LiveChatMessage[] }>(E.live.chat(serviceId), { params: since ? { since } : {} }).then(r => {
      if (r.data.data.length) setSince(new Date().toISOString());
      return r.data.data;
    }),
    refetchInterval: 5000,
  });

  const hideMsg = useMutation({
    mutationFn: (msgId: string) => api.patch(E.live.hideMsg(serviceId, msgId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.chat(serviceId) }),
  });
  const pinMsg = useMutation({
    mutationFn: (msgId: string) => api.patch(E.live.pinMsg(serviceId, msgId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.chat(serviceId) }),
  });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages?.length]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 400 }}>
      <Box sx={{ flex: 1, overflowY: 'auto', p: 1, bgcolor: '#f9f9f9', borderRadius: 1, mb: 1 }}>
        {(messages ?? []).map(msg => (
          <Box key={msg.id} sx={{ mb: 1, p: 1, bgcolor: msg.isPinned ? '#fff8e1' : 'white', borderRadius: 1, border: '1px solid #eee' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box flex={1}>
                <Typography variant="caption" fontWeight={700} color={msg.isPinned ? 'warning.main' : 'primary.main'}>
                  {msg.isPinned ? '📌 ' : ''}{msg.user ? `${msg.user.firstName} ${msg.user.lastName}` : msg.guestName ?? 'Anonyme'}
                </Typography>
                <Typography variant="body2">{msg.content}</Typography>
              </Box>
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Épingler"><IconButton size="small" onClick={() => pinMsg.mutate(msg.id)}><Pin size={12} /></IconButton></Tooltip>
                <Tooltip title="Masquer"><IconButton size="small" onClick={() => hideMsg.mutate(msg.id)}><EyeOff size={12} /></IconButton></Tooltip>
              </Stack>
            </Stack>
          </Box>
        ))}
        <div ref={bottomRef} />
      </Box>
      <Stack direction="row" spacing={1}>
        <TextField size="small" fullWidth value={message} onChange={e => setMessage(e.target.value)}
          placeholder="Envoyer un message système..." onKeyDown={e => { if (e.key === 'Enter') { /* send */ } }} />
        <IconButton color="primary" onClick={() => setMessage('')}><Send size={18} /></IconButton>
      </Stack>
    </Box>
  );
}

function PrayerPanel({ serviceId }: { serviceId: string }) {
  const qc = useQueryClient();

  const { data: prayers } = useQuery({
    queryKey: queryKeys.live.prayers(serviceId),
    queryFn: () => api.get<{ data: LivePrayerRequest[] }>(E.live.prayers(serviceId)).then(r => r.data.data),
    refetchInterval: 10000,
  });

  const update = useMutation({
    mutationFn: ({ reqId, status }: { reqId: string; status: string }) =>
      api.patch(E.live.prayer(serviceId, reqId), { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.prayers(serviceId) }),
  });

  const statusColors: Record<string, 'warning' | 'info' | 'success' | 'default'> = {
    PENDING: 'warning', ASSIGNED: 'info', IN_PROGRESS: 'info', CLOSED: 'success', FOLLOW_UP_REQUIRED: 'warning',
  };

  return (
    <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
      {!prayers?.length ? (
        <Typography color="text.secondary" align="center" py={3}>Aucune demande de prière</Typography>
      ) : prayers.map(p => (
        <Paper key={p.id} variant="outlined" sx={{ p: 2, mb: 1, borderRadius: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Stack spacing={0.5} flex={1}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="body2" fontWeight={600}>{p.firstName ?? 'Anonyme'}</Typography>
                <Chip label={p.confidentiality} size="small" />
                <Chip label={p.status} size="small" color={statusColors[p.status] ?? 'default'} />
              </Stack>
              <Typography variant="body2">{p.prayerSubject}</Typography>
              {p.phone && <Typography variant="caption" color="text.secondary">📞 {p.phone}</Typography>}
            </Stack>
            {p.status === 'PENDING' && (
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Prendre en charge">
                  <IconButton size="small" color="info" onClick={() => update.mutate({ reqId: p.id, status: 'IN_PROGRESS' })}>
                    <Check size={14} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Clore">
                  <IconButton size="small" color="success" onClick={() => update.mutate({ reqId: p.id, status: 'CLOSED' })}>
                    <X size={14} />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}
          </Stack>
        </Paper>
      ))}
    </Box>
  );
}

export default function LiveServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [tab, setTab] = useState(0);
  const [editDrawer, setEditDrawer] = useState(false);
  const [momentDrawer, setMomentDrawer] = useState(false);

  const [isLiveRefresh, setIsLiveRefresh] = useState(false);
  const { data: service, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.service(id),
    queryFn: () => api.get<{ data: LiveService }>(E.live.service(id)).then(r => {
      setIsLiveRefresh(r.data.data.status === 'LIVE');
      return r.data.data;
    }),
    refetchInterval: isLiveRefresh ? 30000 : false,
  });

  const { data: moments } = useQuery({
    queryKey: queryKeys.live.moments(id),
    queryFn: () => api.get<{ data: LiveMoment[] }>(E.live.moments(id)).then(r => r.data.data),
    enabled: tab === 2,
  });

  const { data: analytics } = useQuery({
    queryKey: queryKeys.live.analytics(id),
    queryFn: () => api.get<{ data: LiveAnalytics }>(E.live.analytics(id)).then(r => r.data.data),
    enabled: tab === 4,
  });

  const publish = useMutation({
    mutationFn: () => api.post(E.live.publish(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.service(id) }); refetch(); },
  });
  const start = useMutation({
    mutationFn: () => api.post(E.live.start(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.service(id) }); refetch(); },
  });
  const end = useMutation({
    mutationFn: () => api.post(E.live.end(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.service(id) }); refetch(); },
  });
  const triggerMoment = useMutation({
    mutationFn: (mId: string) => api.post(E.live.triggerMoment(id, mId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.moments(id) }),
  });
  const hideMoment = useMutation({
    mutationFn: (mId: string) => api.post(E.live.hideMoment(id, mId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.moments(id) }),
  });

  if (isLoading) return <Box><Skeleton variant="rectangular" height={80} sx={{ mb: 2 }} /><Skeleton variant="rectangular" height={400} /></Box>;
  if (isError || !service) return <ErrorState onRetry={refetch} />;

  const publicUrl = `${window.location.origin}/live/${service.slug}`;

  return (
    <Box>
      <PageHeader
        title={service.title}
        subtitle={`${service.assembly?.name ?? ''} · ${service._count?.viewerSessions ?? 0} viewers`}
        actions={
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button variant="outlined" startIcon={<ArrowLeft size={16} />} onClick={() => router.back()}>Retour</Button>
            <Button variant="outlined" onClick={() => setEditDrawer(true)}>Modifier</Button>
            <Button variant="outlined" startIcon={<ExternalLink size={16} />} component="a" href={publicUrl} target="_blank">
              Page publique
            </Button>
            {service.status === 'DRAFT' && (
              <Button variant="outlined" color="info" onClick={() => publish.mutate()} disabled={publish.isPending}>Publier</Button>
            )}
            {['SCHEDULED','READY','DRAFT'].includes(service.status) && (
              <Button variant="contained" color="error" startIcon={<Play size={16} />} onClick={() => start.mutate()} disabled={start.isPending}>
                Démarrer le live
              </Button>
            )}
            {service.status === 'LIVE' && (
              <Button variant="contained" color="warning" startIcon={<Square size={16} />} onClick={() => end.mutate()} disabled={end.isPending}>
                Terminer le live
              </Button>
            )}
          </Stack>
        }
      />

      {/* Status + infos rapides */}
      <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
        <Chip label={STATUS_LABELS[service.status]} color={STATUS_COLOR[service.status]} />
        {service.provider && <Chip label={service.provider} variant="outlined" />}
        <Chip icon={<Eye size={14} />} label={`${service.viewCount} vues`} variant="outlined" />
        <Chip icon={<MessageSquare size={14} />} label={`${service._count?.chatMessages ?? 0} messages`} variant="outlined" />
        <Chip icon={<Heart size={14} />} label={`${service._count?.prayerRequests ?? 0} prières`} variant="outlined" />
      </Stack>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Infos & Régie" />
        <Tab label="Chat" />
        <Tab label={`Moments (${service.moments?.length ?? 0})`} />
        <Tab label={`Prières (${service._count?.prayerRequests ?? 0})`} />
        <Tab label="Analytics" />
      </Tabs>

      {/* Tab 0 — Infos + Régie */}
      {tab === 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <SectionCard title="Lecteur vidéo" subtitle={service.embedUrl ?? 'Aucun embed configuré'}>
              {service.embedUrl ? (
                <Box sx={{ position: 'relative', paddingTop: '56.25%', borderRadius: 2, overflow: 'hidden', bgcolor: 'black' }}>
                  <Box component="iframe"
                    src={service.embedUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                    sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                    allow="autoplay; encrypted-media" allowFullScreen
                  />
                </Box>
              ) : (
                <Alert severity="info">
                  Configurez une URL embed dans les paramètres du live pour activer le lecteur.
                  <Button size="small" sx={{ ml: 1 }} onClick={() => setEditDrawer(true)}>Modifier</Button>
                </Alert>
              )}
            </SectionCard>

            {/* Lien public */}
            <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack>
                  <Typography variant="body2" fontWeight={600}>Lien public</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ wordBreak: 'break-all' }}>{publicUrl}</Typography>
                </Stack>
                <Button size="small" onClick={() => navigator.clipboard.writeText(publicUrl)}>Copier</Button>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            {service.status === 'LIVE' && (
              <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: '#fff3f3', borderColor: 'error.main' }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'error.main', animation: 'pulse 2s infinite' }} />
                  <Stack>
                    <Typography fontWeight={700} color="error.main">LIVE EN COURS</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {service.actualStartAt ? `Depuis ${new Date(service.actualStartAt).toLocaleTimeString('fr-FR')}` : ''}
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>
            )}

            <SectionCard title="Paramètres actifs">
              {[
                { label: 'Chat',               active: service.allowChat },
                { label: 'Prière',             active: service.allowPrayer },
                { label: 'Dons',               active: service.allowDonations },
                { label: 'Nouveaux visiteurs', active: service.allowVisitorSignup },
                { label: 'Décision spirituelle',active: service.allowSalvationDecision },
              ].map(item => (
                <Stack key={item.label} direction="row" justifyContent="space-between" py={0.5}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Chip label={item.active ? 'Actif' : 'Désactivé'} size="small" color={item.active ? 'success' : 'default'} />
                </Stack>
              ))}
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* Tab 1 — Chat */}
      {tab === 1 && (
        <SectionCard title="Chat en direct" subtitle="Modération en temps réel (rafraîchissement auto)">
          <ChatPanel serviceId={id} />
        </SectionCard>
      )}

      {/* Tab 2 — Moments */}
      {tab === 2 && (
        <Box>
          <Stack direction="row" justifyContent="flex-end" mb={2}>
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setMomentDrawer(true)}>
              Nouveau moment
            </Button>
          </Stack>
          <Stack spacing={2}>
            {!moments?.length ? (
              <Alert severity="info">
                Aucun moment créé. Les moments sont des appels à l'action que vous pouvez déclencher pendant le live.
              </Alert>
            ) : moments.map(m => (
              <Paper key={m.id} variant="outlined" sx={{ p: 2, borderRadius: 2, ...(m.isActive ? { borderColor: 'primary.main', bgcolor: 'primary.lighter' } : {}) }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Stack spacing={0.5} flex={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography fontWeight={700}>{m.title}</Typography>
                      {m.isActive && <Chip label="ACTIF" color="primary" size="small" />}
                      <Chip label={MOMENT_TYPES.find(t => t.value === m.type)?.label ?? m.type} size="small" variant="outlined" />
                    </Stack>
                    {m.message && <Typography variant="caption" color="text.secondary">{m.message}</Typography>}
                    <Typography variant="caption" color="text.secondary">
                      {m.impressions} vus · {m.clicks} clics
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    {!m.isActive ? (
                      <Tooltip title="Déclencher">
                        <Button variant="contained" size="small" startIcon={<Zap size={14} />}
                          onClick={() => triggerMoment.mutate(m.id)} disabled={triggerMoment.isPending}>
                          Déclencher
                        </Button>
                      </Tooltip>
                    ) : (
                      <Button variant="outlined" size="small" onClick={() => hideMoment.mutate(m.id)} disabled={hideMoment.isPending}>
                        Masquer
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {/* Tab 3 — Prières */}
      {tab === 3 && (
        <SectionCard title="Demandes de prière" subtitle="Rafraîchissement auto toutes les 10s">
          <PrayerPanel serviceId={id} />
        </SectionCard>
      )}

      {/* Tab 4 — Analytics */}
      {tab === 4 && analytics && (
        <Grid container spacing={2}>
          {[
            { label: 'Vues totales', value: analytics.service.viewCount },
            { label: 'Sessions viewers', value: analytics.viewers.total },
            { label: 'Durée moy. (sec)', value: analytics.viewers.avgDurationSec },
            { label: 'Messages chat', value: analytics.engagement.totalMessages },
            { label: 'Demandes prière', value: analytics.engagement.prayerRequests },
            { label: 'Durée (min)', value: analytics.service.actualDurationMin ?? '—' },
          ].map(kpi => (
            <Grid item xs={6} sm={4} md={2} key={kpi.label}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
                <Typography variant="h4" fontWeight={700} color="primary">{kpi.value}</Typography>
                <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
              </Paper>
            </Grid>
          ))}
          <Grid item xs={12}>
            <SectionCard title="Engagement par type">
              {analytics.engagement.byType.map(e => (
                <Stack key={e.type} direction="row" justifyContent="space-between" py={0.5} borderBottom="1px solid #f0f0f0">
                  <Typography variant="body2">{e.type.replace(/_/g, ' ')}</Typography>
                  <Typography variant="body2" fontWeight={600}>{e._count.type}</Typography>
                </Stack>
              ))}
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* Drawers */}
      <FormDrawer open={editDrawer} onClose={() => setEditDrawer(false)} title="Modifier le live">
        <LiveServiceForm service={service} onSuccess={() => { setEditDrawer(false); refetch(); }} />
      </FormDrawer>

      <FormDrawer open={momentDrawer} onClose={() => setMomentDrawer(false)} title="Nouveau moment / CTA">
        <MomentForm serviceId={id} onSuccess={() => { setMomentDrawer(false); qc.invalidateQueries({ queryKey: queryKeys.live.moments(id) }); }} />
      </FormDrawer>
    </Box>
  );
}
