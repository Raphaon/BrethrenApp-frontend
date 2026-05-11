'use client';

import { useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { ImageIcon, PlayCircle, Upload, X } from 'lucide-react';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { NewsMedia } from '@/types/publication.types';

interface UploadAsset {
  id: string;
  url: string;
  kind: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  originalName: string;
  mimeType: string;
}

interface Props {
  name: string;
  label?: string;
  maxFiles?: number;
}

function mediaTypeFromMime(mimeType: string): NewsMedia['type'] {
  return mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE';
}

export function NewsMediaUpload({ name, label = 'Images et videos', maxFiles = 10 }: Props) {
  const { control } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const current: NewsMedia[] = field.value ?? [];

        const handleFiles = async (files: FileList) => {
          if (current.length + files.length > maxFiles) {
            setError(`Maximum ${maxFiles} medias par actualite`);
            return;
          }

          const invalid = Array.from(files).find((file) => !file.type.startsWith('image/') && !file.type.startsWith('video/'));
          if (invalid) {
            setError(`"${invalid.name}" n'est pas une image ou une video.`);
            return;
          }

          setError('');
          setUploading(true);
          try {
            const uploaded: NewsMedia[] = [];
            for (const file of Array.from(files)) {
              const formData = new FormData();
              formData.append('file', file);
              const response = await api.post<ApiResponse<UploadAsset>>(E.upload.upload, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
              });
              uploaded.push({
                url: response.data.data.url,
                assetId: response.data.data.id,
                type: mediaTypeFromMime(response.data.data.mimeType),
                caption: '',
              });
            }
            field.onChange([...current, ...uploaded]);
          } catch {
            setError('Chargement impossible. Verifiez le format et la taille du fichier.');
          } finally {
            setUploading(false);
          }
        };

        const remove = (url: string) => field.onChange(current.filter((media) => media.url !== url));
        const updateCaption = (url: string, caption: string) =>
          field.onChange(current.map((media) => (media.url === url ? { ...media, caption } : media)));

        return (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1}>
              {label}
            </Typography>

            {uploading && <LinearProgress sx={{ mb: 1 }} />}
            {error && (
              <Typography variant="caption" color="error" display="block" mb={1}>
                {error}
              </Typography>
            )}

            <Stack spacing={1.5}>
              {current.map((media) => (
                <Box
                  key={media.url}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '88px 1fr auto',
                    gap: 1.5,
                    alignItems: 'center',
                    p: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    bgcolor: 'background.default',
                  }}
                >
                  <Box
                    sx={{
                      width: 88,
                      height: 64,
                      borderRadius: 1.5,
                      overflow: 'hidden',
                      bgcolor: 'action.hover',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {media.type === 'IMAGE' ? (
                      <Box component="img" src={media.url} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <PlayCircle size={28} />
                    )}
                  </Box>
                  <TextField
                    size="small"
                    label="Legende optionnelle"
                    value={media.caption ?? ''}
                    onChange={(event) => updateCaption(media.url, event.target.value)}
                  />
                  <IconButton aria-label="Retirer ce media" onClick={() => remove(media.url)}>
                    <X size={16} />
                  </IconButton>
                </Box>
              ))}
            </Stack>

            {current.length < maxFiles && (
              <Button
                sx={{ mt: 1.5 }}
                size="small"
                variant="outlined"
                startIcon={uploading ? <CircularProgress size={14} /> : <Upload size={14} />}
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
              >
                Ajouter image/video
              </Button>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
              multiple
              style={{ display: 'none' }}
              onChange={(event) => {
                if (event.target.files?.length) void handleFiles(event.target.files);
                event.target.value = '';
              }}
            />

            {current.length === 0 && (
              <Box display="flex" alignItems="center" gap={1} mt={1} color="text.secondary">
                <ImageIcon size={16} />
                <Typography variant="caption">Vous pouvez publier du texte seul, une image, une video ou une combinaison.</Typography>
              </Box>
            )}
          </Box>
        );
      }}
    />
  );
}
