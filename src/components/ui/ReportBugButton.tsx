'use client';

import { useState, useCallback } from 'react';
import {
  Fab, Drawer, Box, Typography, TextField, MenuItem,
  Button, Chip, Stack, IconButton, CircularProgress,
  Alert, Divider, Tooltip, LinearProgress,
} from '@mui/material';
import BugReportIcon from '@mui/icons-material/BugReport';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { useAuthStore } from '@/store/authStore';
import { useCreateReport, type CreateReportDto } from '@/features/user-reports/hooks/useCreateReport';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';

// ─── Données de référence ────────────────────────────────────────────────────

const APP_MODULES = [
  { value: 'Authentification',    label: 'Authentification / Connexion' },
  { value: 'Membres',             label: 'Membres' },
  { value: 'Assemblées',          label: 'Assemblées' },
  { value: 'Districts',           label: 'Districts' },
  { value: 'Régions',             label: 'Régions' },
  { value: 'Pasteurs',            label: 'Pasteurs' },
  { value: 'Visiteurs',           label: 'Nouveaux visiteurs / Parcours' },
  { value: 'Événements',          label: 'Événements' },
  { value: 'Annonces',            label: 'Annonces' },
  { value: 'Circulaires',         label: 'Circulaires' },
  { value: 'Transferts',          label: 'Transferts de membres' },
  { value: 'Donations',           label: 'Dons & Finances' },
  { value: 'Boutique',            label: 'Boutique / Commandes' },
  { value: 'Statistiques',        label: 'Statistiques & Rapports' },
  { value: 'Calendrier',          label: 'Calendrier' },
  { value: 'Conversations',       label: 'Messagerie / Conversations' },
  { value: 'Notifications',       label: 'Notifications' },
  { value: 'Ministères',          label: 'Ministères & Groupes' },
  { value: 'Affectations',        label: 'Affectations de service' },
  { value: 'Utilisateurs',        label: 'Utilisateurs & Rôles' },
  { value: 'Profil',              label: 'Mon profil' },
  { value: 'Autre',               label: 'Autre / Non listé' },
];

const APP_ACTIONS = [
  { value: 'Créer / Ajouter',     label: 'Créer / Ajouter' },
  { value: 'Modifier / Éditer',   label: 'Modifier / Éditer' },
  { value: 'Supprimer',           label: 'Supprimer' },
  { value: 'Rechercher / Filtrer', label: 'Rechercher / Filtrer' },
  { value: 'Afficher / Consulter', label: 'Afficher / Consulter' },
  { value: 'Télécharger / Exporter', label: 'Télécharger / Exporter' },
  { value: 'Connexion / Déconnexion', label: 'Connexion / Déconnexion' },
  { value: 'Navigation',           label: 'Navigation entre les pages' },
  { value: 'Formulaire',           label: 'Soumission de formulaire' },
  { value: 'Chargement',           label: 'Chargement / Performance' },
  { value: 'Autre',                label: 'Autre' },
];

const SEVERITIES: Array<{ value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; label: string; color: string; desc: string }> = [
  { value: 'LOW',      label: 'Mineur',    color: '#6b7280', desc: 'Gène légère, contournement possible' },
  { value: 'MEDIUM',   label: 'Modéré',    color: '#2563eb', desc: 'Fonctionnalité affectée' },
  { value: 'HIGH',     label: 'Important', color: '#d97706', desc: 'Impact significatif sur l\'usage' },
  { value: 'CRITICAL', label: 'Bloquant',  color: '#dc2626', desc: 'Impossible de continuer à travailler' },
];

// ─── Formulaire vide ─────────────────────────────────────────────────────────

const EMPTY_FORM: CreateReportDto & { severity: string } = {
  appModule:        '',
  appAction:        '',
  pageUrl:          null,
  expectedBehavior: '',
  actualBehavior:   '',
  additionalInfo:   '',
  screenshotUrl:    null,
  severity:         'MEDIUM',
};

// ─── Composant principal ──────────────────────────────────────────────────────

