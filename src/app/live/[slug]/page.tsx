'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import {
  Alert, Box, Button, Chip, CircularProgress, Divider, IconButton, Stack, Tab, Tabs,
  TextField, Typography, Paper, Snackbar, Dialog, DialogContent, DialogTitle,
  FormControlLabel, Checkbox, MenuItem,
} from '@mui/material';
import {
  Heart, MessageSquare, Send, Users, HandCoins, UserPlus, ChevronDown, ChevronUp,
  Phone, Share2, Cross, CheckCircle, Clock,
} from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { LivePublicData, LiveChatMessage, LiveMoment, LiveMomentType } from '@/types/live.types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

// ─── Schemas ─────────────────────────────────────────────────────────────────

const visitorSchema = z.object({
  firstName:        z.string().min(1, 'Prénom requis'),
  lastName:         z.string().min(1, 'Nom requis'),
  gender:           z.enum(['MALE','FEMALE']).default('MALE'),
  phone:            z.string().optional(),
  email:            z.string().email().optional().or(z.literal('')).transform(v => v || undefined),
  neighborhood:     z.string().optional(),
  wantsContact:     z.boolean().default(true),
  consentToContact: z.boolean().default(true),
});

const prayerSchema = z.object({
  firstName:       z.string().optional(),
  prayerSubject:   z.string().min(5, 'Sujet requis'),
  confidentiality: z.enum(['TEAM','PASTOR','ANONYMOUS']).default('TEAM'),
  wantsContact:    z.boolean().default(false),
});

const salvationSchema = z.object({
  firstName:    z.string().min(1, 'Prénom requis'),
  phone:        z.string().optional(),
  wantsContact: z.boolean().default(true),
});

// ─── Embed Player ─────────────────────────────────────────────────────────────

function VideoPlayer({ embedUrl, provider, embedCode }: { embedUrl: string | null; provider: string | null; embedCode: string | null }) {
  if (embedCode) {
    return (
      <Box sx={{ position: 'relative', paddingTop: '56.25%' }}>
        <Box dangerouslySetInnerHTML={{ __html: embedCode }}
          sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', '& iframe': { width: '100%', height: '100%' } }} />
      </Box>
    );
  }
  if (!embedUrl) return null;

  let src = embedUrl;
  if (provider === 'YOUTUBE' || embedUrl.includes('youtube') || embedUrl.includes('youtu.be')) {
    const videoId = embedUrl.match(/(?:v=|youtu\.be\/|embed\/)([^&?/]+)/)?.[1];
    if (videoId) src = `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1`;
  } else if (provider === 'VIMEO' || embedUrl.includes('vimeo')) {
    const videoId = embedUrl.match(/vimeo\.com\/(\d+)/)?.[1];
    if (videoId) src = `https://player.vimeo.com/video/${videoId}?autoplay=1`;
  }

  return (
    <Box sx={{ position: 'relative', paddingTop: '56.25%', bgcolor: 'black' }}>
      <Box component="iframe" src={src}
        sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
        allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
    </Box>
  );
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

function ChatSection({ slug, allowChat }: { slug: string; allowChat: boolean }) {
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [text, setText] = useState('');
  const [guestName, setGuestName] = useState('');
  const [since, setSince] = useState<string | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const r = await axios.get<{ data: LiveChatMessage[] }>(`${API_BASE}/public/live/${slug}/chat`, {
        params: since ? { since } : {},
      });
      if (r.data.data.length > 0) {
        setMessages(prev => {
          const ids = new Set(prev.map(m => m.id));
          const newMsgs = r.data.data.filter(m => !ids.has(m.id));
          return [...prev, ...newMsgs].slice(-100); // garde les 100 derniers
        });
        setSince(new Date().toISOString());
      }
    } catch { /* */ }
  }, [slug, since]);

  useEffect(() => {
    if (!allowChat) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [allowChat, fetchMessages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length]);

  const sendMessage = async () => {
    if (!text.trim()) return;
    try {
      await axios.post(`${API_BASE}/public/live/${slug}/chat`, { content: text, guestName: guestName || undefined });
      setText('');
    } catch { /* */ }
  };

  if (!allowChat) return <Typography color="text.secondary" align="center" py={2}>Chat désactivé pour ce culte</Typography>;

  return (
    <Stack sx={{ height: 420 }}>
      {/* Pseudo invité */}
      {!guestName && (
        <TextField size="small" placeholder="Votre prénom pour le chat..." value={guestName}
          onChange={e => setGuestName(e.target.value)} sx={{ mb: 1 }} />
      )}
      {/* Messages */}
      <Box sx={{ flex: 1, overflowY: 'auto', bgcolor: '#f8f8f8', borderRadius: 1, p: 1, mb: 1 }}>
        {messages.length === 0 && (
          <Typography color="text.secondary" align="center" py={4} variant="body2">
            Soyez le premier à écrire dans le chat !
          </Typography>
        )}
        {messages.map(m => (
          <Box key={m.id} sx={{ mb: 1, p: 1, bgcolor: m.isPinned ? '#fff8e1' : 'white', borderRadius: 1, border: '1px solid #eee' }}>
            {m.isPinned && <Typography variant="caption" color="warning.main">📌 Message épinglé</Typography>}
            <Typography variant="caption" fontWeight={700} color="primary.main">
              {m.user ? `${m.user.firstName} ${m.user.lastName}` : m.guestName ?? 'Anonyme'}
            </Typography>
            <Typography variant="body2">{m.content}</Typography>
          </Box>
        ))}
        <div ref={bottomRef} />
      </Box>
      {/* Input */}
      <Stack direction="row" spacing={1}>
        <TextField size="small" fullWidth value={text} onChange={e => setText(e.target.value)}
          placeholder="Votre message..." multiline maxRows={3}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} />
        <IconButton color="primary" onClick={sendMessage} disabled={!text.trim()}><Send size={20} /></IconButton>
      </Stack>
    </Stack>
  );
}

