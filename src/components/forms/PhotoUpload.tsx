'use client';

import { useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Box, Avatar, IconButton, Typography, CircularProgress, Tooltip } from '@mui/material';
import { Camera, X } from 'lucide-react';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';

interface Props {
  name: string;
  label?: string;
  size?: number;
}

export function PhotoUpload({ name, label = 'Photo', size = 96 }: Props) {
  const { control } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const handleFile = async (file: File) => {
          setError('');
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setError('Format invalide. Utilisez JPG, PNG ou WEBP.');
            return;
          }
          if (file.size > 5 * 1024 * 1024) {
            setError('Fichier trop volumineux (max 5 Mo).');
            return;
          }
          setUploading(true);
          try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post<ApiResponse<{ url: string }>>(E.upload.upload, formData, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            field.onChange(res.data.data.url);
          } catch {
            setError('Échec du chargement. Réessayez.');
          } finally {
            setUploading(false);
          }
        };

        return (
          <Box display="flex" flexDirection="column" alignItems="flex-start" gap={0.5}>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
            <Box display="flex" alignItems="center" gap={2}>
              <Box position="relative" sx={{ width: size, height: size }}>
                <Avatar
                  src={field.value ?? undefined}
                  sx={{ width: size, height: size, cursor: 'pointer', border: '2px dashed', borderColor: 'divider' }}
                  onClick={() => inputRef.current?.click()}
                >
                  {!field.value && <Camera size={size / 3} opacity={0.4} />}
                </Avatar>
                {uploading && (
                  <Box
                    position="absolute"
                    top={0}
                    right={0}
                    bottom={0}
                    left={0}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    sx={{ bgcolor: 'rgba(0,0,0,0.4)', borderRadius: '50%' }}
                  >
                    <CircularProgress size={24} sx={{ color: 'white' }} />
                  </Box>
                )}
                {field.value && !uploading && (
                  <Tooltip title="Supprimer la photo">
                    <IconButton
                      size="small"
                      sx={{ position: 'absolute', top: -4, right: -4, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}
                      onClick={() => field.onChange(null)}
                    >
                      <X size={12} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
              <Box>
                <Typography
                  variant="body2"
                  color="primary"
                  sx={{ cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => inputRef.current?.click()}
                >
                  {field.value ? 'Changer la photo' : 'Choisir une photo'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  JPG, PNG ou WEBP · 5 Mo max
                </Typography>
              </Box>
            </Box>
            {error && <Typography variant="caption" color="error">{error}</Typography>}
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = '';
              }}
            />
          </Box>
        );
      }}
    />
  );
}
