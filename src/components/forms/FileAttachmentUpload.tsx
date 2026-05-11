'use client';

import { useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Box, Button, Chip, CircularProgress, Typography, LinearProgress,
} from '@mui/material';
import { Paperclip, X, FileText, FileImage } from 'lucide-react';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

interface UploadAsset { url: string; originalName: string; mimeType: string }

interface Props {
  name: string;
  label?: string;
  accept?: string;
  maxFiles?: number;
}

function fileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return <FileImage size={14} />;
  return <FileText size={14} />;
}

function fileName(url: string) {
  return decodeURIComponent(url.split('/').pop() ?? url).slice(0, 40);
}

export function FileAttachmentUpload({ name, label = 'Pièces jointes', accept = '.pdf,.doc,.docx,.jpg,.png', maxFiles = 5 }: Props) {
  const { control } = useFormContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const current: string[] = field.value ?? [];

        const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

        const handleFiles = async (files: FileList) => {
          if (current.length + files.length > maxFiles) {
            setError(`Maximum ${maxFiles} fichiers`);
            return;
          }
          const oversized = Array.from(files).find((f) => f.size > MAX_FILE_SIZE);
          if (oversized) {
            setError(`"${oversized.name}" dépasse la taille maximale de 10 Mo.`);
            return;
          }
          const invalid = Array.from(files).find((f) => !ALLOWED_TYPES.includes(f.type));
          if (invalid) {
            setError(`"${invalid.name}" : format non autorisé (PDF, DOC, DOCX, JPG, PNG uniquement).`);
            return;
          }
          setError('');
          setUploading(true);
          try {
            const uploaded: string[] = [];
            for (const file of Array.from(files)) {
              const formData = new FormData();
              formData.append('file', file);
              const res = await api.post<{ success: boolean; data: UploadAsset }>(E.upload.upload, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
              });
              uploaded.push(res.data.data.url);
            }
            field.onChange([...current, ...uploaded]);
          } catch {
            setError('Échec du chargement. Vérifiez le type et la taille des fichiers.');
          } finally {
            setUploading(false);
          }
        };

        const remove = (url: string) => field.onChange(current.filter((u) => u !== url));

        return (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>{label}</Typography>
            <Box display="flex" flexWrap="wrap" gap={1} mb={1}>
              {current.map((url) => (
                <Chip
                  key={url}
                  icon={<FileText size={14} />}
                  label={fileName(url)}
                  size="small"
                  onDelete={() => remove(url)}
                  deleteIcon={<X size={12} />}
                  component="a"
                  href={url}
                  target="_blank"
                  clickable
                />
              ))}
            </Box>
            {uploading && <LinearProgress sx={{ mb: 1 }} />}
            {error && <Typography variant="caption" color="error" display="block" mb={1}>{error}</Typography>}
            {current.length < maxFiles && (
              <Button
                size="small"
                variant="outlined"
                startIcon={uploading ? <CircularProgress size={14} /> : <Paperclip size={14} />}
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
              >
                Joindre un fichier
              </Button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files?.length) void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </Box>
        );
      }}
    />
  );
}