// ─── Formulaire "Je suis nouveau" ─────────────────────────────────────────────

function VisitorDialog({ slug, onClose }: { slug: string; onClose: () => void }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(visitorSchema) });

  const onSubmit = async (data: unknown) => {
    await axios.post(`${API_BASE}/public/live/${slug}/visitor`, data);
    setSuccess(true);
  };

  if (success) return (
    <DialogContent>
      <Stack alignItems="center" spacing={2} py={3}>
        <CheckCircle size={48} color="green" />
        <Typography variant="h6" fontWeight={700} align="center">Bienvenue ! 🙏</Typography>
        <Typography color="text.secondary" align="center">Votre inscription a été enregistrée. Nous sommes ravis de vous accueillir !</Typography>
        <Button variant="contained" onClick={onClose}>Fermer</Button>
      </Stack>
    </DialogContent>
  );

  return (
    <DialogContent>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} pt={1}>
          <Stack direction="row" spacing={2}>
            <TextField label="Prénom *" fullWidth {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message as string} />
            <TextField label="Nom *" fullWidth {...register('lastName')} error={!!errors.lastName} helperText={errors.lastName?.message as string} />
          </Stack>
          <Controller name="gender" control={control} defaultValue="MALE" render={({ field }) => (
            <TextField select label="Genre" fullWidth {...field}>
              <MenuItem value="MALE">Homme</MenuItem>
              <MenuItem value="FEMALE">Femme</MenuItem>
            </TextField>
          )} />
          <TextField label="Téléphone" fullWidth type="tel" {...register('phone')} />
          <TextField label="Quartier / Ville" fullWidth {...register('neighborhood')} />
          <FormControlLabel control={<Checkbox defaultChecked {...register('wantsContact')} />} label="Je souhaite être recontacté(e)" />
          <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting}>
            Envoyer ma fiche
          </Button>
        </Stack>
      </Box>
    </DialogContent>
  );
}

// ─── Formulaire Prière ───────────────────────────────────────────────────────

