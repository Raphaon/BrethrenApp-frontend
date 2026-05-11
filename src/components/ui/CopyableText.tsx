'use client';

import { Box, Typography, Tooltip, IconButton } from '@mui/material';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface CopyableTextProps {
  text: string;
  variant?: 'body1' | 'body2' | 'caption';
}

export function CopyableText({ text, variant = 'body2' }: CopyableTextProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box display="inline-flex" alignItems="center" gap={0.5}>
      <Typography variant={variant} fontFamily="monospace" component="span">
        {text}
      </Typography>
      <Tooltip title={copied ? 'Copié !' : 'Copier'}>
        <IconButton size="small" onClick={handleCopy} sx={{ p: 0.25 }}>
          {copied ? <Check size={12} color="green" /> : <Copy size={12} />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
