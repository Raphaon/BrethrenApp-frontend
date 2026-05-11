'use client';

import { Box, Fade, LinearProgress, Typography } from '@mui/material';
import { useIsMutating } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';

function useMutating() {
  return useIsMutating() > 0;
}

/** Barre fine positionnée en haut de l'AppBar. Rendre en dehors du <Toolbar>. */
export function MutatingProgressBar() {
  const active = useMutating();
  return (
    <Fade in={active} unmountOnExit>
      <LinearProgress
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 10,
          bgcolor: 'rgba(220,53,69,0.12)',
          '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' },
        }}
      />
    </Fade>
  );
}

/** Chip textuel à insérer dans la <Toolbar>. */
export function MutatingChip() {
  const active = useMutating();
  return (
    <>
      <Fade in={active} unmountOnExit>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1.25,
            py: 0.4,
            borderRadius: 2,
            bgcolor: 'rgba(220,53,69,0.07)',
            border: '1px solid rgba(220,53,69,0.2)',
          }}
        >
          <Loader2
            size={13}
            style={{ color: '#dc3545', animation: 'spin 1s linear infinite', flexShrink: 0 }}
          />
          <Typography
            variant="caption"
            sx={{ color: 'primary.main', fontWeight: 600, fontSize: '0.72rem', whiteSpace: 'nowrap' }}
          >
            Enregistrement…
          </Typography>
        </Box>
      </Fade>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </>
  );
}
