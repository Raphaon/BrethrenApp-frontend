import { Card, CardHeader, CardContent, Divider } from '@mui/material';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  noPadding?: boolean;
}

export function SectionCard({ title, subtitle, action, children, noPadding }: SectionCardProps) {
  return (
    <Card>
      <CardHeader
        title={title}
        subheader={subtitle}
        titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
        subheaderTypographyProps={{ variant: 'body2' }}
        action={action}
        sx={{ pb: 1 }}
      />
      <Divider />
      <CardContent sx={noPadding ? { p: '0 !important' } : undefined}>
        {children}
      </CardContent>
    </Card>
  );
}
