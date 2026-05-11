'use client';

import React from 'react';
import * as Sentry from '@sentry/nextjs';
import { Box, Typography, Button, Paper } from '@mui/material';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  eventId: string | null;
  error: Error | null;
}

/**
 * ErrorBoundary global — capture les crashes React et les envoie à Sentry.
 * Affiche une UI de récupération à l'utilisateur.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, eventId: null, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, eventId: null, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Envoyer à Sentry avec le contexte React (componentStack)
    const eventId = Sentry.captureException(error, {
      contexts: {
        react: { componentStack: info.componentStack ?? '' },
      },
    });
    this.setState({ eventId });

    // Log local aussi pour le développement
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, eventId: null, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 3,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: 'center',
            maxWidth: 480,
            border: '1px solid',
            borderColor: 'error.light',
            borderRadius: 3,
          }}
        >
          <Box sx={{ color: 'error.main', mb: 2 }}>
            <AlertTriangle size={48} />
          </Box>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Une erreur est survenue
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            {this.state.error?.message ?? 'Erreur inattendue'}
          </Typography>
          {this.state.eventId && (
            <Typography variant="caption" color="text.disabled" display="block" mb={2}>
              Référence : {this.state.eventId}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 2 }}>
            <Button
              variant="contained"
              startIcon={<RefreshCw size={16} />}
              onClick={this.handleReset}
            >
              Réessayer
            </Button>
            <Button variant="outlined" onClick={() => window.location.href = '/'}>
              Accueil
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }
}
