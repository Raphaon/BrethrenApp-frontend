'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import {
  Alert, Box, Button, Checkbox, CircularProgress, Divider, FormControlLabel,
  FormHelperText, MenuItem, Stack, TextField, Typography, Paper,
} from '@mui/material';
import { CheckCircle, Heart, Users, HandCoins, Calendar, Handshake, Phone } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { PublicPageData, CampaignType } from '@/types/portal.types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

const CAMPAIGN_ICONS: Record<CampaignType, React.ReactNode> = {
  DONATION:             <HandCoins size={28} />,
  VISITOR_REGISTRATION: <Users size={28} />,
  PRAYER_REQUEST:       <Heart size={28} />,
  EVENT_REGISTRATION:   <Calendar size={28} />,
  VOLUNTEER_SIGNUP:     <Handshake size={28} />,
  MINISTRY_JOIN:        <Users size={28} />,
  CONTACT_REQUEST:      <Phone size={28} />,
  CHECKIN:              <CheckCircle size={28} />,
  CUSTOM:               <Users size={28} />,
};

// ─── Formulaire Nouveau visiteur ──────────────────────────────────────────────
const visitorSchema = z.object({
  firstName:        z.string().min(1, 'Prénom requis'),
  lastName:         z.string().min(1, 'Nom requis'),
  gender:           z.enum(['MALE', 'FEMALE']),
  phone:            z.string().optional(),
  email:            z.string().email('Email invalide').optional().or(z.literal('')),
  neighborhood:     z.string().optional(),
  participationMode: z.enum(['PRESENTIEL', 'EN_LIGNE', 'EVENEMENT']).default('PRESENTIEL'),
  firstVisit:       z.boolean().default(true),
  heardAbout:       z.string().optional(),
  needsPrayer:      z.boolean().default(false),
  wantsContact:     z.boolean().default(true),
  consentToContact: z.boolean().default(true),
  notes:            z.string().optional(),
});

// ─── Formulaire Don ───────────────────────────────────────────────────────────
const donationSchema = z.object({
  firstName:   z.string().optional(),
  lastName:    z.string().optional(),
  phone:       z.string().optional(),
  email:       z.string().email('Email invalide').optional().or(z.literal('')),
  donationType: z.string().min(1, 'Type de don requis'),
  amount:      z.string().optional(),
  purpose:     z.string().optional(),
  anonymous:   z.boolean().default(false),
  notes:       z.string().optional(),
});

// ─── Formulaire Demande de prière ─────────────────────────────────────────────
const prayerSchema = z.object({
  firstName:       z.string().optional(),
  phone:           z.string().optional(),
  prayerSubject:   z.string().min(5, 'Sujet de prière requis'),
  urgency:         z.enum(['LOW', 'MEDIUM', 'HIGH']).default('LOW'),
  confidentiality: z.enum(['TEAM', 'PASTOR', 'ANONYMOUS']).default('TEAM'),
  wantsContact:    z.boolean().default(false),
});

// ─── Formulaire Inscription événement ────────────────────────────────────────
const eventSchema = z.object({
  firstName:  z.string().min(1, 'Prénom requis'),
  lastName:   z.string().min(1, 'Nom requis'),
  phone:      z.string().min(1, 'Téléphone requis'),
  email:      z.string().email('Email invalide').optional().or(z.literal('')),
  category:   z.string().optional(),
  guests:     z.string().optional(),
  notes:      z.string().optional(),
});

// ─── Formulaire Contact ───────────────────────────────────────────────────────
const contactSchema = z.object({
  firstName:     z.string().min(1, 'Prénom requis'),
  lastName:      z.string().optional(),
  phone:         z.string().min(1, 'Téléphone requis'),
  email:         z.string().email('Email invalide').optional().or(z.literal('')),
  subject:       z.string().min(2, 'Objet requis'),
  message:       z.string().min(5, 'Message requis'),
  preferredTime: z.string().optional(),
});

