import type { Metadata } from 'next';
import { Box, Container } from '@mui/material';
import { DocumentationContent } from '@/features/documentation/DocumentationContent';

export const metadata: Metadata = {
  title: 'Documentation | BrethenApp',
  description: 'Guide simple pour comprendre et utiliser les modules de BrethenApp.',
};

export default function PublicDocumentationPage() {
  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        <DocumentationContent />
      </Container>
    </Box>
  );
}
