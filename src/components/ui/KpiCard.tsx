import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material';

interface KpiCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  iconBg?: string;
  delta?: string;
  deltaPositive?: boolean;
  loading?: boolean;
}

export function KpiCard({ label, value, icon, iconBg = '#3F51B5', delta, deltaPositive, loading }: KpiCardProps) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box>
            {loading ? (
              <>
                <Skeleton width={100} height={40} />
                <Skeleton width={80} height={20} />
              </>
            ) : (
              <>
                <Typography variant="h4" fontWeight={700} lineHeight={1}>
                  {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  {label}
                </Typography>
                {delta && (
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    color={deltaPositive ? 'success.main' : 'error.main'}
                    mt={0.5}
                    display="block"
                  >
                    {delta}
                  </Typography>
                )}
              </>
            )}
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor: iconBg + '20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: iconBg,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