// ─── Formulaire Bénévolat ─────────────────────────────────────────────────────
const volunteerSchema = z.object({
  firstName:     z.string().min(1, 'Prénom requis'),
  lastName:      z.string().min(1, 'Nom requis'),
  phone:         z.string().min(1, 'Téléphone requis'),
  email:         z.string().email('Email invalide').optional().or(z.literal('')),
  skills:        z.string().optional(),
  availability:  z.string().optional(),
  domains:       z.string().optional(),
  notes:         z.string().optional(),
});

// ─── Layout commun des pages publiques ───────────────────────────────────────

function PublicPageLayout({
  pageData,
  children,
}: {
  pageData: PublicPageData;
  children: React.ReactNode;
}) {
  const { campaign, tenant } = pageData;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f8f9fa',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        py: { xs: 2, sm: 4 },
        px: 2,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 520 }}>
        {/* En-tête organisation */}
        <Paper elevation={0} sx={{ p: 3, mb: 2, borderRadius: 3, textAlign: 'center', bgcolor: '#dc3545', color: '#fff' }}>
          {tenant?.logo && (
            <Box component="img" src={tenant.logo} alt={tenant.name} sx={{ height: 48, mb: 1, borderRadius: 1 }} />
          )}
          <Typography variant="h6" fontWeight={700}>{tenant?.name ?? 'BrethrenApp'}</Typography>
        </Paper>

        {/* Carte du formulaire */}
        <Paper elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {/* Header campagne */}
          <Box sx={{ bgcolor: 'primary.lighter', p: 3, textAlign: 'center' }}>
            <Box sx={{ color: 'primary.main', mb: 1 }}>{CAMPAIGN_ICONS[campaign.type]}</Box>
            <Typography variant="h5" fontWeight={700}>{campaign.title}</Typography>
            {campaign.description && (
              <Typography variant="body2" color="text.secondary" mt={0.5}>{campaign.description}</Typography>
            )}
          </Box>
          <Divider />
          <Box sx={{ p: { xs: 2, sm: 3 } }}>{children}</Box>
        </Paper>

        {/* Footer */}
        <Typography variant="caption" color="text.secondary" align="center" display="block" mt={2}>
          Propulsé par BrethrenApp · Vos données sont protégées
        </Typography>
      </Box>
    </Box>
  );
}

// ─── Formulaires par type ─────────────────────────────────────────────────────

function VisitorForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(visitorSchema),
  });

  const onSubmit = async (data: unknown) => {
    await axios.post(`${API_BASE}/public/p/${slug}/submit`, data);
    setSuccess(true);
  };

  if (success) return <SuccessMessage campaignType={campaign.type} />;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Prénom *" fullWidth {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message as string} />
          <TextField label="Nom *" fullWidth {...register('lastName')} error={!!errors.lastName} helperText={errors.lastName?.message as string} />
        </Stack>

        <Controller
          name="gender"
          control={control}
          defaultValue="MALE"
          render={({ field }) => (
            <TextField select label="Genre *" fullWidth {...field}>
              <MenuItem value="MALE">Homme</MenuItem>
              <MenuItem value="FEMALE">Femme</MenuItem>
            </TextField>
          )}
        />

        <TextField label="Téléphone" fullWidth type="tel" {...register('phone')} />
        <TextField label="Email" fullWidth type="email" {...register('email')} />
        <TextField label="Quartier / Ville" fullWidth {...register('neighborhood')} />

        <Controller
          name="participationMode"
          control={control}
          defaultValue="PRESENTIEL"
          render={({ field }) => (
            <TextField select label="Mode de participation" fullWidth {...field}>
              <MenuItem value="PRESENTIEL">Présentiel</MenuItem>
              <MenuItem value="EN_LIGNE">En ligne</MenuItem>
              <MenuItem value="EVENEMENT">Événement</MenuItem>
            </TextField>
          )}
        />

        <TextField label="Comment avez-vous connu l'église ?" fullWidth {...register('heardAbout')} />

        <FormControlLabel control={<Checkbox {...register('needsPrayer')} />} label="J'ai besoin de prière" />
        <FormControlLabel control={<Checkbox defaultChecked {...register('wantsContact')} />} label="Je souhaite être recontacté(e)" />
        <FormControlLabel
          control={<Checkbox defaultChecked {...register('consentToContact')} />}
          label="J'accepte d'être contacté via WhatsApp ou SMS"
        />

        <TextField label="Notes / Commentaires" fullWidth multiline rows={2} {...register('notes')} />

        <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Envoyer ma fiche'}
        </Button>
      </Stack>
    </Box>
  );
}

function DonationForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, watch, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(donationSchema),
  });

  const isAnonymous = watch('anonymous');
  const onSubmit = async (data: unknown) => { await axios.post(`${API_BASE}/public/p/${slug}/submit`, data); setSuccess(true); };

  if (success) return <SuccessMessage campaignType={campaign.type} />;

  const donationTypes = ['Offrande générale', 'Dîme', 'Offrande spéciale', 'Projet de construction', 'Mission', 'Aide sociale', 'Participation libre'];

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Controller
          name="donationType"
          control={control}
          render={({ field }) => (
            <TextField select label="Type de don *" fullWidth {...field} error={!!errors.donationType}>
              {donationTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          )}
        />

        <TextField
          label="Montant (optionnel)"
          fullWidth
          type="number"
          inputProps={{ min: 0 }}
          {...register('amount')}
          InputProps={{ endAdornment: <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>XAF</Typography> }}
        />

        <TextField label="Motif / Affectation" fullWidth {...register('purpose')} />

        <FormControlLabel control={<Checkbox {...register('anonymous')} />} label="Don anonyme" />

        {!isAnonymous && (
          <>
            <Stack direction="row" spacing={2}>
              <TextField label="Prénom" fullWidth {...register('firstName')} />
              <TextField label="Nom" fullWidth {...register('lastName')} />
            </Stack>
            <TextField label="Téléphone" fullWidth type="tel" {...register('phone')} />
            <TextField label="Email" fullWidth type="email" {...register('email')} />
          </>
        )}

        <TextField label="Notes" fullWidth multiline rows={2} {...register('notes')} />

        <Button type="submit" variant="contained" size="large" fullWidth color="success" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Confirmer mon don'}
        </Button>
      </Stack>
    </Box>
  );
}

function PrayerForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(prayerSchema),
  });

  const onSubmit = async (data: unknown) => { await axios.post(`${API_BASE}/public/p/${slug}/submit`, data); setSuccess(true); };

  if (success) return <SuccessMessage campaignType={campaign.type} />;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <TextField label="Prénom (optionnel)" fullWidth {...register('firstName')} />
        <TextField label="Téléphone (optionnel)" fullWidth type="tel" {...register('phone')} />

        <TextField
          label="Sujet de prière *"
          fullWidth
          multiline
          rows={4}
          {...register('prayerSubject')}
          error={!!errors.prayerSubject}
          helperText={(errors.prayerSubject?.message as string) ?? 'Décrivez votre demande de prière'}
        />

        <Controller
          name="urgency"
          control={control}
          defaultValue="LOW"
          render={({ field }) => (
            <TextField select label="Niveau d'urgence" fullWidth {...field}>
              <MenuItem value="LOW">Normal</MenuItem>
              <MenuItem value="MEDIUM">Urgent</MenuItem>
              <MenuItem value="HIGH">Très urgent</MenuItem>
            </TextField>
          )}
        />

        <Controller
          name="confidentiality"
          control={control}
          defaultValue="TEAM"
          render={({ field }) => (
            <TextField select label="Confidentialité" fullWidth {...field}>
              <MenuItem value="TEAM">Équipe de prière</MenuItem>
              <MenuItem value="PASTOR">Pasteur uniquement</MenuItem>
              <MenuItem value="ANONYMOUS">Anonyme</MenuItem>
            </TextField>
          )}
        />

        <FormControlLabel control={<Checkbox {...register('wantsContact')} />} label="Je souhaite être recontacté(e)" />

        <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Envoyer ma demande'}
        </Button>
      </Stack>
    </Box>
  );
}

function EventRegistrationForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(eventSchema) });
  const onSubmit = async (data: unknown) => { await axios.post(`${API_BASE}/public/p/${slug}/submit`, data); setSuccess(true); };
  if (success) return <SuccessMessage campaignType={campaign.type} />;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Prénom *" fullWidth {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message as string} />
          <TextField label="Nom *" fullWidth {...register('lastName')} error={!!errors.lastName} helperText={errors.lastName?.message as string} />
        </Stack>
        <TextField label="Téléphone *" fullWidth type="tel" {...register('phone')} error={!!errors.phone} helperText={errors.phone?.message as string} />
        <TextField label="Email" fullWidth type="email" {...register('email')} />
        <TextField label="Catégorie (adulte, jeune, enfant…)" fullWidth {...register('category')} />
        <TextField label="Nombre d'accompagnants" fullWidth type="number" inputProps={{ min: 0 }} {...register('guests')} />
        <TextField label="Notes" fullWidth multiline rows={2} {...register('notes')} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Confirmer mon inscription'}
        </Button>
      </Stack>
    </Box>
  );
}

function ContactForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(contactSchema) });
  const onSubmit = async (data: unknown) => { await axios.post(`${API_BASE}/public/p/${slug}/submit`, data); setSuccess(true); };
  if (success) return <SuccessMessage campaignType={campaign.type} />;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Prénom *" fullWidth {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message as string} />
          <TextField label="Nom" fullWidth {...register('lastName')} />
        </Stack>
        <TextField label="Téléphone *" fullWidth type="tel" {...register('phone')} error={!!errors.phone} helperText={errors.phone?.message as string} />
        <TextField label="Email" fullWidth type="email" {...register('email')} />
        <TextField label="Objet *" fullWidth {...register('subject')} error={!!errors.subject} helperText={errors.subject?.message as string} />
        <TextField label="Message *" fullWidth multiline rows={4} {...register('message')} error={!!errors.message} helperText={errors.message?.message as string} />
        <TextField label="Disponibilités / Horaires préférés" fullWidth {...register('preferredTime')} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Envoyer ma demande'}
        </Button>
      </Stack>
    </Box>
  );
}

function VolunteerForm({ slug, campaign }: { slug: string; campaign: PublicPageData['campaign'] }) {
  const [success, setSuccess] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(volunteerSchema) });
  const onSubmit = async (data: unknown) => { await axios.post(`${API_BASE}/public/p/${slug}/submit`, data); setSuccess(true); };
  if (success) return <SuccessMessage campaignType={campaign.type} />;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Prénom *" fullWidth {...register('firstName')} error={!!errors.firstName} helperText={errors.firstName?.message as string} />
          <TextField label="Nom *" fullWidth {...register('lastName')} error={!!errors.lastName} helperText={errors.lastName?.message as string} />
        </Stack>
        <TextField label="Téléphone *" fullWidth type="tel" {...register('phone')} error={!!errors.phone} helperText={errors.phone?.message as string} />
        <TextField label="Email" fullWidth type="email" {...register('email')} />
        <TextField label="Domaines de service (chorale, accueil, jeunesse…)" fullWidth {...register('domains')} />
        <TextField label="Compétences particulières" fullWidth {...register('skills')} />
        <TextField label="Disponibilités" fullWidth {...register('availability')} />
        <TextField label="Notes" fullWidth multiline rows={2} {...register('notes')} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Envoyer ma candidature'}
        </Button>
      </Stack>
    </Box>
  );
}

