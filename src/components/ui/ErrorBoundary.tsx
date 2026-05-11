'use client';

import React from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          minHeight="60vh"
          p={4}
        >
          <Paper
            elevation={0}
            sx={{
              p: 5,
              maxWidth: 480,
              textAlign: 'center',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                bgcolor: 'error.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2.5,
              }}
            >
              <AlertTriangle size={28} color="#d32f2f" />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Une erreur est survenue
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Cette section a rencontré un problème inattendu. Vous pouvez réessayer ou rafraîchir la page.
            </Typography>
            <Box display="flex" gap={1.5} justifyContent="center">
              <Button variant="outlined" size="small" onClick={this.handleReset}>
                Réessayer
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => window.location.reload()}
              >
                Rafraîchir la page
              </Button>
            </Box>
            {process.env.NODE_ENV !== 'production' && this.state.error && (
              <Box
                mt={3}
                p={2}
                bgcolor="grey.100"
                borderRadius={1}
                textAlign="left"
                sx={{ overflowX: 'auto' }}
              >
                <Typography variant="caption" component="pre" color="error.main" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {this.state.error.message}
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}