function PrayerDialog({ slug, onClose }: { slug: string; onClose: () => void }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(prayerSchema) });

  const onSubmit = async (data: unknown) => {
    await axios.post(`${API_BASE}/public/live/${slug}/prayer`, data);
    setSuccess(true);
  };

  if (success) return (
    <DialogContent>
      <Stack alignItems="center" spacing={2} py={3}>
        <Heart size={48} color="red" />
        <Typography variant="h6" fontWeight={700} align="center">Demande reçue 🙏</Typography>
        <Typography color="text.secondary" align="center">Notre équipe de prière prend en charge votre demande.</Typography>
        <Button variant="contained" onClick={onClose}>Fermer</Button>
      </Stack>
    </DialogContent>
  );

  return (
    <DialogContent>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} pt={1}>
          <TextField label="Votre prénom (optionnel)" fullWidth {...register('firstName')} />
          <TextField label="Sujet de prière *" fullWidth multiline rows={3} {...register('prayerSubject')} error={!!errors.prayerSubject} helperText={errors.prayerSubject?.message as string} />
          <Controller name="confidentiality" control={control} defaultValue="TEAM" render={({ field }) => (
            <TextField select label="Confidentialité" fullWidth {...field}>
              <MenuItem value="TEAM">Équipe de prière</MenuItem>
              <MenuItem value="PASTOR">Pasteur seulement</MenuItem>
              <MenuItem value="ANONYMOUS">Anonyme</MenuItem>
            </TextField>
          )} />
          <FormControlLabel control={<Checkbox {...register('wantsContact')} />} label="Je souhaite être recontacté(e)" />
          <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting}>
            Envoyer ma demande
          </Button>
        </Stack>
      </Box>
    </DialogContent>
  );
}

// ─── Décision spirituelle ─────────────────────────────────────────────────────