function SuccessMessage({ campaignType }: { campaignType: CampaignType }) {
  const messages: Record<CampaignType, { title: string; body: string }> = {
    VISITOR_REGISTRATION: { title: 'Bienvenue !', body: 'Votre fiche a bien été reçue. Nous vous contacterons très bientôt.' },
    DONATION:             { title: 'Merci pour votre don !', body: 'Que Dieu bénisse votre générosité.' },
    PRAYER_REQUEST:       { title: 'Demande reçue !', body: 'Notre équipe de prière prendra soin de votre demande.' },
    EVENT_REGISTRATION:   { title: 'Inscription confirmée !', body: 'Vous êtes inscrit(e). À bientôt !' },
    VOLUNTEER_SIGNUP:     { title: 'Candidature reçue !', body: 'Merci pour votre engagement. Nous vous contacterons.' },
    MINISTRY_JOIN:        { title: 'Demande reçue !', body: 'Votre demande d\'adhésion a été transmise.' },
    CONTACT_REQUEST:      { title: 'Message reçu !', body: 'Nous vous répondrons dans les meilleurs délais.' },
    CHECKIN:              { title: 'Check-in enregistré !', body: 'Votre présence a été enregistrée.' },
    CUSTOM:               { title: 'Formulaire soumis !', body: 'Votre réponse a bien été reçue. Merci.' },
  };

  const m = messages[campaignType] ?? messages.CUSTOM;

  return (
    <Stack alignItems="center" spacing={2} py={2}>
      <Box sx={{ p: 2, bgcolor: 'success.lighter', borderRadius: '50%', color: 'success.main' }}>
        <CheckCircle size={40} />
      </Box>
      <Typography variant="h5" fontWeight={700} align="center">{m.title}</Typography>
      <Typography color="text.secondary" align="center">{m.body}</Typography>
    </Stack>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [pageData, setPageData] = useState<PublicPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    axios
      .get<{ data: PublicPageData }>(`${API_BASE}/public/p/${slug}`)
      .then(r => setPageData(r.data.data))
      .catch(err => {
        const code = err.response?.data?.code;
        if (code === 'LINK_EXPIRED') setError('expired');
        else if (code === 'LINK_DISABLED' || code === 'CAMPAIGN_INACTIVE') setError('inactive');
        else setError('not_found');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !pageData) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8f9fa' }}>
        <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center', maxWidth: 400 }}>
          {error === 'expired' ? (
            <>
              <Typography variant="h5" fontWeight={700} mb={1}>Lien expiré</Typography>
              <Typography color="text.secondary">Ce lien a expiré. Contactez l'organisation pour en obtenir un nouveau.</Typography>
            </>
          ) : error === 'inactive' ? (
            <>
              <Typography variant="h5" fontWeight={700} mb={1}>Campagne terminée</Typography>
              <Typography color="text.secondary">Cette campagne n'est plus active.</Typography>
            </>
          ) : (
            <>
              <Typography variant="h5" fontWeight={700} mb={1}>Page introuvable</Typography>
              <Typography color="text.secondary">Ce lien n'existe pas ou a été supprimé.</Typography>
            </>
          )}
        </Paper>
      </Box>
    );
  }

  const formProps = { slug, campaign: pageData.campaign };

  const FormComponent: Record<CampaignType, React.ReactNode> = {
    VISITOR_REGISTRATION: <VisitorForm {...formProps} />,
    DONATION:             <DonationForm {...formProps} />,
    PRAYER_REQUEST:       <PrayerForm {...formProps} />,
    EVENT_REGISTRATION:   <EventRegistrationForm {...formProps} />,
    VOLUNTEER_SIGNUP:     <VolunteerForm {...formProps} />,
    MINISTRY_JOIN:        <ContactForm {...formProps} />,
    CONTACT_REQUEST:      <ContactForm {...formProps} />,
    CHECKIN:              <VisitorForm {...formProps} />,
    CUSTOM:               <ContactForm {...formProps} />,
  };

  return (
    <PublicPageLayout pageData={pageData}>
      {FormComponent[pageData.campaign.type] ?? <ContactForm {...formProps} />}
    </PublicPageLayout>
  );
}