export function ReportBugButton() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { mutate: createReport, isPending } = useCreateReport();

  // Capturer l'URL courante à l'ouverture
  const handleOpen = useCallback(() => {
    setForm({ ...EMPTY_FORM, pageUrl: typeof window !== 'undefined' ? window.location.href : null });
    setErrors({});
    setSubmitted(false);
    setUploadError(null);
    setUploadProgress(null);
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    if (!isPending) setOpen(false);
  }, [isPending]);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  // Upload screenshot via l'API existante
  const handleScreenshot = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setUploadError('Image trop lourde (max 5 Mo)'); return; }
    if (!file.type.startsWith('image/')) { setUploadError('Seules les images sont acceptées'); return; }

    setUploadError(null);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post<ApiResponse<{ url: string }>>(E.upload.upload, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (p) => setUploadProgress(Math.round((p.loaded * 100) / (p.total ?? 1))),
      });
      setForm((prev) => ({ ...prev, screenshotUrl: res.data.data.url }));
    } catch {
      setUploadError('Échec du téléversement. Réessayez.');
    } finally {
      setUploadProgress(null);
    }
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.appModule)        e.appModule        = 'Sélectionnez un module';
    if (!form.appAction)        e.appAction        = 'Sélectionnez une action';
    if (form.expectedBehavior.trim().length < 10) e.expectedBehavior = 'Minimum 10 caractères';
    if (form.actualBehavior.trim().length < 10)   e.actualBehavior   = 'Minimum 10 caractères';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = useCallback(() => {
    if (!validate()) return;
    createReport(
      {
        appModule:        form.appModule,
        appAction:        form.appAction,
        pageUrl:          form.pageUrl,
        expectedBehavior: form.expectedBehavior.trim(),
        actualBehavior:   form.actualBehavior.trim(),
        additionalInfo:   form.additionalInfo?.trim() || null,
        screenshotUrl:    form.screenshotUrl,
        severity:         form.severity as CreateReportDto['severity'],
      },
      {
        onSuccess: () => setSubmitted(true),
      }
    );
  }, [form, createReport]);

  // Ne pas afficher si non connecté
  if (!isAuthenticated) return null;

  return (
    <>
      {/* ─── Bouton flottant ─────────────────────────────────────────────── */}
      <Tooltip title="Signaler un problème" placement="left">
        <Fab
          size="medium"
          onClick={handleOpen}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1200,
            bgcolor: 'error.main',
            color: 'white',
            '&:hover': { bgcolor: 'error.dark' },
            boxShadow: 4,
          }}
        >
          <BugReportIcon />
        </Fab>
      </Tooltip>

      {/* ─── Drawer latéral ──────────────────────────────────────────────── */}
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 0 } }}
      >
        {/* En-tête */}
        <Box sx={{ px: 3, py: 2, bgcolor: 'error.main', color: 'white', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <BugReportIcon />
          <Box flex={1}>
            <Typography variant="h6" fontWeight={700} lineHeight={1.2}>Signaler un problème</Typography>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>Votre retour nous aide à améliorer l'application</Typography>
          </Box>
          <IconButton onClick={handleClose} sx={{ color: 'white' }} disabled={isPending}>
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Corps */}
        <Box sx={{ p: 3, overflowY: 'auto', height: '100%' }}>

          {/* ─── Succès ─── */}
          {submitted ? (
            <Box textAlign="center" py={6}>
              <Typography fontSize={48}>✅</Typography>
              <Typography variant="h6" fontWeight={700} mt={2}>Signalement envoyé !</Typography>
              <Typography color="text.secondary" mt={1} mb={4}>
                Merci pour votre retour. Nous analyserons le problème et travaillerons à le corriger.
              </Typography>
              <Button variant="outlined" onClick={() => { setSubmitted(false); handleClose(); }}>
                Fermer
              </Button>
              <Button variant="text" sx={{ ml: 1 }} onClick={() => { setSubmitted(false); setForm({ ...EMPTY_FORM, pageUrl: typeof window !== 'undefined' ? window.location.href : null }); }}>
                Nouveau signalement
              </Button>
            </Box>
          ) : (
            <Stack spacing={3}>

              {/* ─── Sévérité ─── */}
              <Box>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>
                  Niveau de gravité
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {SEVERITIES.map((s) => (
                    <Chip
                      key={s.value}
                      label={s.label}
                      onClick={() => setForm((prev) => ({ ...prev, severity: s.value }))}
                      variant={form.severity === s.value ? 'filled' : 'outlined'}
                      sx={{
                        borderColor: s.color,
                        color: form.severity === s.value ? 'white' : s.color,
                        bgcolor: form.severity === s.value ? s.color : 'transparent',
                        fontWeight: 600,
                        '&:hover': { bgcolor: s.color, color: 'white', opacity: 0.9 },
                      }}
                    />
                  ))}
                </Stack>
                <Typography variant="caption" color="text.secondary" mt={0.5} display="block">
                  {SEVERITIES.find((s) => s.value === form.severity)?.desc}
                </Typography>
              </Box>

              <Divider />

              {/* ─── Module & Action ─── */}
              <Stack spacing={2}>
                <TextField
                  select
                  label="Module concerné *"
                  value={form.appModule}
                  onChange={set('appModule')}
                  error={!!errors.appModule}
                  helperText={errors.appModule ?? 'Dans quelle section se trouve le problème ?'}
                  fullWidth
                  size="small"
                >
                  {APP_MODULES.map((m) => (
                    <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Action effectuée *"
                  value={form.appAction}
                  onChange={set('appAction')}
                  error={!!errors.appAction}
                  helperText={errors.appAction ?? 'Que faisiez-vous au moment du problème ?'}
                  fullWidth
                  size="small"
                >
                  {APP_ACTIONS.map((a) => (
                    <MenuItem key={a.value} value={a.value}>{a.label}</MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Divider />

              {/* ─── Descriptions ─── */}
              <Stack spacing={2}>
                <TextField
                  label="Comportement attendu *"
                  placeholder="Ex : Après avoir cliqué sur Enregistrer, le membre devrait apparaître dans la liste."
                  value={form.expectedBehavior}
                  onChange={set('expectedBehavior')}
                  error={!!errors.expectedBehavior}
                  helperText={errors.expectedBehavior ?? 'Décrivez ce qui devrait normalement se passer.'}
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                />

                <TextField
                  label="Comportement constaté *"
                  placeholder="Ex : Un message d'erreur rouge s'affiche et le formulaire se vide."
                  value={form.actualBehavior}
                  onChange={set('actualBehavior')}
                  error={!!errors.actualBehavior}
                  helperText={errors.actualBehavior ?? 'Décrivez exactement ce qui s\'est passé.'}
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                />

                <TextField
                  label="Informations complémentaires"
                  placeholder="Étapes pour reproduire, fréquence du problème, navigateur utilisé…"
                  value={form.additionalInfo ?? ''}
                  onChange={set('additionalInfo')}
                  fullWidth
                  multiline
                  rows={2}
                  size="small"
                  helperText="Optionnel — tout détail supplémentaire est utile."
                />
              </Stack>

              {/* ─── Screenshot ─── */}
              <Box>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>
                  Capture d'écran <Typography component="span" variant="caption" color="text.secondary">(optionnel)</Typography>
                </Typography>

                {form.screenshotUrl ? (
                  <Box sx={{ position: 'relative', display: 'inline-block' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.screenshotUrl}
                      alt="Screenshot"
                      style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, border: '1px solid #e5e7eb', objectFit: 'contain' }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => setForm((prev) => ({ ...prev, screenshotUrl: null }))}
                      sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'error.main', color: 'white', '&:hover': { bgcolor: 'error.dark' }, width: 24, height: 24 }}
                    >
                      <CloseIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                ) : (
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={uploadProgress !== null ? <CircularProgress size={16} /> : <AttachFileIcon />}
                    disabled={uploadProgress !== null}
                    size="small"
                    sx={{ borderStyle: 'dashed' }}
                  >
                    {uploadProgress !== null ? `Téléversement ${uploadProgress}%` : 'Joindre une image'}
                    <input type="file" accept="image/*" hidden onChange={handleScreenshot} />
                  </Button>
                )}

                {uploadProgress !== null && (
                  <LinearProgress variant="determinate" value={uploadProgress} sx={{ mt: 1, borderRadius: 1 }} />
                )}
                {uploadError && (
                  <Alert severity="error" sx={{ mt: 1, py: 0 }}>{uploadError}</Alert>
                )}
              </Box>

              {/* ─── URL capturée ─── */}
              {form.pageUrl && (
                <Alert severity="info" sx={{ py: 0.5, fontSize: 12 }}>
                  Page capturée : <strong style={{ wordBreak: 'break-all' }}>{form.pageUrl}</strong>
                </Alert>
              )}

              {/* ─── Bouton envoi ─── */}
              <Button
                variant="contained"
                color="error"
                size="large"
                fullWidth
                startIcon={isPending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                onClick={handleSubmit}
                disabled={isPending || uploadProgress !== null}
                sx={{ fontWeight: 700, py: 1.5 }}
              >
                {isPending ? 'Envoi en cours…' : 'Envoyer le signalement'}
              </Button>

            </Stack>
          )}
        </Box>
      </Drawer>
    </>
  );
}