function SalvationDialog({ slug, onClose }: { slug: string; onClose: () => void }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ resolver: zodResolver(salvationSchema) });

  const onSubmit = async (data: unknown) => {
    await axios.post(`${API_BASE}/public/live/${slug}/salvation`, data);
    setSuccess(true);
  };

  if (success) return (
    <DialogContent>
      <Stack alignItems="center" spacing={2} py={3}>
        <CheckCircle size={48} color="green" />
        <Typography variant="h6" fontWeight={700} align="center">Félicitations ! 🎉</Typography>
        <Typography color="text.secondary" align="center">
          Votre décision a été enregistrée. Un responsable vous contactera très bientôt pour vous accompagner.
        </Typography>
        <Button variant="contained" onClick={onClose}>Fermer</Button>
      </Stack>
    </DialogContent>
  );

  return (
    <DialogContent>
      <Stack spacing={1} mb={3} sx={{ bgcolor: '#f0f7ff', p: 2, borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Si vous souhaitez accepter Jésus-Christ comme Seigneur et Sauveur, remplissez ce formulaire. Un responsable vous contactera pour vous accompagner.
        </Typography>
      </Stack>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <TextField label="Votre prénom *" fullWidth {...register('firstName')} />
          <TextField label="Téléphone" fullWidth type="tel" {...register('phone')} />
          <FormControlLabel control={<Checkbox defaultChecked {...register('wantsContact')} />} label="Je souhaite être recontacté(e)" />
          <Button type="submit" variant="contained" fullWidth size="large" color="success" disabled={isSubmitting}>
            Confirmer ma décision ✝️
          </Button>
        </Stack>
      </Box>
    </DialogContent>
  );
}

// ─── Moment (CTA overlay) ────────────────────────────────────────────────────

function MomentBanner({ moment, slug, onClose }: { moment: LiveMoment; slug: string; onClose: () => void }) {
  const [dialog, setDialog] = useState<string | null>(null);

  const handleClick = async () => {
    try { await axios.post(`${API_BASE}/public/live/${slug}/moment/${moment.id}/click`); } catch { /* */ }
    if (moment.type === 'NEW_VISITOR') setDialog('visitor');
    else if (moment.type === 'PRAYER') setDialog('prayer');
    else if (moment.type === 'SALVATION_DECISION') setDialog('salvation');
    else if (moment.actionUrl) window.open(moment.actionUrl, '_blank');
  };

  return (
    <>
      <Paper sx={{ mx: 2, mb: 1, p: 2, borderRadius: 2, bgcolor: '#dc3545', color: 'white', cursor: 'pointer' }} onClick={handleClick}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack>
            <Typography fontWeight={700}>{moment.title}</Typography>
            {moment.message && <Typography variant="caption" sx={{ opacity: 0.9 }}>{moment.message}</Typography>}
          </Stack>
          {moment.buttonText && (
            <Button variant="outlined" size="small" sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', ml: 2, flexShrink: 0 }}>
              {moment.buttonText}
            </Button>
          )}
        </Stack>
      </Paper>

      <Dialog open={dialog === 'visitor'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>👋 Je suis nouveau</DialogTitle>
        <VisitorDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>
      <Dialog open={dialog === 'prayer'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>🙏 Demande de prière</DialogTitle>
        <PrayerDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>
      <Dialog open={dialog === 'salvation'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>✝️ Décision spirituelle</DialogTitle>
        <SalvationDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>
    </>
  );
}

// ─── COUNTDOWN ────────────────────────────────────────────────────────────────

function Countdown({ target }: { target: string }) {
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    const tick = () => {
      const diff = new Date(target).getTime() - Date.now();
      if (diff <= 0) { setRemaining('Bientôt...'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(`${h > 0 ? h + 'h ' : ''}${m}m ${s}s`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [target]);

  return (
    <Stack alignItems="center" spacing={1} py={4}>
      <Clock size={48} color="#dc3545" />
      <Typography variant="h4" fontWeight={700}>{remaining}</Typography>
      <Typography color="text.secondary">avant le début du culte</Typography>
    </Stack>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function LivePublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<LivePublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState(0);
  const [chatOpen, setChatOpen] = useState(true);
  const [dialog, setDialog] = useState<'visitor' | 'prayer' | 'salvation' | null>(null);
  const [snack, setSnack] = useState('');

  // Chargement initial
  useEffect(() => {
    if (!slug) return;
    axios.get<{ data: LivePublicData }>(`${API_BASE}/public/live/${slug}`)
      .then(r => setData(r.data.data))
      .catch(err => setError(err.response?.data?.code ?? 'NOT_FOUND'))
      .finally(() => setLoading(false));
  }, [slug]);

  // Refresh léger toutes les 30s pour mettre à jour le statut et les moments actifs
  useEffect(() => {
    if (!slug || !data) return;
    const t = setInterval(async () => {
      try {
        const r = await axios.get<{ data: LivePublicData }>(`${API_BASE}/public/live/${slug}`);
        setData(r.data.data);
      } catch { /* */ }
    }, 30000);
    return () => clearInterval(t);
  }, [slug, data]);

  if (loading) return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#0a0a0a' }}>
      <CircularProgress sx={{ color: 'white' }} />
    </Box>
  );

  if (error || !data) {
    const messages: Record<string, { title: string; body: string }> = {
      NOT_FOUND:        { title: 'Page introuvable', body: 'Ce live n\'existe pas.' },
      CAMPAIGN_INACTIVE:{ title: 'Live terminé', body: 'Ce culte est terminé. Retrouvez le replay plus bas.' },
    };
    const m = messages[error ?? ''] ?? messages.NOT_FOUND;
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8f9fa' }}>
        <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center', maxWidth: 400 }}>
          <Typography variant="h5" fontWeight={700} mb={1}>{m.title}</Typography>
          <Typography color="text.secondary">{m.body}</Typography>
        </Paper>
      </Box>
    );
  }

  const isLive     = data.status === 'LIVE';
  const isEnded    = data.status === 'ENDED';
  const isScheduled = ['SCHEDULED','READY','DRAFT'].includes(data.status);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0d0d0d', color: 'white' }}>
      {/* Header */}
      <Box sx={{ px: 2, py: 1.5, bgcolor: '#1a1a1a', borderBottom: '1px solid #333' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack>
            <Typography fontWeight={800} fontSize={18}>{data.tenant?.name ?? 'BrethrenApp'}</Typography>
            <Typography variant="caption" sx={{ opacity: 0.7 }}>{data.assembly?.name}</Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            {isLive && <Chip label="🔴 EN DIRECT" color="error" size="small" />}
            {isScheduled && <Chip label="📅 À venir" color="info" size="small" />}
            {isEnded && <Chip label="✅ Terminé" color="default" size="small" />}
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Users size={14} color="#aaa" />
              <Typography variant="caption" sx={{ opacity: 0.7 }}>{data.viewerCount}</Typography>
            </Stack>
          </Stack>
        </Stack>
      </Box>

      {/* Moment actif */}
      {data.activeMoment && (
        <MomentBanner moment={data.activeMoment} slug={slug} onClose={() => setData(d => d ? { ...d, activeMoment: null } : d)} />
      )}

      <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 0, md: 2 }, py: { xs: 0, md: 2 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start">

          {/* Colonne principale */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {/* Player ou countdown */}
            <Paper sx={{ borderRadius: { xs: 0, md: 2 }, overflow: 'hidden', bgcolor: '#000' }}>
              {isLive && (data.embedUrl || data.embedCode) ? (
                <VideoPlayer embedUrl={data.embedUrl} provider={data.provider} embedCode={data.embedCode} />
              ) : isScheduled && data.scheduledStartAt ? (
                <Box sx={{ p: 4 }}>
                  {data.thumbnailUrl && (
                    <Box component="img" src={data.thumbnailUrl} sx={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 1, mb: 2 }} />
                  )}
                  <Countdown target={data.scheduledStartAt} />
                </Box>
              ) : isEnded && data.replay ? (
                <VideoPlayer embedUrl={data.replay.videoUrl} provider={data.replay.provider ?? null} embedCode={null} />
              ) : (
                <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography color="grey.600">Vidéo non disponible</Typography>
                </Box>
              )}
            </Paper>

            {/* Titre */}
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="h6" fontWeight={700}>{data.title}</Typography>
              {data.description && <Typography variant="body2" sx={{ opacity: 0.7, mt: 0.5 }}>{data.description}</Typography>}
            </Box>

            {/* Boutons CTA */}
            <Stack direction="row" spacing={1} px={2} pb={2} flexWrap="wrap" gap={1}>
              {data.allowVisitorSignup && (
                <Button variant="outlined" size="small" startIcon={<UserPlus size={16} />}
                  sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
                  onClick={() => setDialog('visitor')}>
                  Je suis nouveau
                </Button>
              )}
              {data.allowPrayer && (
                <Button variant="outlined" size="small" startIcon={<Heart size={16} />}
                  sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
                  onClick={() => setDialog('prayer')}>
                  Demander la prière
                </Button>
              )}
              {data.allowSalvationDecision && (
                <Button variant="contained" size="small" color="success"
                  onClick={() => setDialog('salvation')}>
                  ✝️ Décision pour Christ
                </Button>
              )}
              {data.allowDonations && (
                <Button variant="outlined" size="small" startIcon={<HandCoins size={16} />}
                  sx={{ color: '#f4c430', borderColor: '#f4c430' }}>
                  Faire un don
                </Button>
              )}
              <IconButton size="small" sx={{ color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}
                onClick={() => { navigator.clipboard.writeText(window.location.href); setSnack('Lien copié !'); }}>
                <Share2 size={16} />
              </IconButton>
            </Stack>
          </Box>

          {/* Colonne chat (desktop) */}
          <Box sx={{ width: { xs: '100%', md: 360 }, display: { xs: 'none', md: 'block' } }}>
            <Paper sx={{ borderRadius: 2, bgcolor: '#1a1a1a', p: 2, height: '100%' }}>
              <Typography fontWeight={700} mb={2} sx={{ color: 'white' }}>
                💬 Chat en direct
                <Typography component="span" variant="caption" sx={{ ml: 1, opacity: 0.6 }}>
                  {data.chatCount} messages
                </Typography>
              </Typography>
              <ChatSection slug={slug} allowChat={data.allowChat && isLive} />
            </Paper>
          </Box>
        </Stack>

        {/* Chat mobile (collapse) */}
        <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 1 }}>
          <Button fullWidth variant="outlined" sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}
            startIcon={<MessageSquare size={16} />}
            endIcon={chatOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            onClick={() => setChatOpen(o => !o)}>
            Chat ({data.chatCount} messages)
          </Button>
          {chatOpen && (
            <Paper sx={{ borderRadius: 2, bgcolor: '#1a1a1a', p: 2, mt: 1 }}>
              <ChatSection slug={slug} allowChat={data.allowChat && isLive} />
            </Paper>
          )}
        </Box>
      </Box>

      {/* Dialogs */}
      <Dialog open={dialog === 'visitor'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1a1a1a', color: 'white' }}>👋 Je suis nouveau</DialogTitle>
        <VisitorDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>
      <Dialog open={dialog === 'prayer'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1a1a1a', color: 'white' }}>🙏 Demande de prière</DialogTitle>
        <PrayerDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>
      <Dialog open={dialog === 'salvation'} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: '#1a1a1a', color: 'white' }}>✝️ Décision spirituelle</DialogTitle>
        <SalvationDialog slug={slug} onClose={() => setDialog(null)} />
      </Dialog>

      <Snackbar open={!!snack} autoHideDuration={3000} onClose={() => setSnack('')} message={snack} />
    </Box>
  );
}
