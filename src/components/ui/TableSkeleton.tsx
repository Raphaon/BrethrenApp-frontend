import { Box, Skeleton } from '@mui/material';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 5 }: TableSkeletonProps) {
  return (
    <Box>
      <Box display="flex" gap={2} mb={1} px={1}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} width={`${100 / columns}%`} height={40} />
        ))}
      </Box>
      {Array.from({ length: rows }).map((_, i) => (
        <Box key={i} display="flex" gap={2} mb={0.5} px={1}>
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} width={`${100 / columns}%`} height={52} />
          ))}
        </Box>
      ))}
    </Box>
  );
}
